import express from "express";
import {
  getListingReviews,
  createReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:listingId", getListingReviews);
router.post("/:listingId", protect, createReview);

export default router;
