import mongoose from "mongoose";
import Listing from "../models/Listing.js";
import Booking from "../models/Booking.js";

export const getListings = async (req, res) => {
  try {
    const {
      category,
      search,
      maxPrice,
      maxprice,
      checkIn,
      checkOut,
      guests,
    } = req.query;

    // Exclude soft-disabled listings while preserving compatibility with legacy docs lacking isActive.
    const filter = { isActive: { $ne: false } };
    const andConditions = [];

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      const escaped = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      andConditions.push({
        $or: [
          { location: { $regex: escaped, $options: "i" } },
          { title: { $regex: escaped, $options: "i" } },
          { "address.city": { $regex: escaped, $options: "i" } },
          { "address.state": { $regex: escaped, $options: "i" } },
        ],
      });
    }

    const priceCap = maxPrice ?? maxprice;
    if (priceCap !== undefined && priceCap !== "") {
      const numericPrice = Number(priceCap);
      if (Number.isFinite(numericPrice)) {
        filter.price = { $lte: numericPrice };
      }
    }

    if (guests !== undefined && guests !== "") {
      const guestCount = Number(guests);
      if (Number.isFinite(guestCount) && guestCount > 0) {
        andConditions.push({
          $or: [
            { maxGuests: { $gte: guestCount } },
            ...(guestCount <= 4 ? [{ maxGuests: { $exists: false } }] : []),
          ],
        });
      }
    }

    let rangeStart = null;
    let rangeEnd = null;
    if (checkIn && checkOut) {
      rangeStart = new Date(checkIn);
      rangeEnd = new Date(checkOut);
      if (
        Number.isNaN(rangeStart.getTime()) ||
        Number.isNaN(rangeEnd.getTime()) ||
        rangeEnd <= rangeStart
      ) {
        return res
          .status(400)
          .json({ message: "Check-out date must be after check-in date" });
      }

      // Exclude properties whose owner-blocked dates overlap the requested stay.
      andConditions.push({
        blockedDates: {
          $not: {
            $elemMatch: {
              startDate: { $lt: rangeEnd },
              endDate: { $gt: rangeStart },
            },
          },
        },
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    let listings = await Listing.find(filter).sort({ createdAt: -1 }).lean();

    if (rangeStart && rangeEnd && listings.length > 0) {
      const listingIds = listings.map((l) => l._id);
      const overlapAgg = await Booking.aggregate([
        {
          $match: {
            listing: { $in: listingIds },
            status: "Confirmed",
            checkIn: { $lt: rangeEnd },
            checkOut: { $gt: rangeStart },
          },
        },
        { $group: { _id: "$listing", count: { $sum: 1 } } },
      ]);

      const overlapCountMap = new Map(
        overlapAgg.map((row) => [row._id.toString(), row.count])
      );

      listings = listings.filter((item) => {
        const capacity = item.roomDetails?.availableRooms || 1;
        const bookedCount = overlapCountMap.get(item._id.toString()) || 0;
        return bookedCount < capacity;
      });
    }

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getListingById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Invalid Listing ID" });
    }

    const listing = await Listing.findById(req.params.id)
      .populate("host", "name avatar bio createdAt")
      .lean();

    if (!listing || listing.isActive === false) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const bookedDates = await Booking.find({
      listing: listing._id,
      status: "Confirmed",
      checkOut: { $gte: new Date() },
    })
      .select("checkIn checkOut -_id")
      .lean();

    res.json({
      ...listing,
      bookedDates,
    });
  } catch (error) {
    res.status(404).json({ message: "Invalid Listing ID" });
  }
};
