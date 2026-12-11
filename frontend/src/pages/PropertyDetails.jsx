import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { calculateStayPricing } from "../utils/pricing";
import { getDefaultDates, formatShortDate } from "../utils/dateUtils";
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
  const pricingSummary = calculateStayPricing({
    property,
    checkIn,
    checkOut,
    guests,
  });
  const nights = pricingSummary?.nights || 0;
  const baseTotal = pricingSummary?.baseTotal || 0;
  const cleaningFee = pricingSummary?.cleaningFee ?? 1200;
  const extraGuestTotal = pricingSummary?.extraGuestTotal || 0;
  const serviceFee = pricingSummary?.serviceFee || 0;
  const grandTotal = pricingSummary?.grandTotal || 0;

  const startDate = new Date(checkIn);
  const endDate = new Date(checkOut);
  const hasBlockedConflict =
    nights > 0 &&
    (property.blockedDates || []).some(
      (b) => new Date(b.startDate) < endDate && new Date(b.endDate) > startDate
    );
  const availableRooms = property.roomDetails?.availableRooms || 1;
  const overlappingBookedCount =
    nights > 0
      ? (property.bookedDates || []).filter(
          (b) => new Date(b.checkIn) < endDate && new Date(b.checkOut) > startDate
        ).length
      : 0;
  const isDateRangeUnavailable =
    hasBlockedConflict || overlappingBookedCount >= availableRooms;

  const maxGuestsAllowed = Math.max(1, Number(property.maxGuests || 6));
  const guestOptions = Array.from(
    { length: maxGuestsAllowed },
    (_, idx) => idx + 1
  );

  const hostName = property.host?.name || "Superhost";
  const hostInitial = hostName[0] || "S";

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
          type="button"
          onClick={() => toggleWishlist(property)}
          className="flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm font-semibold transition cursor-pointer"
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
                {property.propertyType || "Entire stay"} hosted by {hostName}
              </h2>
              <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
                {property.maxGuests ?? 4} guests · {property.bedrooms ?? 2} bedrooms ·{" "}
                {property.roomDetails?.beds ?? 2} beds · {property.bathrooms ?? 2} bathrooms
                {property.roomDetails?.roomSizeSqFt
                  ? ` · ${property.roomDetails.roomSizeSqFt} sq.ft`
                  : ""}
              </p>
            </div>
            {property.host?.avatar ? (
              <img
                src={property.host.avatar}
                alt={hostName}
                className="w-12 h-12 rounded-full object-cover shadow"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF385C] to-orange-400 text-white flex items-center justify-center font-bold text-lg shadow">
                {hostInitial}
              </div>
            )}
          </div>

          {(property.shortDescription || property.description) && (
            <div className="space-y-2 pb-6 border-b border-neutral-200 dark:border-neutral-800">
              {property.shortDescription && (
                <p className="font-semibold text-base">{property.shortDescription}</p>
              )}
              {property.description && (
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {property.description}
                </p>
              )}
            </div>
          )}

          <div className="space-y-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex gap-4">
              <span className="text-2xl">🏆</span>
              <div>
                <h3 className="font-semibold">Top 5% of homes</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Highly ranked based on ratings, reviews, and reliability.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-2xl">🔑</span>
              <div>
                <h3 className="font-semibold">Self check-in</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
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
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] text-neutral-800 dark:text-neutral-200 font-medium"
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
                    className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-sm"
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
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 text-sm focus:outline-none focus:border-[#FF385C]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary text-sm py-2 px-5 disabled:opacity-50 cursor-pointer"
                >
                  {submittingReview ? "Submitting..." : "Post Review"}
                </button>
              </form>
            ) : (
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
                <Link to="/login" className="text-[#FF385C] font-semibold underline">
                  Log in
                </Link>{" "}
                to leave a review for this stay.
              </p>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No guest reviews yet. Be the first to review!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id || rev.id}
                    className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">
                        {rev.user?.name || "Guest"}
                      </span>
                      <span className="text-xs font-semibold">★ {rev.rating}</span>
                    </div>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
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
                <span className="text-neutral-500 dark:text-neutral-400 text-sm"> / night</span>
              </div>
              <span className="text-sm font-semibold">
                ★ {property.rating.toFixed(2)}
              </span>
            </div>

            <div className="border border-neutral-300 dark:border-neutral-700 rounded-xl overflow-hidden mb-4">
              <div className="grid grid-cols-2 border-b border-neutral-300 dark:border-neutral-700">
                <div className="p-3 border-r border-neutral-300 dark:border-neutral-700">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Check-in
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-neutral-900 dark:text-neutral-100 text-xs sm:text-sm font-medium focus:outline-none mt-1"
                  />
                </div>
                <div className="p-3">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Check-out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-transparent text-neutral-900 dark:text-neutral-100 text-xs sm:text-sm font-medium focus:outline-none mt-1"
                  />
                </div>
              </div>

              <div className="p-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-transparent dark:bg-[#1e1e1e] text-neutral-900 dark:text-neutral-100 text-sm font-medium focus:outline-none mt-1"
                >
                  {guestOptions.map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isDateRangeUnavailable && (
              <p className="text-xs text-red-500 mb-3 font-medium">
                Selected dates are unavailable for this property. Please choose another range.
              </p>
            )}

            <button
              type="button"
              onClick={handleReserve}
              disabled={nights <= 0 || isDateRangeUnavailable}
              className="btn-primary w-full disabled:opacity-50 cursor-pointer"
            >
              {nights <= 0
                ? "Select valid dates"
                : isDateRangeUnavailable
                  ? "Dates unavailable"
                  : "Reserve"}
            </button>

            {nights > 0 && (
              <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="underline text-neutral-600 dark:text-neutral-400">
                    Accommodation ({nights} {nights === 1 ? "night" : "nights"})
                  </span>
                  <span>{formatPrice(baseTotal)}</span>
                </div>
                {extraGuestTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="underline text-neutral-600 dark:text-neutral-400">
                      Extra guest fee
                    </span>
                    <span>{formatPrice(extraGuestTotal)}</span>
                  </div>
                )}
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
