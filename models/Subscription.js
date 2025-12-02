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
        enum: ["created", "active", "completed", "cancelled", "failed"],
        default: "created"
    },
    startDate: Date,
    endDate: Date
}, { timestamps: true })

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;