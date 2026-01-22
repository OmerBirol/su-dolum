import express from "express";
import {
  getIndexPage,
  getAboutPage,
  getContactPage,
  getLoginPage,
  getRegisterPage,
  getDashboardPage,
  getNewWaterLoadPage,
  getNewAddressPage,
} from "../controllers/pageController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getIndexPage);
router.get("/about", getAboutPage);
router.get("/contact", getContactPage);
router.get("/login", getLoginPage);
router.get("/register", getRegisterPage);
router.get("/dashboard", authenticateToken, getDashboardPage);
router.get("/water-load/new", authenticateToken, getNewWaterLoadPage);
router.get("/addresses/new", authenticateToken, getNewAddressPage);

export default router;
