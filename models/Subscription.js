import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    plan: {
        type: String,
        enum: ["free", "pro", "premium"],
        required: true
    },
    billingCycle: {
        type: String,
        enum: ["monthly", "annual"],
        default: "monthly"
    },

    razorpay_subscription_id: String,
    razorpay_order_id: String,
    razorpay_signature: String,

    status: {
        type: String,
        enum: [
            "pending_payment",
            "active",
            "renewed",
            "payment_failed",
            "past_due",
            "paused",
            "cancelled",
            "expired",
        ],
        default: "pending_payment",
        default: "created"
    },
    startDate: Date,
    endDate: Date,
    lastPaymentDate: Date,
    nextBillingDate: Date,
}, { timestamps: true })

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;