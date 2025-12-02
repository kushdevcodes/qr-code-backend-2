import express from "express";
import { createMessage, getMessages, markResolved } from "../controllers/contactController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", createMessage);  // public form submission
router.get("/", authMiddleware, getMessages); // admin only
router.put("/:id/resolve", authMiddleware, markResolved);

export default router;