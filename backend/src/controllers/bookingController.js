import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import { calculateStayPricing } from "../utils/pricing.js";

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MAX_TRANSACTION_RETRIES = 6;
const listingLocks = new Map();
let loggedStandaloneFallback = false;

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransactionUnsupportedError = (error) => {
  if (!error) return false;
  return (
    error.code === 20 ||
    error.codeName === "IllegalOperation" ||
    /replica set|Transaction numbers are only allowed/i.test(error.message || "")
  );
};

const isTransientTransactionError = (error) => {
  if (!error) return false;
  return Boolean(
    error.hasErrorLabel?.("TransientTransactionError") ||
      error.code === 112 ||
      error.codeName === "WriteConflict"
  );
};

// In-process per-listing mutex used only as a fallback if MongoDB runs standalone without replica-set transactions.
const withListingLock = async (listingId, task) => {
  const key = listingId.toString();
  const previous = listingLocks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  const chained = previous.then(() => current);
  listingLocks.set(key, chained);

  await previous;
  try {
    return await task();
  } finally {
    release();
    if (listingLocks.get(key) === chained) {
      listingLocks.delete(key);
    }
  }
};

const validateAvailabilityAndPricing = async ({
  listing,
  listingId,
  start,
  end,
  guestCount,
  session = null,
}) => {
  if (!listing || listing.isActive === false) {
    throw createHttpError(404, "Listing not found");
  }

  const maxAllowedGuests = listing.maxGuests || 4;
  if (guestCount > maxAllowedGuests) {
    throw createHttpError(
      400,
      `Maximum ${maxAllowedGuests} guests allowed for this stay`
    );
  }

  const hasBlockedOverlap = (listing.blockedDates || []).some(
    (block) => new Date(block.startDate) < end && new Date(block.endDate) > start
  );
  if (hasBlockedOverlap) {
    throw createHttpError(
      409,
      "Selected dates are unavailable (blocked by property owner)"
    );
  }

  const overlapQuery = Booking.find({
    listing: listingId,
    status: "Confirmed",
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  }).select("checkIn checkOut");

  if (session) {
    overlapQuery.session(session);
  }

  const overlappingBookings = await overlapQuery.lean();
  const availableRooms = Math.max(1, Number(listing.roomDetails?.availableRooms || 1));
  const nightsCount = Math.ceil((end - start) / MS_PER_DAY);

  for (let i = 0; i < nightsCount; i += 1) {
    const nightStart = new Date(start.getTime() + i * MS_PER_DAY);
    const nightEnd = new Date(Math.min(nightStart.getTime() + MS_PER_DAY, end.getTime()));
    const occupiedOnNight = overlappingBookings.filter(
      (b) => new Date(b.checkIn) < nightEnd && new Date(b.checkOut) > nightStart
    ).length;

    if (occupiedOnNight >= availableRooms) {
      throw createHttpError(409, "Selected dates are already booked for this stay");
    }
  }

  const pricingSummary = calculateStayPricing({
    listing,
    checkIn: start,
    checkOut: end,
    guests: guestCount,
  });

  if (!pricingSummary) {
    throw createHttpError(400, "Booking must be at least 1 night");
  }

  return pricingSummary;
};

const commitTransactionWithRetry = async (session) => {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await session.commitTransaction();
      return;
    } catch (error) {
      if (error.hasErrorLabel?.("UnknownTransactionCommitResult") && attempt < 3) {
        await sleep(20 * attempt);
        continue;
      }
      throw error;
    }
  }
};

const executeTransactionalBooking = async ({
  userId,
  listingId,
  start,
  end,
  guestCount,
  safePaymentMethod,
}) => {
  for (let attempt = 1; attempt <= MAX_TRANSACTION_RETRIES; attempt += 1) {
    const session = await mongoose.startSession();
    try {
      session.startTransaction({
        readConcern: { level: "majority" },
        writeConcern: { w: "majority" },
      });

      // Mutating the parent Listing document inside the transaction acquires a document write lock
      // so concurrent transactions for the same property serialize instead of suffering snapshot write skew.
      const listing = await Listing.findOneAndUpdate(
        { _id: listingId, isActive: { $ne: false } },
        { $inc: { bookingLockVersion: 1 } },
        { new: true, session }
      );

      const pricingSummary = await validateAvailabilityAndPricing({
        listing,
        listingId,
        start,
        end,
        guestCount,
        session,
      });

      // No payment gateway is integrated yet: booking is confirmed while paymentStatus remains Pending.
      const [booking] = await Booking.create(
        [
          {
            user: userId,
            listing: listingId,
            checkIn: start,
            checkOut: end,
            guests: guestCount,
            nights: pricingSummary.nights,
            grandTotal: pricingSummary.grandTotal,
            status: "Confirmed",
            paymentStatus: "Pending",
            paymentMethod: safePaymentMethod,
          },
        ],
        { session }
      );

      await commitTransactionWithRetry(session);
      return booking;
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction().catch(() => {});
      }

      if (isTransactionUnsupportedError(error)) {
        return null;
      }

      if (isTransientTransactionError(error)) {
        if (attempt < MAX_TRANSACTION_RETRIES) {
          const backoffMs = 20 * attempt + Math.floor(Math.random() * 35);
          await sleep(backoffMs);
          continue;
        }
        throw createHttpError(
          409,
          "This property is currently experiencing simultaneous booking requests. Please try again."
        );
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }

  throw createHttpError(
    409,
    "This property is currently experiencing simultaneous booking requests. Please try again."
  );
};

export const createBooking = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, authentication required" });
    }

    if ((req.user.role || "customer") !== "customer") {
      return res
        .status(403)
        .json({ message: "Forbidden: only customer accounts can create bookings" });
    }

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

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Check-out must be after check-in" });
    }

    const allowedReservationMethods = ["PayAtProperty", "DemoReservation"];
    const safePaymentMethod = allowedReservationMethods.includes(paymentMethod)
      ? paymentMethod
      : "PayAtProperty";

    let booking = await executeTransactionalBooking({
      userId: req.user._id,
      listingId,
      start,
      end,
      guestCount,
      safePaymentMethod,
    });

    // Fallback for standalone MongoDB deployments that do not support replica-set transactions.
    if (!booking) {
      if (!loggedStandaloneFallback) {
        loggedStandaloneFallback = true;
        console.warn(
          "MongoDB transactions are unavailable (standalone instance detected). Falling back to per-listing in-process lock."
        );
      }

      booking = await withListingLock(listingId, async () => {
        const listing = await Listing.findOne({
          _id: listingId,
          isActive: { $ne: false },
        });

        const pricingSummary = await validateAvailabilityAndPricing({
          listing,
          listingId,
          start,
          end,
          guestCount,
        });

        return Booking.create({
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
      });
    }

    await booking.populate("listing");
    return res.status(201).json(booking);
  } catch (error) {
    if (error?.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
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
