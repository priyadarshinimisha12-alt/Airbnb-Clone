import express from "express";
import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("customer"), createBooking);
router.get("/", protect, getMyBookings);
router.delete("/:id", protect, cancelBooking);

export default router;
