import { razorpay } from "../config/razorpay.js";
import crypto from "crypto";
import Subscription from "../models/Subscription.js";
import { PLANS } from "../config/plans.js";

export const checkout = async (req, res) => {
  try {
    const { plan, billingCycle } = req.body;
    const userId = req.user.userId;

    if (!PLANS[plan]) {
      return res.status(400).json({ message: "Invalid plan" });
    }

    if (plan === "free") {
      await Subscription.create({
        userId,
        plan,
        billingCycle,
        amount: 0,
        status: "paid",
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });

      return res.json({ freePlanActivated: true });
    }

    const razorpayPlanId = PLANS[plan].razorpayPlanId[billingCycle];

    if (!razorpayPlanId) {
      return res.status(400).json({
        message: "Plan ID missing for billing cycle"
      });
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: razorpayPlanId,
      customer_notify: 1,
      quantity: 1,
      total_count: billingCycle === "monthly" ? 100 : 10,
    });

    await Subscription.create({
      userId,
      billingCycle,
      plan,
      amount: PLANS[plan][billingCycle],
      razorpay_subscription_id: subscription.id,
      status: "pending_payment",
    });

    res.json({ subscription });

  } catch (error) {
    console.error("Checkout Error:", error);
    res.status(500).json({ message: "Checkout failed", error });
  }
};

export const paymentVerification = async (req, res) => {
  const {
    razorpay_payment_id,
    razorpay_subscription_id,
    razorpay_signature
  } = req.body;

  const sign = razorpay_payment_id + "|" + razorpay_subscription_id;

  const expectedSign = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(sign)
    .digest("hex");

  if (expectedSign !== razorpay_signature) {
    return res.redirect(`${process.env.FRONTEND_URL}/payment/failure`);
  }

  const sub = await Subscription.findOne({ razorpay_subscription_id });

  const duration = PLANS[sub.plan].durationDays[sub.billingCycle];

  await Subscription.findOneAndUpdate(
    { razorpay_subscription_id },
    {
      status: "active",
      razorpay_payment_id,
      razorpay_signature,
      startDate: new Date(),
      endDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000)
    }
  );

  return res.redirect(
    `${process.env.FRONTEND_URL}/payment/success?reference=${razorpay_payment_id}`
  );
};

export const getRazorpayKey = async (req, res) => {
  res.status(200).json({
    key: process.env.RAZORPAY_KEY_ID
  })
}

export const razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    // BODY MUST BE STRINGIFIED RAW BODY
    const body = req.body.toString();

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      console.log("❌ Invalid Webhook Signature");
      return res.status(400).json({ message: "Invalid signature" });
    }

    const event = JSON.parse(body);

    console.log("📩 WEBHOOK RECEIVED:", event.event);

    const subscriptionId = event.payload.subscription?.entity?.id;

    switch (event.event) {

      // FIRST PAYMENT SUCCESS → Subscription becomes ACTIVE
      case "subscription.activated":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          {
            status: "active",
            startDate: new Date(event.payload.subscription.entity.start_at * 1000),
            endDate: new Date(event.payload.subscription.entity.current_end * 1000),
            nextBillingDate: new Date(event.payload.subscription.entity.current_end * 1000),
          }
        );
        break;

      // AUTO DEBIT RENEWAL
      case "subscription.charged":
        const sub = event.payload.subscription.entity;

        const isRenewal = sub.current_start > sub.start_at;
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          isRenewal
            ? {
              // Renewal payment
              status: "renewed",
              lastPaymentDate: new Date(),
              endDate: new Date(sub.current_end * 1000),
              nextBillingDate: new Date(sub.current_end * 1000),
            }
            : {
              // First payment → keep as ACTIVE
              status: "active",
              lastPaymentDate: new Date(),
              endDate: new Date(sub.current_end * 1000),
              nextBillingDate: new Date(sub.current_end * 1000),
            }
        );
        break;

      // INVOICE PAID (ALSO A SUCCESSFUL RENEWAL)
      case "invoice.paid":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          {
            status: "renewed",
            lastPaymentDate: new Date(),
            endDate: new Date(event.payload.subscription.entity.current_end * 1000),
            nextBillingDate: new Date(event.payload.subscription.entity.current_end * 1000),
          }
        );
        break;

      case "payment.failed":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          { status: "payment_failed" }
        );
        break;

      case "subscription.halted":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          { status: "past_due" }
        );
        break;

      case "subscription.paused":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          { status: "paused" }
        );
        break;

      case "subscription.cancelled":
        await Subscription.findOneAndUpdate(
          { razorpay_subscription_id: subscriptionId },
          { status: "cancelled" }
        );
        break;

      default:
        console.log("ℹ️ Unhandled Razorpay Event:", event.event);
        break;
    }

    return res.status(200).json({ status: "received" });

  } catch (error) {
    console.log("Webhook Error:", error);
    return res.status(500).json({ message: "Webhook server error" });
  }
};

export const cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find active or past_due subscription
    const subscription = await Subscription.findOne({
      userId,
      status: { $in: ["active", "past_due"] }
    });

    if (!subscription) {
      return res.status(404).json({
        message: "No active subscription found"
      });
    }

    // Already cancelled?
    if (subscription.status === "cancelled") {
      return res.status(400).json({
        message: "Subscription already cancelled"
      });
    }

    // Cancel at period end (RECOMMENDED)
    await razorpay.subscriptions.cancel(
      subscription.razorpay_subscription_id,
      { cancel_at_cycle_end: 1 }
    );

    // Update DB (do NOT revoke access yet)
    subscription.status = "cancelled_pending";
    subscription.cancelledAt = new Date();
    await subscription.save();

    return res.status(200).json({
      message: "Subscription will be cancelled at the end of the billing cycle",
      endsAt: subscription.endDate
    });

  } catch (error) {
    console.error("Cancel Subscription Error:", error);
    return res.status(500).json({
      message: "Failed to cancel subscription"
    });
  }
};
