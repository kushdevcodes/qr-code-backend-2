import QRCode from "../models/QRCode.js";
import Scan from "../models/Scan.js";
import Subscription from "../models/Subscription.js";
import { PLANS } from "../config/plans.js";

const getMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { start, end };
};

export const getUsage = async (req, res) => {
  try {
    const userId = req.user.userId;

    // 1️⃣ Get active subscription (fallback to free)
    const subscription =
      (await Subscription.findOne({
        userId,
        status: { $in: ["active", "cancelled_pending"] },
        endDate: { $gt: new Date() },
      })) || { plan: "free", billingCycle: "monthly" };

    const planConfig = PLANS[subscription.plan];

    // 2️⃣ QR code usage
    const qrUsed = await QRCode.countDocuments({ userId });

    // 3️⃣ Scan usage (monthly)
    let scansUsed = 0;

    if (planConfig.maxScans !== Infinity) {
      const { start, end } = getMonthRange();

      scansUsed = await Scan.countDocuments({
        userId,
        scannedAt: { $gte: start, $lt: end },
      });
    }

    return res.json({
      plan: subscription.plan,
      billingCycle: subscription.billingCycle,

      qrCodes: {
        used: qrUsed,
        limit: planConfig.maxQRCodes,
        remaining: Math.max(planConfig.maxQRCodes - qrUsed, 0),
      },

      scans: {
        used: scansUsed,
        limit: planConfig.maxScans,
        remaining:
          planConfig.maxScans === Infinity
            ? Infinity
            : Math.max(planConfig.maxScans - scansUsed, 0),
        reset: planConfig.scanReset === "monthly" ? "next_month" : null,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch usage" });
  }
};
