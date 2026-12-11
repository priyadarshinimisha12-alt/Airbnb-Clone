import mongoose from "mongoose";
import Review from "../models/Review.js";
import Listing from "../models/Listing.js";

export const getListingReviews = async (req, res) => {
  try {
    const { listingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const reviews = await Review.find({
      listing: listingId,
      isHidden: { $ne: true },
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing || listing.isActive === false) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: "Please enter a review comment" });
    }

    const review = await Review.create({
      user: req.user._id,
      listing: listingId,
      rating: numericRating,
      comment: comment.trim(),
    });

    const allReviews = await Review.find({
      listing: listingId,
      isHidden: { $ne: true },
    });
    const avgRating =
      allReviews.length > 0
        ? allReviews.reduce((acc, item) => acc + item.rating, 0) / allReviews.length
        : 4.85;

    await Listing.findByIdAndUpdate(listingId, {
      rating: Number(avgRating.toFixed(2)),
    });

    await review.populate("user", "name");
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
