import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { razorpay } from '../config/razorpay.js';
import { cancelSubscription, checkout, getRazorpayKey, paymentVerification, razorpayWebhook } from '../controllers/paymentController.js';

const router = express.Router();

router.post("/checkout", authMiddleware, checkout);
router.post("/paymentVerification", paymentVerification);
router.get("/getRazorpayKey", authMiddleware, getRazorpayKey);
router.post("/cancel", authMiddleware, cancelSubscription);

// router.post("/webhook", express.raw({ type: "*/*" }), razorpayWebhook);

export default router;