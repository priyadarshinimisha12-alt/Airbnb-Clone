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

export const updateMyProfile = async (profileData) => {
  const { data } = await api.patch("/auth/profile", profileData);
  return data;
};

export const updateMyPassword = async (passwordData) => {
  const { data } = await api.patch("/auth/password", passwordData);
  return data;
};

export const toggleServerWishlist = async (listingId) => {
  const { data } = await api.post(`/auth/wishlist/${listingId}`);
  return Array.isArray(data) ? data.map(normalizeListing) : [];
};

export const syncServerWishlist = async (listingIds) => {
  const { data } = await api.post("/auth/wishlist/sync", { listingIds });
  return Array.isArray(data) ? data.map(normalizeListing) : [];
};
