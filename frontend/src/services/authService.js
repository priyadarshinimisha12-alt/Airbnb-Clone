import api from "./api";
import { normalizeListing } from "./listingService";

export const registerUser = async (userData) => {
  const { data } = await api.post("/auth/register", userData);
  return data;
};

export const loginUser = async (credentials) => {
  const { data } = await api.post("/auth/login", credentials);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const toggleServerWishlist = async (listingId) => {
  const { data } = await api.post(`/auth/wishlist/${listingId}`);
  return Array.isArray(data) ? data.map(normalizeListing) : [];
};
