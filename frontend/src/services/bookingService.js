import api from "./api";
import { normalizeListing } from "./listingService";

const normalizeBooking = (booking) => ({
  ...booking,
  id: booking._id || booking.id,
  listing: booking.listing ? normalizeListing(booking.listing) : null,
});

export const createBooking = async (bookingData) => {
  const { data } = await api.post("/bookings", bookingData);
  return normalizeBooking(data);
};

export const fetchMyBookings = async () => {
  const { data } = await api.get("/bookings");
  return Array.isArray(data) ? data.map(normalizeBooking) : [];
};

export const cancelBooking = async (bookingId) => {
  const { data } = await api.delete(`/bookings/${bookingId}`);
  return data;
};
