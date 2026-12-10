import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { calculateNights, getDefaultDates } from "../utils/dateUtils";
import { fetchListingById } from "../services/listingService";
import { createBooking } from "../services/bookingService";
import Loader from "../components/Loader";

const BookingPage = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const defaults = getDefaultDates();
  const [property, setProperty] = useState(state?.property || null);
  const [loading, setLoading] = useState(!state?.property);

  const checkIn = state?.checkIn || defaults.checkIn;
  const checkOut = state?.checkOut || defaults.checkOut;
  const guests = state?.guests || 2;
  const nights = state?.nights || calculateNights(checkIn, checkOut) || 3;

  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (property) return;
    let active = true;
    setLoading(true);
    fetchListingById(id)
      .then((data) => {
        if (active) setProperty(data);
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
  }, [id, property]);

  if (loading) {
    return <Loader />;
  }

  if (!property) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold">Booking session expired</h2>
        <Link to="/" className="text-[#FF385C] underline mt-3 inline-block">
          Return Home
        </Link>
      </div>
    );
  }

  const baseTotal = nights * property.price;
  const cleaningFee = nights > 0 ? 1200 : 0;
  const serviceFee = Math.round(baseTotal * 0.12);
  const grandTotal = state?.grandTotal || baseTotal + cleaningFee + serviceFee;

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError("");
    setIsProcessing(true);

    try {
      await createBooking({
        listingId: property.id || property._id,
        checkIn,
        checkOut,
        guests,
        nights,
        grandTotal,
      });
      navigate("/my-bookings");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to confirm booking. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6">
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
        >
          ←
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold">Confirm and pay</h1>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Trip Summary & Payment Form */}
        <form onSubmit={handleConfirmBooking} className="space-y-8">
          <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="text-xl font-semibold">Your trip</h2>
            <div className="flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold">Dates</p>
                <p className="text-neutral-500">
                  {checkIn} to {checkOut} ({nights} nights)
                </p>
              </div>
              <span
                className="underline font-semibold cursor-pointer"
                onClick={() => navigate(-1)}
              >
                Edit
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold">Guests</p>
                <p className="text-neutral-500">{guests} guests</p>
              </div>
              <span
                className="underline font-semibold cursor-pointer"
                onClick={() => navigate(-1)}
              >
                Edit
              </span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Pay with</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`p-3.5 rounded-xl border text-sm font-semibold text-left transition ${
                  paymentMethod === "upi"
                    ? "border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800"
                    : "border-neutral-300 dark:border-neutral-700"
                }`}
              >
                ⚡ UPI (GPay / PhonePe)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`p-3.5 rounded-xl border text-sm font-semibold text-left transition ${
                  paymentMethod === "card"
                    ? "border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800"
                    : "border-neutral-300 dark:border-neutral-700"
                }`}
              >
                💳 Credit / Debit Card
              </button>
            </div>

            {paymentMethod === "upi" ? (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-500 mb-1.5">
                  UPI ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="username@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none focus:border-neutral-900 dark:focus:border-white"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Card Number (0000 0000 0000 0000)"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="MM / YY"
                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    placeholder="CVV"
                    maxLength={3}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="btn-primary w-full text-base py-3.5 disabled:opacity-50"
          >
            {isProcessing
              ? "Confirming reservation..."
              : `Confirm and pay ${formatPrice(grandTotal)}`}
          </button>
        </form>

        {/* Right: Property Price Card */}
        <div>
          <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] sticky top-28">
            <div className="flex gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
              <img
                src={property.image}
                alt={property.title}
                className="w-28 h-24 rounded-xl object-cover shrink-0"
              />
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-xs text-neutral-500">{property.category}</span>
                  <h3 className="font-semibold text-sm line-clamp-2">{property.title}</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">{property.location}</p>
                </div>
                <p className="text-xs font-semibold">★ {property.rating.toFixed(2)}</p>
              </div>
            </div>

            <div className="py-6 space-y-3 text-sm border-b border-neutral-200 dark:border-neutral-800">
              <h3 className="text-lg font-semibold mb-2">Price details</h3>
              <div className="flex justify-between">
                <span>
                  {formatPrice(property.price)} × {nights} nights
                </span>
                <span>{formatPrice(property.price * nights)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cleaning & service fees</span>
                <span>{formatPrice(grandTotal - property.price * nights)}</span>
              </div>
            </div>

            <div className="pt-4 flex justify-between font-bold text-base">
              <span>Total (INR)</span>
              <span>{formatPrice(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
