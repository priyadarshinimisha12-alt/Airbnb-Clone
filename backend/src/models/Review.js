import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        user: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        listing: {type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true},
        rating: {type: Number, required: true, min:1, max:5},
        comment: {type: String, required: true, trim: true},
        isHidden: {type: Boolean, default: false},
        moderatedAt: {type: Date, default: null},
    },
    {timestamps: true},
);

export default mongoose.model("Review", reviewSchema);