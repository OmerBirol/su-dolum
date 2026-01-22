import express from "express";
import {
  createWaterLoad,
  getUserWaterLoads,
  getWaterLoadDetail,
  getAllWaterLoads,
} from "../controllers/waterLoadController.js";
import { authenticateToken, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Kullanıcı rotaları
router.post("/", authenticateToken, createWaterLoad);
router.get("/", authenticateToken, getUserWaterLoads);
router.get("/:id", authenticateToken, getWaterLoadDetail);

// Admin rotaları
router.get("/admin/all", authenticateToken, isAdmin, getAllWaterLoads);

export default router;
