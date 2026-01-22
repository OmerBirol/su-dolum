import express from "express";
import {
  createAddress,
  getUserAddresses,
  getEditAddressPage,
  updateAddress,
  deleteAddress,
} from "../controllers/addressController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import methodOverride from "method-override";

const router = express.Router();

router.use(methodOverride("_method"));

router.get("/", authenticateToken, getUserAddresses);
router.get("/:id/edit", authenticateToken, getEditAddressPage);
router.post("/", authenticateToken, createAddress);
router.post("/:id", authenticateToken, updateAddress);
router.delete("/:id", authenticateToken, deleteAddress);

export default router;
