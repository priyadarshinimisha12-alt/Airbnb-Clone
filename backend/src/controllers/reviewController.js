import mongoose from "mongoose";
import Review from "../models/Review.js";
import Listing from "../models/Listing.js";
import Booking from "../models/Booking.js";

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
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, authentication required" });
    }

    if ((req.user.role || "customer") !== "customer") {
      return res
        .status(403)
        .json({ message: "Forbidden: only customer accounts can submit reviews" });
    }

    const { rating, comment, bookingId } = req.body;
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing || listing.isActive === false) {
      return res.status(404).json({ message: "Listing not found" });
    }

    if (listing.host && listing.host.toString() === req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Property owners cannot submit reviews for their own properties" });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment || typeof comment !== "string" || !comment.trim()) {
      return res.status(400).json({ message: "Please enter a review comment" });
    }

    let targetBookingId = null;

    if (bookingId !== undefined && bookingId !== null && bookingId !== "") {
      if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        return res.status(400).json({ message: "Invalid booking ID" });
      }

      const booking = await Booking.findOne({
        _id: bookingId,
        user: req.user._id,
      }).lean();

      if (!booking) {
        return res.status(403).json({
          message: "You can only review properties from your own completed bookings",
        });
      }

      if (booking.listing.toString() !== listingId) {
        return res.status(403).json({
          message: "The specified booking does not belong to this property",
        });
      }

      if (booking.status !== "Completed") {
        return res.status(403).json({
          message: "Only completed bookings are eligible for submitting a review",
        });
      }

      const existingBookingReview = await Review.findOne({ booking: booking._id }).lean();
      if (existingBookingReview) {
        return res.status(409).json({
          message: "You have already submitted a review for this booking",
        });
      }

      targetBookingId = booking._id;
    } else {
      const completedBookings = await Booking.find({
        user: req.user._id,
        listing: listingId,
        status: "Completed",
      })
        .sort({ checkOut: -1, createdAt: -1 })
        .lean();

      if (completedBookings.length === 0) {
        return res.status(403).json({
          message: "Only customers with a completed booking for this property can submit a review",
        });
      }

      const existingReviews = await Review.find({
        user: req.user._id,
        listing: listingId,
      })
        .select("booking")
        .lean();

      const reviewedBookingIds = new Set(
        existingReviews.filter((r) => r.booking).map((r) => r.booking.toString())
      );

      const unreviewedBooking = completedBookings.find(
        (b) => !reviewedBookingIds.has(b._id.toString())
      );

      if (!unreviewedBooking || existingReviews.length >= completedBookings.length) {
        return res.status(409).json({
          message: "You have already submitted a review for your completed booking at this property",
        });
      }

      targetBookingId = unreviewedBooking._id;
    }

    const review = await Review.create({
      user: req.user._id,
      listing: listingId,
      booking: targetBookingId,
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
    if (error?.code === 11000) {
      return res.status(409).json({
        message: "You have already submitted a review for this booking",
      });
    }
    res.status(500).json({ message: error.message });
  }
};
