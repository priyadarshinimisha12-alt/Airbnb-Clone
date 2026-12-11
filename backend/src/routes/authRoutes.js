import express from "express";
import {
  registerUser,
  loginUser,
  getMe,
  updateMyProfile,
  updateMyPassword,
  toggleWishlist,
  syncWishlist,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateMyProfile);
router.patch("/password", protect, updateMyPassword);
router.post("/wishlist/sync", protect, syncWishlist);
router.post("/wishlist/:listingId", protect, toggleWishlist);

export default router;
