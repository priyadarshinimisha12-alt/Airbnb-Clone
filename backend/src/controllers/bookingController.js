import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import { calculateStayPricing } from "../utils/pricing.js";

export const createBooking = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guests, paymentMethod } = req.body;

    if (!listingId || !checkIn || !checkOut || guests === undefined || guests === null) {
      return res.status(400).json({ message: "Missing required booking fields" });
    }

    const guestCount = Number(guests);
    if (!Number.isFinite(guestCount) || guestCount < 1) {
      return res.status(400).json({ message: "Guests must be at least 1" });
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing || listing.isActive === false) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const maxAllowedGuests = listing.maxGuests || 4;
    if (guestCount > maxAllowedGuests) {
      return res.status(400).json({
        message: `Maximum ${maxAllowedGuests} guests allowed for this stay`,
      });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Check-out must be after check-in" });
    }

    // Check owner-blocked dates
    const hasBlockedOverlap = (listing.blockedDates || []).some(
      (block) => new Date(block.startDate) < end && new Date(block.endDate) > start
    );
    if (hasBlockedOverlap) {
      return res.status(409).json({
        message: "Selected dates are unavailable (blocked by property owner)",
      });
    }

    // Check overlapping confirmed bookings against room inventory capacity
    const availableRooms = listing.roomDetails?.availableRooms || 1;
    const overlapCount = await Booking.countDocuments({
      listing: listingId,
      status: "Confirmed",
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });

    if (overlapCount >= availableRooms) {
      return res
        .status(409)
        .json({ message: "Selected dates are already booked for this stay" });
    }

    const pricingSummary = calculateStayPricing({
      listing,
      checkIn: start,
      checkOut: end,
      guests: guestCount,
    });
    if (!pricingSummary) {
      return res.status(400).json({ message: "Booking must be at least 1 night" });
    }

    const allowedReservationMethods = ["PayAtProperty", "DemoReservation"];
    const safePaymentMethod = allowedReservationMethods.includes(paymentMethod)
      ? paymentMethod
      : "PayAtProperty";

    // No payment gateway is integrated yet: booking is confirmed while paymentStatus remains Pending.
    const booking = await Booking.create({
      user: req.user._id,
      listing: listingId,
      checkIn: start,
      checkOut: end,
      guests: guestCount,
      nights: pricingSummary.nights,
      grandTotal: pricingSummary.grandTotal,
      status: "Confirmed",
      paymentStatus: "Pending",
      paymentMethod: safePaymentMethod,
    });

    await booking.populate("listing");
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    if (booking.status === "Completed") {
      return res.status(400).json({ message: "Completed bookings cannot be cancelled" });
    }

    booking.status = "Cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    res.json({ message: "Booking cancelled", id: req.params.id, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
