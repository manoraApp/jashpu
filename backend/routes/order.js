import express from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getOrdersByUser,
} from "../controllers/orderController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/", verifyToken, isAdmin, getOrders);
router.get("/user/:userId", verifyToken, getOrdersByUser);
router.get("/:id", verifyToken, getOrderById);
router.put("/:id", verifyToken, updateOrderStatus);
router.delete("/:id", verifyToken, deleteOrder);

export default router;
