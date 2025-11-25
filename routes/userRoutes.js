import express from "express";
import {
  getUserDetails,
  updateUserDetails,
  deleteUser,
  listUsers,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getUserDetails);
router.get("/all", authMiddleware, listUsers);
router.put("/edit", authMiddleware, updateUserDetails);
router.delete("/delete", authMiddleware, deleteUser);

export default router;
