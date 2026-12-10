import api from "./api";

export const fetchListingReviews = async (listingId) => {
    const { data } = await api.get(`/reviews/${listingId}`);
    return data;
};

export const submitReview = async (listingId, reviewData) => {
    const { data } = await api.post(`/reviews/${listingId}`, reviewData);
    return data;
};