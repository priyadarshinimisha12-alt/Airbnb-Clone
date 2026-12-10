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
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Listing", listingSchema);
