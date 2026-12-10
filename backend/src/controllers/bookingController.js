import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";

export const createBooking = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guests, nights, grandTotal } = req.body;

    if (!listingId || !checkIn || !checkOut || !guests) {
      return res.status(400).json({ message: "Missing required booking fields" });
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Check-out must be after check-in" });
    }

    // Check for overlapping confirmed bookings: existing.checkIn < end && existing.checkOut > start
    const conflict = await Booking.findOne({
      listing: listingId,
      status: "Confirmed",
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });

    if (conflict) {
      return res
        .status(409)
        .json({ message: "Selected dates are already booked for this stay" });
    }

    const computedNights =
      nights && Number(nights) > 0
        ? Number(nights)
        : Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    const baseTotal = computedNights * listing.price;
    const cleaningFee = 1200;
    const serviceFee = Math.round(baseTotal * 0.12);
    const computedGrandTotal =
      grandTotal && Number(grandTotal) > 0
        ? Number(grandTotal)
        : baseTotal + cleaningFee + serviceFee;

    const booking = await Booking.create({
      user: req.user._id,
      listing: listingId,
      checkIn: start,
      checkOut: end,
      guests: Number(guests),
      nights: computedNights,
      grandTotal: computedGrandTotal,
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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    await booking.deleteOne();
    res.json({ message: "Booking cancelled", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
