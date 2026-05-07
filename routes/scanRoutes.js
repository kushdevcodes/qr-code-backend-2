import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getAllScansWithoutDummy } from "../controllers/scanController.js";

const router = express.Router();

router.get("/getAllScansWithoutDummy", authMiddleware, getAllScansWithoutDummy);

export default router;