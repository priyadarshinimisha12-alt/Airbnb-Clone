import express from "express";
import {
  getListingReviews,
  createReview,
} from "../controllers/reviewController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:listingId", getListingReviews);
router.post("/:listingId", protect, authorizeRoles("customer"), createReview);

export default router;
