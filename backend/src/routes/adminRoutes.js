import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { propertyImageUpload } from "../utils/imageUpload.js";
import {
  getDashboardStats,
  uploadOwnerImages,
  removeOwnerImage,
  createOwnerListing,
  getAdminListings,
  getAdminListingById,
  updateAdminListing,
  deleteAdminListing,
  getAdminBookings,
  getAdminBookingById,
  updateAdminBookingStatus,
  getOwnerGuests,
  getOwnerReviews,
} from "../controllers/adminController.js";

const router = express.Router();

// Protect all /api/admin routes for Property Owners (internal role: "host").
router.use(protect, authorizeRoles("host"));

router.get("/verify", (req, res) => {
  res.json({
    authorized: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
      phone: req.user.phone || "",
      avatar: req.user.avatar || "",
      bio: req.user.bio || "",
    },
  });
});

// Owner Dashboard
router.get("/dashboard", getDashboardStats);

// Image Uploads
router.post(
  "/uploads/images",
  propertyImageUpload.array("images", 10),
  uploadOwnerImages
);
router.delete("/uploads/images", removeOwnerImage);

// Owner Property Management
router.get("/listings", getAdminListings);
router.post("/listings", createOwnerListing);
router.get("/listings/:id", getAdminListingById);
router.patch("/listings/:id", updateAdminListing);
router.delete("/listings/:id", deleteAdminListing);

// Owner Booking Management
router.get("/bookings", getAdminBookings);
router.get("/bookings/:id", getAdminBookingById);
router.patch("/bookings/:id/status", updateAdminBookingStatus);

// Owner Guests & Reviews
router.get("/guests", getOwnerGuests);
router.get("/reviews", getOwnerReviews);

export default router;
