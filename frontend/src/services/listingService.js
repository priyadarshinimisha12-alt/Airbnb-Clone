import api from "./api";

export const normalizeListing = (item) => {
  if (!item) return item;
  const image = Array.isArray(item.image) ? item.image[0] : item.image;
  return {
    ...item,
    id: item._id || item.id,
    image,
    isGuestFavourite: item.isGuestFavourite ?? item.isGuestFaviourite ?? false,
    amenities: item.amenities ?? item.amenties ?? [],
    rating: typeof item.rating === "number" ? item.rating : 4.85,
  };
};

export const fetchListings = async (filters = {}) => {
  const params = {};
  if (filters.category && filters.category !== "All") {
    params.category = filters.category;
  }

  if (filters.search) {
    params.search = filters.search;
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
    params.maxPrice = filters.maxPrice;
  }

  const { data } = await api.get("/listings", { params });
  return Array.isArray(data) ? data.map(normalizeListing) : [];
};

export const fetchListingById = async (id) => {
  const { data } = await api.get(`/listings/${id}`);
  return normalizeListing(data);
};

export const fetchListingsById = fetchListingById;
