import api from "./api";

export const verifyAdminSession = async () => {
  const { data } = await api.get("/admin/verify");
  return data;
};

export const fetchAdminDashboard = async () => {
  const { data } = await api.get("/admin/dashboard");
  return data;
};

export const uploadAdminImages = async (files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append("images", file);
  }
  const { data } = await api.post("/admin/uploads/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const deleteAdminUploadedImage = async ({ publicId, source }) => {
  const { data } = await api.delete("/admin/uploads/images", {
    data: { publicId, source },
  });
  return data;
};

export const fetchAdminListings = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      cleanParams[key] = value;
    }
  });
  const { data } = await api.get("/admin/listings", { params: cleanParams });
  return data;
};

export const createAdminListing = async (payload) => {
  const { data } = await api.post("/admin/listings", payload);
  return data;
};

export const fetchAdminListingById = async (id) => {
  const { data } = await api.get(`/admin/listings/${id}`);
  return data;
};

export const updateAdminListing = async (id, payload) => {
  const { data } = await api.patch(`/admin/listings/${id}`, payload);
  return data;
};

export const deleteAdminListing = async (id) => {
  const { data } = await api.delete(`/admin/listings/${id}`);
  return data;
};

export const fetchAdminBookings = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      cleanParams[key] = value;
    }
  });
  const { data } = await api.get("/admin/bookings", { params: cleanParams });
  return data;
};

export const fetchAdminBookingById = async (id) => {
  const { data } = await api.get(`/admin/bookings/${id}`);
  return data;
};

export const cancelAdminBooking = async (id) => {
  const { data } = await api.patch(`/admin/bookings/${id}/status`, {
    status: "Cancelled",
  });
  return data;
};

export const fetchAdminGuests = async (search = "") => {
  const params = search ? { search } : {};
  const { data } = await api.get("/admin/guests", { params });
  return data;
};

export const fetchAdminReviews = async (listingId = "all") => {
  const params = listingId && listingId !== "all" ? { listingId } : {};
  const { data } = await api.get("/admin/reviews", { params });
  return data;
};
