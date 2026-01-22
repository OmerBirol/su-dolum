import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderDetail,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authenticateToken, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Kullanıcı rotaları
router.post("/", authenticateToken, createOrder);
router.get("/", authenticateToken, getUserOrders);
router.get("/:id", authenticateToken, getOrderDetail);
router.post("/:id/cancel", authenticateToken, cancelOrder);

// Admin rotaları
router.get("/admin/all", authenticateToken, isAdmin, getAllOrders);
router.post("/admin/:id/status", authenticateToken, isAdmin, updateOrderStatus);

export default router;
