import express from "express";
import { adminReply, getAllChats, getAllSessions, getChatHistory, getUserSessions, supportChat } from "../controllers/supportController.js";
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post("/chat", supportChat);
router.get("/chat/history/:sessionId", authMiddleware, getChatHistory);
router.get("/sessions/user", authMiddleware, getUserSessions);
router.get("/sessions/all", authMiddleware, getAllSessions);
router.post("/chat/admin-reply", authMiddleware, adminReply);
router.get("/chat/all", authMiddleware, getAllChats);

export default router;
