import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Amazing Pools", "Cabins", "Beachfront", "Mountains", "Historical", "Trending"],
    },
    distance: { type: String, default: "Prime location" },
    dates: { type: String, default: "Available all month" },
    price: { type: Number, required: true },
    rating: { type: Number, default: 4.85 },
    isGuestFavourite: { type: Boolean, default: false },
    image: { type: String, required: true },
    images: [{ type: String }],
    amenities: {
      type: [String],
      default: ["Wi-Fi", "Air Conditioning", "Kitchen", "Free Parking"],
    },
    description: { type: String, trim: true, default: "" },
    shortDescription: { type: String, trim: true, default: "" },
    propertyType: { type: String, trim: true, default: "Entire home" },
    address: {
      street: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      state: { type: String, trim: true, default: "" },
      country: { type: String, trim: true, default: "" },
      postalCode: { type: String, trim: true, default: "" },
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    maxGuests: { type: Number, min: 1, default: 4 },
    bedrooms: { type: Number, min: 0, default: 2 },
    bathrooms: { type: Number, min: 0, default: 2 },
    roomDetails: {
      roomName: { type: String, trim: true, default: "Entire Property" },
      roomCount: { type: Number, min: 1, default: 1 },
      availableRooms: { type: Number, min: 1, default: 1 },
      roomSizeSqFt: { type: Number, min: 0, default: null },
      beds: { type: Number, min: 1, default: 2 },
      bedType: { type: String, trim: true, default: "Queen Bed" },
      roomDescription: { type: String, trim: true, default: "" },
    },
    imageAssets: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        source: {
          type: String,
          enum: ["cloudinary", "local", "url"],
          default: "url",
        },
      },
    ],
    pricing: {
      weekendPrice: { type: Number, min: 0, default: null },
      seasonalPrice: { type: Number, min: 0, default: null },
      cleaningFee: { type: Number, min: 0, default: 1200 },
      extraGuestFee: { type: Number, min: 0, default: 0 },
      baseGuestsIncluded: { type: Number, min: 1, default: 2 },
    },
    blockedDates: [
      {
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        reason: { type: String, trim: true, default: "Blocked by owner" },
      },
    ],
    isActive: { type: Boolean, default: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    bookingLockVersion: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

export default mongoose.model("Listing", listingSchema);
