import api from "./api";

export const normalizeListing = (item) => {
  if (!item) return item;
  const image = Array.isArray(item.image) ? item.image[0] : item.image;
  return {
    ...item,
    id: item._id || item.id,
    image,
    images: Array.isArray(item.images) ? item.images : [],
    imageAssets: Array.isArray(item.imageAssets) ? item.imageAssets : [],
    isGuestFavourite: item.isGuestFavourite ?? item.isGuestFaviourite ?? false,
    amenities: item.amenities ?? item.amenties ?? [],
    rating: typeof item.rating === "number" ? item.rating : 4.85,
    maxGuests: item.maxGuests ?? 4,
    bedrooms: item.bedrooms ?? 2,
    bathrooms: item.bathrooms ?? 2,
    propertyType: item.propertyType || "Entire home",
    roomDetails: item.roomDetails || {
      roomName: "Entire Property",
      roomCount: 1,
      availableRooms: 1,
      roomSizeSqFt: null,
      beds: 2,
      bedType: "Queen Bed",
      roomDescription: "",
    },
    pricing: item.pricing || {
      weekendPrice: null,
      seasonalPrice: null,
      cleaningFee: 1200,
      extraGuestFee: 0,
      baseGuestsIncluded: 2,
    },
    blockedDates: Array.isArray(item.blockedDates) ? item.blockedDates : [],
    bookedDates: Array.isArray(item.bookedDates) ? item.bookedDates : [],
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

  if (filters.checkIn && filters.checkOut) {
    params.checkIn = filters.checkIn;
    params.checkOut = filters.checkOut;
  }

  if (filters.guests && Number(filters.guests) > 0) {
    params.guests = Number(filters.guests);
  }

  const { data } = await api.get("/listings", { params });
  return Array.isArray(data) ? data.map(normalizeListing) : [];
};

export const fetchListingById = async (id) => {
  const { data } = await api.get(`/listings/${id}`);
  return normalizeListing(data);
};

export const fetchListingsById = fetchListingById;
