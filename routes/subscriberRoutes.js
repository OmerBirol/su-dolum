import express from "express";
import { verifySubscriber, getAllSubscribers } from "../controllers/subscriberController.js";
import { authenticateToken, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Abone numarası doğrulama (AJAX için - kayıt sayfasında da kullanıldığı için authenticateToken yok)
router.post("/verify", verifySubscriber);

// Admin - Tüm aboneleri listele
router.get("/admin/all", authenticateToken, isAdmin, getAllSubscribers);

export default router;
