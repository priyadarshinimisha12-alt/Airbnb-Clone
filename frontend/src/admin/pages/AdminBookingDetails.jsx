import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Users,
  Building2,
  User,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  cancelAdminBooking,
  fetchAdminBookingById,
} from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const AdminBookingDetails = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [priceBreakdown, setPriceBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadDetail = useCallback(async () => {
    const data = await fetchAdminBookingById(id);
    setBooking(data?.booking || null);
    setPriceBreakdown(data?.priceBreakdown || null);
  }, [id]);

  useEffect(() => {
    let active = true;
    fetchAdminBookingById(id)
      .then((data) => {
        if (!active) return;
        setBooking(data?.booking || null);
        setPriceBreakdown(data?.priceBreakdown || null);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load booking details."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmCancel = async () => {
    setCancelling(true);
    setFeedback(null);
    try {
      const res = await cancelAdminBooking(id);
      setConfirmOpen(false);
      await loadDetail();
      setFeedback({
        type: "success",
        message:
          res?.message ||
          "Booking cancelled and property availability restored.",
      });
    } catch (err) {
      setConfirmOpen(false);
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to cancel booking.",
      });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-neutral-500">
        Loading booking details...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-4">
        <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || "Booking not found."}</span>
        </div>
        <Link
          to="/admin/bookings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF385C] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Bookings
        </Link>
      </div>
    );
  }

  const shortId = String(booking._id || "").slice(-6).toUpperCase();
  const canCancel = booking.status === "Confirmed";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/bookings"
            className="p-2 rounded-full hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold">Booking #{shortId}</h2>
            <p className="text-xs text-neutral-500">
              Created {formatShortDate(booking.createdAt)} · Ref {booking._id}
            </p>
          </div>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
          >
            Cancel Booking
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-neutral-800 text-xs">
          <div>
            <span className="text-neutral-500 block">Booking Status</span>
            <span className="font-bold text-sm">{booking.status}</span>
          </div>
          <div>
            <span className="text-neutral-500 block">Payment Status</span>
            <span className="font-bold text-sm">
              {booking.paymentStatus || "Pending"}
            </span>
          </div>
          <div>
            <span className="text-neutral-500 block">Payment Method</span>
            <span className="font-semibold inline-flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-[#FF385C]" />
              {booking.paymentMethod || "PayAtProperty"}
            </span>
          </div>
          {booking.cancelledAt && (
            <div className="text-red-500 font-medium">
              Cancelled {formatShortDate(booking.cancelledAt)}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#FF385C]" />
              Guest Information
            </p>
            <p className="font-bold">{booking.user?.name || "Guest"}</p>
            <p className="text-xs text-neutral-500">{booking.user?.email || "—"}</p>
            {booking.user?.phone && (
              <p className="text-xs text-neutral-500">{booking.user.phone}</p>
            )}
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#FF385C]" />
              Property
            </p>
            <p className="font-bold">{booking.listing?.title || "Property"}</p>
            <p className="text-xs text-neutral-500">
              {booking.listing?.location || "—"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
            <span className="text-neutral-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#FF385C]" />
              Check-in
            </span>
            <p className="font-bold mt-1">{formatShortDate(booking.checkIn)}</p>
          </div>
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
            <span className="text-neutral-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#FF385C]" />
              Check-out
            </span>
            <p className="font-bold mt-1">{formatShortDate(booking.checkOut)}</p>
          </div>
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
            <span className="text-neutral-500">Nights</span>
            <p className="font-bold mt-1">{booking.nights}</p>
          </div>
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
            <span className="text-neutral-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#FF385C]" />
              Guests
            </span>
            <p className="font-bold mt-1">{booking.guests}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2 text-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Pricing Breakdown
          </h3>
          {priceBreakdown?.isExact ? (
            <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300">
              <div className="flex justify-between">
                <span>
                  {formatPrice(priceBreakdown.nightlyRate)} ×{" "}
                  {priceBreakdown.nights} nights
                </span>
                <span>{formatPrice(priceBreakdown.baseTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cleaning fee</span>
                <span>{formatPrice(priceBreakdown.cleaningFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Service fee (12%)</span>
                <span>{formatPrice(priceBreakdown.serviceFee)}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Itemized historical fees are not stored separately for this booking.
            </p>
          )}
          <div className="flex justify-between font-bold pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <span>Grand Total</span>
            <span>{formatPrice(booking.grandTotal ?? 0)}</span>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Cancel Confirmed Booking?</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Booking #{shortId} will be marked Cancelled and dates will be
                  freed. Payment status remains unchanged until a payment gateway
                  is connected.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingDetails;
