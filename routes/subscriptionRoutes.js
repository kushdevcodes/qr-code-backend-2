import express from "express";
import authMiddleware from '../middleware/authMiddleware.js';
import { getAllSubscriptions, getMySubscriptions } from "../controllers/subscriptionController.js";

const router = express.Router();

router.get("/me", authMiddleware, getMySubscriptions);
router.get("/all", authMiddleware, getAllSubscriptions);

export default router;
