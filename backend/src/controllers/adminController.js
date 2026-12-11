import mongoose from "mongoose";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import {
  deleteUploadedImage,
  uploadPropertyImage,
} from "../utils/imageUpload.js";

const ALLOWED_CATEGORIES = [
  "Amazing Pools",
  "Cabins",
  "Beachfront",
  "Mountains",
  "Historical",
  "Trending",
];

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
};

const ALLOWED_BOOKING_STATUSES = ["Confirmed", "Cancelled", "Completed"];
const ALLOWED_PAYMENT_STATUSES = ["Unpaid", "Pending", "Paid", "Refunded"];

const BOOKING_SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  checkin_asc: { checkIn: 1, createdAt: -1 },
  checkin_desc: { checkIn: -1, createdAt: -1 },
  amount_desc: { grandTotal: -1, createdAt: -1 },
  amount_asc: { grandTotal: 1, createdAt: -1 },
};

const CLEANING_FEE_DEFAULT = 1200;
const SERVICE_FEE_RATE = 0.12;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

const getOwnedListingIds = async (ownerId) => {
  const rows = await Listing.find({ host: ownerId }).select("_id").lean();
  return rows.map((r) => r._id);
};

// ==========================================
// 1. OWNER DASHBOARD
// ==========================================
export const getDashboardStats = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const ownedListings = await Listing.find({ host: ownerId })
      .select("_id title location price isActive roomDetails updatedAt createdAt")
      .lean();

    const ownedIds = ownedListings.map((l) => l._id);
    const activeListings = ownedListings.filter((l) => l.isActive !== false);
    const inactiveListings = ownedListings.filter((l) => l.isActive === false);

    if (ownedIds.length === 0) {
      return res.json({
        stats: {
          totalProperties: 0,
          activeProperties: 0,
          inactiveProperties: 0,
          totalBookings: 0,
          upcomingCheckIns: 0,
          upcomingCheckOuts: 0,
          totalRevenue: 0,
          paidBookingsCount: 0,
          occupancyRate: null,
        },
        recentBookings: [],
        recentActivity: [],
      });
    }

    const now = new Date();
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const next30Days = new Date(todayStart.getTime() + 30 * MS_PER_DAY);

    const [
      totalBookings,
      upcomingCheckIns,
      upcomingCheckOuts,
      revenueSummary,
      recentBookings,
      windowBookings,
    ] = await Promise.all([
      Booking.countDocuments({ listing: { $in: ownedIds } }),
      Booking.countDocuments({
        listing: { $in: ownedIds },
        status: "Confirmed",
        checkIn: { $gte: todayStart, $lte: next30Days },
      }),
      Booking.countDocuments({
        listing: { $in: ownedIds },
        status: "Confirmed",
        checkOut: { $gte: todayStart, $lte: next30Days },
      }),
      Booking.aggregate([
        {
          $match: {
            listing: { $in: ownedIds },
            paymentStatus: "Paid",
            status: { $in: ["Confirmed", "Completed"] },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$grandTotal" },
            paidBookingsCount: { $sum: 1 },
          },
        },
      ]),
      Booking.find({ listing: { $in: ownedIds } })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate("user", "name email")
        .populate("listing", "title location price")
        .lean(),
      Booking.find({
        listing: { $in: ownedIds },
        status: "Confirmed",
        checkIn: { $lt: next30Days },
        checkOut: { $gt: todayStart },
      })
        .select("checkIn checkOut")
        .lean(),
    ]);

    const revenueDoc = revenueSummary[0] || {};

    // Calculate real 30-day forward occupancy only when active properties exist
    let occupancyRate = null;
    if (activeListings.length > 0) {
      const totalRoomNights = activeListings.reduce(
        (sum, item) => sum + (item.roomDetails?.availableRooms || 1) * 30,
        0
      );
      let bookedNights = 0;
      for (const b of windowBookings) {
        const s = Math.max(new Date(b.checkIn).getTime(), todayStart.getTime());
        const e = Math.min(new Date(b.checkOut).getTime(), next30Days.getTime());
        if (e > s) {
          bookedNights += Math.ceil((e - s) / MS_PER_DAY);
        }
      }
      occupancyRate =
        totalRoomNights > 0
          ? Math.min(100, Math.round((bookedNights / totalRoomNights) * 100))
          : null;
    }

    const recentActivity = [
      ...recentBookings.slice(0, 5).map((b) => ({
        id: `booking-${b._id}`,
        type: b.status === "Cancelled" ? "booking_cancelled" : "booking_created",
        title:
          b.status === "Cancelled"
            ? `Booking cancelled at ${b.listing?.title || "property"}`
            : `New booking at ${b.listing?.title || "property"}`,
        subtitle: `${b.user?.name || "Guest"} · ${b.nights} nights`,
        timestamp: b.cancelledAt || b.createdAt,
      })),
      ...ownedListings.slice(0, 4).map((l) => ({
        id: `listing-${l._id}`,
        type: "property_updated",
        title: `Property: ${l.title}`,
        subtitle: `${l.location} · ${l.isActive !== false ? "Active" : "Inactive"}`,
        timestamp: l.updatedAt || l.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);

    res.json({
      stats: {
        totalProperties: ownedListings.length,
        activeProperties: activeListings.length,
        inactiveProperties: inactiveListings.length,
        totalBookings,
        upcomingCheckIns,
        upcomingCheckOuts,
        totalRevenue: revenueDoc.totalRevenue || 0,
        paidBookingsCount: revenueDoc.paidBookingsCount || 0,
        occupancyRate,
      },
      recentBookings: recentBookings || [],
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 2. PROPERTY IMAGE UPLOADS
// ==========================================
export const uploadOwnerImages = async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ message: "Please select at least one image file" });
    }

    const uploaded = [];
    for (const file of files) {
      const asset = await uploadPropertyImage(file, req);
      uploaded.push(asset);
    }

    res.status(201).json({
      message: `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded`,
      images: uploaded,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to upload images" });
  }
};

export const removeOwnerImage = async (req, res) => {
  try {
    const { publicId, source } = req.body;
    if (!publicId || !source) {
      return res.status(400).json({ message: "publicId and source are required" });
    }

    // If the asset belongs to a listing, ensure it belongs to the current owner
    const existingListing = await Listing.findOne({
      "imageAssets.publicId": publicId,
    }).select("host");

    if (
      existingListing &&
      existingListing.host?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to delete this image" });
    }

    await deleteUploadedImage({ publicId, source });
    res.json({ message: "Image removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 3. OWNER PROPERTY MANAGEMENT (CRUD)
// ==========================================
const validateAndNormalizeListingPayload = (body, isCreate = false) => {
  const {
    title,
    location,
    category,
    propertyType,
    price,
    distance,
    dates,
    shortDescription,
    description,
    address,
    coordinates,
    maxGuests,
    bedrooms,
    bathrooms,
    roomDetails,
    amenities,
    image,
    images,
    imageAssets,
    pricing,
    blockedDates,
    isActive,
  } = body;

  const normalized = {};

  if (isCreate || title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return { error: "Property name / title is required" };
    }
    normalized.title = title.trim();
  }

  if (address !== undefined) {
    normalized.address = {
      street: String(address?.street || "").trim(),
      city: String(address?.city || "").trim(),
      state: String(address?.state || "").trim(),
      country: String(address?.country || "").trim(),
      postalCode: String(address?.postalCode || "").trim(),
    };
  }

  if (isCreate || location !== undefined || address !== undefined) {
    const derivedLocation = [
      normalized.address?.city || address?.city,
      normalized.address?.state || address?.state || normalized.address?.country || address?.country,
    ]
      .filter(Boolean)
      .join(", ");
    const finalLocation = (typeof location === "string" && location.trim()) || derivedLocation;
    if (!finalLocation) {
      return { error: "Property location or city/country is required" };
    }
    normalized.location = finalLocation;
  }

  if (isCreate || category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return { error: "Please select a valid property category" };
    }
    normalized.category = category;
  }

  if (propertyType !== undefined) {
    normalized.propertyType = String(propertyType).trim() || "Entire home";
  }

  if (isCreate || price !== undefined) {
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return { error: "Base price per night must be greater than 0" };
    }
    normalized.price = numericPrice;
  }

  if (distance !== undefined) normalized.distance = String(distance).trim() || "Prime location";
  if (dates !== undefined) normalized.dates = String(dates).trim() || "Available all month";
  if (shortDescription !== undefined) normalized.shortDescription = String(shortDescription).trim();
  if (description !== undefined) normalized.description = String(description).trim();

  if (coordinates !== undefined) {
    const lat = coordinates?.lat === "" || coordinates?.lat === null || coordinates?.lat === undefined ? null : Number(coordinates.lat);
    const lng = coordinates?.lng === "" || coordinates?.lng === null || coordinates?.lng === undefined ? null : Number(coordinates.lng);
    if ((lat !== null && !Number.isFinite(lat)) || (lng !== null && !Number.isFinite(lng))) {
      return { error: "Coordinates must be valid numbers" };
    }
    normalized.coordinates = { lat, lng };
  }

  if (maxGuests !== undefined) {
    const num = Number(maxGuests);
    if (!Number.isInteger(num) || num < 1) {
      return { error: "Maximum guests must be at least 1" };
    }
    normalized.maxGuests = num;
  }

  if (bedrooms !== undefined) {
    const num = Number(bedrooms);
    if (!Number.isInteger(num) || num < 0) {
      return { error: "Bedrooms must be 0 or more" };
    }
    normalized.bedrooms = num;
  }

  if (bathrooms !== undefined) {
    const num = Number(bathrooms);
    if (!Number.isInteger(num) || num < 0) {
      return { error: "Bathrooms must be 0 or more" };
    }
    normalized.bathrooms = num;
  }

  if (roomDetails !== undefined) {
    const roomCount = Number(roomDetails?.roomCount ?? 1);
    const availableRooms = Number(roomDetails?.availableRooms ?? 1);
    const beds = Number(roomDetails?.beds ?? 1);
    const roomSizeSqFt =
      roomDetails?.roomSizeSqFt === "" ||
      roomDetails?.roomSizeSqFt === null ||
      roomDetails?.roomSizeSqFt === undefined
        ? null
        : Number(roomDetails.roomSizeSqFt);

    if (!Number.isInteger(roomCount) || roomCount < 1) {
      return { error: "Number of rooms must be at least 1" };
    }
    if (!Number.isInteger(availableRooms) || availableRooms < 1) {
      return { error: "Available room quantity must be at least 1" };
    }
    if (!Number.isInteger(beds) || beds < 1) {
      return { error: "Number of beds must be at least 1" };
    }
    if (roomSizeSqFt !== null && (!Number.isFinite(roomSizeSqFt) || roomSizeSqFt < 0)) {
      return { error: "Room size must be a valid non-negative number" };
    }

    normalized.roomDetails = {
      roomName: String(roomDetails?.roomName || "Entire Property").trim(),
      roomCount,
      availableRooms,
      roomSizeSqFt,
      beds,
      bedType: String(roomDetails?.bedType || "Queen Bed").trim(),
      roomDescription: String(roomDetails?.roomDescription || "").trim(),
    };
  }

  if (amenities !== undefined) {
    if (!Array.isArray(amenities) || amenities.some((a) => typeof a !== "string")) {
      return { error: "Amenities must be an array of strings" };
    }
    normalized.amenities = amenities.map((a) => a.trim()).filter(Boolean);
  }

  if (imageAssets !== undefined) {
    if (!Array.isArray(imageAssets)) {
      return { error: "imageAssets must be an array" };
    }
    const cleanAssets = imageAssets
      .filter((a) => a && typeof a.url === "string" && a.url.trim())
      .map((a) => ({
        url: a.url.trim(),
        publicId: String(a.publicId || ""),
        source: ["cloudinary", "local", "url"].includes(a.source) ? a.source : "url",
      }));

    if (isCreate && cleanAssets.length === 0) {
      return { error: "Please upload at least one property image" };
    }
    normalized.imageAssets = cleanAssets;
    if (cleanAssets.length > 0) {
      normalized.image = cleanAssets[0].url;
      normalized.images = cleanAssets.map((a) => a.url);
    }
  } else if (isCreate || image !== undefined) {
    if (typeof image !== "string" || !image.trim()) {
      return { error: "At least one property image is required" };
    }
    normalized.image = image.trim();
    if (Array.isArray(images)) {
      normalized.images = images.map((u) => String(u).trim()).filter(Boolean);
    }
  }

  if (pricing !== undefined) {
    const weekendPrice =
      pricing?.weekendPrice === "" || pricing?.weekendPrice === null || pricing?.weekendPrice === undefined
        ? null
        : Number(pricing.weekendPrice);
    const seasonalPrice =
      pricing?.seasonalPrice === "" || pricing?.seasonalPrice === null || pricing?.seasonalPrice === undefined
        ? null
        : Number(pricing.seasonalPrice);
    const cleaningFee =
      pricing?.cleaningFee === "" || pricing?.cleaningFee === null || pricing?.cleaningFee === undefined
        ? CLEANING_FEE_DEFAULT
        : Number(pricing.cleaningFee);
    const extraGuestFee =
      pricing?.extraGuestFee === "" || pricing?.extraGuestFee === null || pricing?.extraGuestFee === undefined
        ? 0
        : Number(pricing.extraGuestFee);
    const baseGuestsIncluded = Number(pricing?.baseGuestsIncluded ?? 2);

    if (
      (weekendPrice !== null && (!Number.isFinite(weekendPrice) || weekendPrice < 0)) ||
      (seasonalPrice !== null && (!Number.isFinite(seasonalPrice) || seasonalPrice < 0)) ||
      !Number.isFinite(cleaningFee) ||
      cleaningFee < 0 ||
      !Number.isFinite(extraGuestFee) ||
      extraGuestFee < 0 ||
      !Number.isInteger(baseGuestsIncluded) ||
      baseGuestsIncluded < 1
    ) {
      return { error: "Pricing values must be valid non-negative numbers" };
    }

    normalized.pricing = {
      weekendPrice,
      seasonalPrice,
      cleaningFee,
      extraGuestFee,
      baseGuestsIncluded,
    };
  }

  if (blockedDates !== undefined) {
    if (!Array.isArray(blockedDates)) {
      return { error: "blockedDates must be an array" };
    }
    const parsedBlocks = [];
    for (const block of blockedDates) {
      const start = new Date(block?.startDate);
      const end = new Date(block?.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
        return { error: "Each blocked date range must have check-out after check-in" };
      }
      parsedBlocks.push({
        startDate: start,
        endDate: end,
        reason: String(block?.reason || "Blocked by owner").trim(),
      });
    }
    normalized.blockedDates = parsedBlocks;
  }

  if (isActive !== undefined) {
    if (typeof isActive !== "boolean") {
      return { error: "isActive must be a boolean" };
    }
    normalized.isActive = isActive;
  }

  return { data: normalized };
};

export const createOwnerListing = async (req, res) => {
  try {
    const { data, error } = validateAndNormalizeListingPayload(req.body, true);
    if (error) {
      return res.status(400).json({ message: error });
    }

    // Derive ownership strictly from authenticated owner; ignore any body.host
    const listing = await Listing.create({
      ...data,
      host: req.user._id,
    });

    res.status(201).json({
      message: "Property created and published successfully",
      listing,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminListings = async (req, res) => {
  try {
    const {
      page = "1",
      limit = "10",
      search = "",
      category = "All",
      status = "all",
      sortBy = "newest",
    } = req.query;

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Strictly scoped to authenticated property owner
    const filter = { host: req.user._id };

    if (status === "active") {
      filter.isActive = { $ne: false };
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (category && category !== "All") {
      if (!ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Invalid category filter" });
      }
      filter.category = category;
    }

    if (search && search.trim()) {
      const escaped = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { location: { $regex: escaped, $options: "i" } },
        { "address.city": { $regex: escaped, $options: "i" } },
      ];
    }

    const sortSpec = SORT_OPTIONS[sortBy] || SORT_OPTIONS.newest;

    const [listings, total] = await Promise.all([
      Listing.find(filter).sort(sortSpec).skip(skip).limit(limitNum).lean(),
      Listing.countDocuments(filter),
    ]);

    const listingIds = listings.map((item) => item._id);
    const bookingCounts =
      listingIds.length > 0
        ? await Booking.aggregate([
            { $match: { listing: { $in: listingIds } } },
            {
              $group: {
                _id: "$listing",
                totalBookings: { $sum: 1 },
                confirmedBookings: {
                  $sum: { $cond: [{ $eq: ["$status", "Confirmed"] }, 1, 0] },
                },
              },
            },
          ])
        : [];

    const bookingCountMap = new Map(
      bookingCounts.map((entry) => [entry._id.toString(), entry])
    );

    const enrichedListings = listings.map((item) => {
      const counts = bookingCountMap.get(item._id.toString());
      return {
        ...item,
        isActive: item.isActive !== false,
        bookingCount: counts?.totalBookings || 0,
        confirmedBookingCount: counts?.confirmedBookings || 0,
      };
    });

    res.json({
      listings: enrichedListings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminListingById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const listing = await Listing.findOne({ _id: id, host: req.user._id }).lean();
    if (!listing) {
      return res.status(404).json({ message: "Property not found" });
    }

    const [reservations, reviewCount] = await Promise.all([
      Booking.find({ listing: id, status: "Confirmed" })
        .select("checkIn checkOut guests status user")
        .populate("user", "name")
        .sort({ checkIn: 1 })
        .lean(),
      Review.countDocuments({ listing: id, isHidden: { $ne: true } }),
    ]);

    res.json({
      ...listing,
      isActive: listing.isActive !== false,
      reservations,
      reviewCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAdminListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const listing = await Listing.findOne({ _id: id, host: req.user._id });
    if (!listing) {
      return res.status(404).json({ message: "Property not found" });
    }

    const { data, error } = validateAndNormalizeListingPayload(req.body, false);
    if (error) {
      return res.status(400).json({ message: error });
    }

    // Prevent blocking dates that conflict with confirmed bookings
    if (data.blockedDates !== undefined && data.blockedDates.length > 0) {
      const confirmedBookings = await Booking.find({
        listing: id,
        status: "Confirmed",
      })
        .select("checkIn checkOut")
        .lean();

      for (const block of data.blockedDates) {
        const conflict = confirmedBookings.find(
          (b) => new Date(b.checkIn) < block.endDate && new Date(b.checkOut) > block.startDate
        );
        if (conflict) {
          return res.status(409).json({
            message:
              "Cannot block dates that overlap with an existing confirmed booking. Cancel the booking first or adjust your blocked dates.",
          });
        }
      }
    }

    // Identify removed uploaded assets for safe cleanup
    const previousAssets = Array.isArray(listing.imageAssets)
      ? listing.imageAssets.map((a) => ({ publicId: a.publicId, source: a.source }))
      : [];

    Object.assign(listing, data);
    await listing.save();

    if (data.imageAssets) {
      const keptIds = new Set(data.imageAssets.map((a) => a.publicId).filter(Boolean));
      for (const prev of previousAssets) {
        if (prev.publicId && !keptIds.has(prev.publicId)) {
          await deleteUploadedImage(prev);
        }
      }
    }

    res.json({
      message: "Property updated successfully",
      listing,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAdminListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const listing = await Listing.findOne({ _id: id, host: req.user._id });
    if (!listing) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Preserve historical bookings if any booking exists
    const bookingCount = await Booking.countDocuments({ listing: id });
    if (bookingCount > 0) {
      if (listing.isActive !== false) {
        listing.isActive = false;
        await listing.save();
        return res.json({
          action: "deactivated",
          message:
            "Property has existing bookings and was deactivated instead of deleted to preserve booking history.",
          listing,
        });
      }

      return res.status(409).json({
        message:
          "Cannot permanently delete a property with existing booking history. Keep it inactive to preserve records.",
      });
    }

    const assetsToDelete = Array.isArray(listing.imageAssets)
      ? listing.imageAssets.map((a) => ({ publicId: a.publicId, source: a.source }))
      : [];

    await listing.deleteOne();
    await Promise.all([
      User.updateMany({ wishlist: id }, { $pull: { wishlist: id } }),
      Review.deleteMany({ listing: id }),
      ...assetsToDelete.map((asset) => deleteUploadedImage(asset)),
    ]);

    res.json({
      action: "deleted",
      message: "Property permanently deleted.",
      id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 4. OWNER BOOKINGS MANAGEMENT
// ==========================================
export const getAdminBookings = async (req, res) => {
  try {
    const {
      page = "1",
      limit = "10",
      search = "",
      status = "all",
      paymentStatus = "all",
      timeframe = "all",
      startDate = "",
      endDate = "",
      sortBy = "newest",
    } = req.query;

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const ownedListingIds = await getOwnedListingIds(req.user._id);
    if (ownedListingIds.length === 0) {
      return res.json({
        bookings: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 1 },
      });
    }

    const filter = { listing: { $in: ownedListingIds } };

    if (status && status !== "all") {
      if (!ALLOWED_BOOKING_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid booking status filter" });
      }
      filter.status = status;
    }

    if (paymentStatus && paymentStatus !== "all") {
      if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({ message: "Invalid payment status filter" });
      }
      filter.paymentStatus = paymentStatus;
    }

    const now = new Date();
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    if (timeframe === "upcoming") {
      filter.checkIn = { $gte: todayStart };
      if (!status || status === "all") {
        filter.status = "Confirmed";
      }
    } else if (timeframe === "past") {
      filter.checkOut = { $lt: todayStart };
    }

    if (startDate || endDate) {
      const checkInFilter = filter.checkIn && typeof filter.checkIn === "object" ? { ...filter.checkIn } : {};
      let parsedStart = null;
      let parsedEnd = null;

      if (startDate) {
        parsedStart = new Date(startDate);
        if (Number.isNaN(parsedStart.getTime())) {
          return res.status(400).json({ message: "Invalid startDate filter" });
        }
        checkInFilter.$gte = parsedStart;
      }

      if (endDate) {
        parsedEnd = new Date(endDate);
        if (Number.isNaN(parsedEnd.getTime())) {
          return res.status(400).json({ message: "Invalid endDate filter" });
        }
        parsedEnd.setUTCHours(23, 59, 59, 999);
        checkInFilter.$lte = parsedEnd;
      }

      if (parsedStart && parsedEnd && parsedEnd < parsedStart) {
        return res
          .status(400)
          .json({ message: "End date must be on or after start date" });
      }

      filter.checkIn = checkInFilter;
    }

    if (search && search.trim()) {
      const raw = search.trim();
      const cleanRef = raw.replace(/^#/, "");
      const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const [matchedUsers, matchedOwnedListings] = await Promise.all([
        User.find({
          $or: [
            { name: { $regex: escaped, $options: "i" } },
            { email: { $regex: escaped, $options: "i" } },
          ],
        })
          .select("_id")
          .lean(),
        Listing.find({
          _id: { $in: ownedListingIds },
          $or: [
            { title: { $regex: escaped, $options: "i" } },
            { location: { $regex: escaped, $options: "i" } },
          ],
        })
          .select("_id")
          .lean(),
      ]);

      const orConditions = [];
      if (matchedUsers.length > 0) {
        orConditions.push({ user: { $in: matchedUsers.map((u) => u._id) } });
      }
      if (matchedOwnedListings.length > 0) {
        orConditions.push({
          listing: { $in: matchedOwnedListings.map((l) => l._id) },
        });
      }
      if (mongoose.Types.ObjectId.isValid(cleanRef)) {
        orConditions.push({ _id: cleanRef });
      } else if (/^[a-fA-F0-9]{4,24}$/.test(cleanRef)) {
        orConditions.push({
          $expr: {
            $regexMatch: {
              input: { $toString: "$_id" },
              regex: cleanRef,
              options: "i",
            },
          },
        });
      }

      if (orConditions.length === 0) {
        return res.json({
          bookings: [],
          pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 1 },
        });
      }

      filter.$or = orConditions;
    }

    const sortSpec = BOOKING_SORT_OPTIONS[sortBy] || BOOKING_SORT_OPTIONS.newest;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(limitNum)
        .populate("user", "name email")
        .populate("listing", "title location price image")
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const normalized = bookings.map((b) => ({
      ...b,
      paymentStatus: b.paymentStatus || "Pending",
      paymentMethod: b.paymentMethod || "PayAtProperty",
    }));

    res.json({
      bookings: normalized,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(id)
      .populate("user", "name email phone")
      .populate("listing", "title location category price image host pricing")
      .lean();

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (
      !booking.listing?.host ||
      booking.listing.host.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Not authorized to view bookings for properties you do not own",
      });
    }

    let priceBreakdown = {
      nightlyRate: null,
      nights: booking.nights,
      baseTotal: null,
      cleaningFee: null,
      serviceFee: null,
      grandTotal: booking.grandTotal,
      isExact: false,
    };

    if (booking.listing && typeof booking.listing.price === "number" && booking.nights > 0) {
      const cleaningFee = booking.listing.pricing?.cleaningFee ?? CLEANING_FEE_DEFAULT;
      const baseTotal = booking.nights * booking.listing.price;
      const serviceFee = Math.round(baseTotal * SERVICE_FEE_RATE);
      if (baseTotal + cleaningFee + serviceFee === booking.grandTotal) {
        priceBreakdown = {
          nightlyRate: booking.listing.price,
          nights: booking.nights,
          baseTotal,
          cleaningFee,
          serviceFee,
          grandTotal: booking.grandTotal,
          isExact: true,
        };
      }
    }

    res.json({
      booking: {
        ...booking,
        paymentStatus: booking.paymentStatus || "Pending",
        paymentMethod: booking.paymentMethod || "PayAtProperty",
      },
      priceBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAdminBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    if (
      req.body.paymentStatus !== undefined ||
      req.body.paymentMethod !== undefined
    ) {
      return res.status(403).json({
        message:
          "Payment statuses cannot be modified manually without verified payment evidence.",
      });
    }

    if (req.body.status !== "Cancelled") {
      return res.status(400).json({
        message: "Only cancelling an eligible Confirmed booking is supported.",
      });
    }

    const booking = await Booking.findById(id).populate("listing", "host title location price image");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (
      !booking.listing?.host ||
      booking.listing.host.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Not authorized to manage bookings for properties you do not own",
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled." });
    }
    if (booking.status === "Completed") {
      return res.status(400).json({ message: "Completed bookings cannot be cancelled." });
    }
    if (booking.status !== "Confirmed") {
      return res.status(400).json({ message: "Only Confirmed bookings can be cancelled." });
    }

    booking.status = "Cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    await booking.populate("user", "name email");

    res.json({
      message: "Booking cancelled successfully. Property availability has been restored.",
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 5. OWNER GUESTS & REVIEWS (SCOPED)
// ==========================================
export const getOwnerGuests = async (req, res) => {
  try {
    const { search = "" } = req.query;
    const ownedListingIds = await getOwnedListingIds(req.user._id);

    if (ownedListingIds.length === 0) {
      return res.json({ guests: [] });
    }

    const bookings = await Booking.find({ listing: { $in: ownedListingIds } })
      .sort({ createdAt: -1 })
      .populate("user", "name email phone")
      .populate("listing", "title location")
      .lean();

    const guestMap = new Map();
    for (const b of bookings) {
      if (!b.user?._id) continue;
      const uid = b.user._id.toString();
      const existing = guestMap.get(uid) || {
        _id: b.user._id,
        name: b.user.name,
        email: b.user.email,
        phone: b.user.phone || "",
        bookingsCount: 0,
        confirmedCount: 0,
        totalBookingAmount: 0,
        lastCheckIn: b.checkIn,
        stays: [],
      };

      existing.bookingsCount += 1;
      if (b.status === "Confirmed") existing.confirmedCount += 1;
      if (b.status !== "Cancelled") existing.totalBookingAmount += Number(b.grandTotal || 0);
      if (new Date(b.checkIn) > new Date(existing.lastCheckIn)) {
        existing.lastCheckIn = b.checkIn;
      }
      existing.stays.push({
        _id: b._id,
        propertyTitle: b.listing?.title || "Property",
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        guests: b.guests,
        status: b.status,
        paymentStatus: b.paymentStatus || "Pending",
        grandTotal: b.grandTotal,
      });
      guestMap.set(uid, existing);
    }

    let guests = Array.from(guestMap.values());
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      guests = guests.filter(
        (g) =>
          g.name?.toLowerCase().includes(q) ||
          g.email?.toLowerCase().includes(q)
      );
    }

    res.json({ guests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOwnerReviews = async (req, res) => {
  try {
    const { listingId = "all" } = req.query;
    const ownedListingIds = await getOwnedListingIds(req.user._id);

    if (ownedListingIds.length === 0) {
      return res.json({
        reviews: [],
        summary: { totalReviews: 0, averageRating: 0 },
      });
    }

    const filter = {
      listing: { $in: ownedListingIds },
      isHidden: { $ne: true },
    };

    if (listingId && listingId !== "all") {
      if (!mongoose.Types.ObjectId.isValid(listingId)) {
        return res.status(400).json({ message: "Invalid property ID" });
      }
      const isOwned = ownedListingIds.some((id) => id.toString() === listingId);
      if (!isOwned) {
        return res.status(403).json({
          message: "Not authorized to view reviews for properties you do not own",
        });
      }
      filter.listing = listingId;
    }

    const reviews = await Review.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name")
      .populate("listing", "title location image")
      .lean();

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
              totalReviews
            ).toFixed(2)
          )
        : 0;

    res.json({
      reviews,
      summary: {
        totalReviews,
        averageRating,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
