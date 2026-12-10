import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { calculateNights, getDefaultDates, formatShortDate } from "../utils/dateUtils";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { fetchListingById } from "../services/listingService";
import { fetchListingReviews, submitReview } from "../services/reviewService";
import ImageGallery from "../components/ImageGallery";
import Loader from "../components/Loader";

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const defaults = getDefaultDates();

  const [checkIn, setCheckIn] = useState(defaults.checkIn);
  const [checkOut, setCheckOut] = useState(defaults.checkOut);
  const [guests, setGuests] = useState(2);

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      fetchListingById(id),
      fetchListingReviews(id).catch(() => []),
    ])
      .then(([listingData, reviewsData]) => {
        if (active) {
          setProperty(listingData);
          setReviews(reviewsData);
        }
      })
      .catch(() => {
        if (active) setProperty(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Loader />;
  }

  if (!property) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold">Listing not found</h2>
        <Link to="/" className="text-[#FF385C] underline mt-4 inline-block">
          Back to Home
        </Link>
      </div>
    );
  }

  const liked = isWishlisted(property.id);
  const nights = calculateNights(checkIn, checkOut);
  const baseTotal = nights * property.price;
  const cleaningFee = nights > 0 ? 1200 : 0;
  const serviceFee = Math.round(baseTotal * 0.12);
  const grandTotal = baseTotal + cleaningFee + serviceFee;

  const amenities =
    property.amenities && property.amenities.length > 0
      ? property.amenities
      : [
          "Fast Wi-Fi (200 Mbps)",
          "Private Pool / View",
          "Air conditioning",
          "Fully equipped kitchen",
          "Free parking on premises",
          "Dedicated workspace",
        ];

  const handleReserve = () => {
    navigate(`/book/${property.id}`, {
      state: { property, checkIn, checkOut, guests, nights, grandTotal },
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setSubmittingReview(true);

    try {
      const newReview = await submitReview(property.id, { rating, comment });
      setReviews((prev) => [newReview, ...prev]);
      setComment("");
      setRating(5);
      const refreshedListing = await fetchListingById(property.id);
      setProperty(refreshedListing);
    } catch (err) {
      setReviewError(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="py-2">
      {/* Top Title & Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {property.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm mt-1 text-neutral-600 dark:text-neutral-400">
            <span className="font-semibold text-neutral-900 dark:text-white">
              ★ {property.rating.toFixed(2)}
            </span>
            <span>·</span>
            <span className="underline font-medium">{property.location}</span>
            <span>·</span>
            <span>{property.category}</span>
          </div>
        </div>

        <button
          onClick={() => toggleWishlist(property)}
          className="flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm font-semibold transition"
        >
          <span>{liked ? "❤️ Saved" : "🤍 Save"}</span>
        </button>
      </div>

      {/* 5-Photo Bento Gallery */}
      <ImageGallery
        mainImage={property.image}
        images={property.images || []}
        title={property.title}
      />

      {/* Main Content + Sticky Booking Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-8">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <h2 className="text-xl font-semibold">
                Entire stay hosted by Superhost
              </h2>
              <p className="text-neutral-500 text-sm mt-1">
                4 guests · 2 bedrooms · 2 beds · 2 bathrooms
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF385C] to-orange-400 text-white flex items-center justify-center font-bold text-lg shadow">
              S
            </div>
          </div>

          <div className="space-y-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex gap-4">
              <span className="text-2xl">🏆</span>
              <div>
                <h3 className="font-semibold">Top 5% of homes</h3>
                <p className="text-sm text-neutral-500">
                  Highly ranked based on ratings, reviews, and reliability.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-2xl">🔑</span>
              <div>
                <h3 className="font-semibold">Self check-in</h3>
                <p className="text-sm text-neutral-500">
                  Check yourself in with the smart lock keypad.
                </p>
              </div>
            </div>
          </div>

          <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-xl font-semibold mb-4">What this place offers</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {amenities.map((perk) => (
                <div
                  key={perk}
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 font-medium"
                >
                  {perk}
                </div>
              ))}
            </div>
          </div>

          {/* Reviews Section */}
          <div>
            <h2 className="text-xl font-semibold mb-4">
              ★ {property.rating.toFixed(2)} · {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </h2>

            {isAuthenticated ? (
              <form
                onSubmit={handleReviewSubmit}
                className="p-4 mb-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1e1e1e] space-y-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-semibold">Leave a review</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} ★
                      </option>
                    ))}
                  </select>
                </div>

                {reviewError && (
                  <p className="text-xs text-red-500">{reviewError}</p>
                )}

                <textarea
                  rows={3}
                  required
                  placeholder="Share your experience at this stay..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-sm focus:outline-none focus:border-[#FF385C]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary text-sm py-2 px-5 disabled:opacity-50"
                >
                  {submittingReview ? "Submitting..." : "Post Review"}
                </button>
              </form>
            ) : (
              <p className="text-sm text-neutral-500 mb-6">
                <Link to="/login" className="text-[#FF385C] font-semibold underline">
                  Log in
                </Link>{" "}
                to leave a review for this stay.
              </p>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No guest reviews yet. Be the first to review!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id || rev.id}
                    className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">
                        {rev.user?.name || "Guest"}
                      </span>
                      <span className="text-xs font-semibold">★ {rev.rating}</span>
                    </div>
                    <p className="text-xs text-neutral-400">
                      {formatShortDate(rev.createdAt)}
                    </p>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Reservation Calculator */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xl">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <span className="text-2xl font-bold">
                  {formatPrice(property.price)}
                </span>
                <span className="text-neutral-500 text-sm"> / night</span>
              </div>
              <span className="text-sm font-semibold">
                ★ {property.rating.toFixed(2)}
              </span>
            </div>

            <div className="border border-neutral-300 dark:border-neutral-700 rounded-xl overflow-hidden mb-4">
              <div className="grid grid-cols-2 border-b border-neutral-300 dark:border-neutral-700">
                <div className="p-3 border-r border-neutral-300 dark:border-neutral-700">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Check-in
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm font-medium focus:outline-none mt-1"
                  />
                </div>
                <div className="p-3">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Check-out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm font-medium focus:outline-none mt-1"
                  />
                </div>
              </div>

              <div className="p-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-transparent dark:bg-[#1e1e1e] text-sm font-medium focus:outline-none mt-1"
                >
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleReserve}
              disabled={nights <= 0}
              className="btn-primary w-full disabled:opacity-50"
            >
              {nights > 0 ? "Reserve" : "Select valid dates"}
            </button>

            {nights > 0 && (
              <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="underline text-neutral-600 dark:text-neutral-400">
                    {formatPrice(property.price)} × {nights} nights
                  </span>
                  <span>{formatPrice(baseTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline text-neutral-600 dark:text-neutral-400">
                    Cleaning fee
                  </span>
                  <span>{formatPrice(cleaningFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline text-neutral-600 dark:text-neutral-400">
                    Airbnb service fee
                  </span>
                  <span>{formatPrice(serviceFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-3 border-t border-neutral-200 dark:border-neutral-800">
                  <span>Total before taxes</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
