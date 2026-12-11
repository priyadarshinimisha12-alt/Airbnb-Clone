import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: undefined },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    isHidden: { type: Boolean, default: false },
    moderatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

reviewSchema.index(
  { booking: 1 },
  {
    unique: true,
    partialFilterExpression: { booking: { $type: "objectId" } },
  }
);

export default mongoose.model("Review", reviewSchema);
