import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { calculateStayPricing } from "../utils/pricing";
import { getDefaultDates } from "../utils/dateUtils";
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
  const computedPricing = calculateStayPricing({
    property,
    checkIn,
    checkOut,
    guests,
  });
  const nights = computedPricing?.nights || state?.nights || 3;

  const [paymentMethod, setPaymentMethod] = useState("PayAtProperty");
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

  const baseTotal = computedPricing?.baseTotal ?? nights * property.price;
  const cleaningFee = computedPricing?.cleaningFee ?? (nights > 0 ? 1200 : 0);
  const serviceFee = computedPricing?.serviceFee ?? Math.round(baseTotal * 0.12);
  const extraGuestTotal = computedPricing?.extraGuestTotal ?? 0;
  const grandTotal =
    computedPricing?.grandTotal ?? baseTotal + cleaningFee + serviceFee + extraGuestTotal;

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
        paymentMethod,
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
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
        >
          ←
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold">Confirm reservation</h1>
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
                <p className="text-neutral-500 dark:text-neutral-400">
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
                <p className="text-neutral-500 dark:text-neutral-400">{guests} guests</p>
              </div>
              <span
                className="underline font-semibold cursor-pointer"
                onClick={() => navigate(-1)}
              >
                Edit
              </span>
            </div>
          </div>

          {/* Reservation & Payment Status */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Payment &amp; reservation</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("PayAtProperty")}
                className={`p-3.5 rounded-xl border text-sm font-semibold text-left transition cursor-pointer ${
                  paymentMethod === "PayAtProperty"
                    ? "border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-neutral-800 dark:text-neutral-200"
                }`}
              >
                🏠 Pay at property
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("DemoReservation")}
                className={`p-3.5 rounded-xl border text-sm font-semibold text-left transition cursor-pointer ${
                  paymentMethod === "DemoReservation"
                    ? "border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-neutral-800 dark:text-neutral-200"
                }`}
              >
                📝 Reservation hold
              </button>
            </div>

            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 space-y-1">
              <p className="font-semibold text-neutral-900 dark:text-white">
                Payment Status: Pending (No online payment processed)
              </p>
              <p>
                No payment gateway is connected yet. Confirming reserves your dates with{" "}
                <span className="font-medium">Pending</span> payment status—no card or UPI details are collected.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="btn-primary w-full text-base py-3.5 disabled:opacity-50 cursor-pointer"
          >
            {isProcessing
              ? "Confirming reservation..."
              : `Confirm reservation (${formatPrice(grandTotal)})`}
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
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">{property.category}</span>
                  <h3 className="font-semibold text-sm line-clamp-2">{property.title}</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{property.location}</p>
                </div>
                <p className="text-xs font-semibold">★ {property.rating.toFixed(2)}</p>
              </div>
            </div>

            <div className="py-6 space-y-3 text-sm border-b border-neutral-200 dark:border-neutral-800">
              <h3 className="text-lg font-semibold mb-2">Price details</h3>
              <div className="flex justify-between">
                <span>
                  Stay ({nights} {nights === 1 ? "night" : "nights"})
                </span>
                <span>{formatPrice(baseTotal)}</span>
              </div>
              {extraGuestTotal > 0 && (
                <div className="flex justify-between">
                  <span>Extra guest charges</span>
                  <span>{formatPrice(extraGuestTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Cleaning &amp; service fees</span>
                <span>{formatPrice(cleaningFee + serviceFee)}</span>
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
