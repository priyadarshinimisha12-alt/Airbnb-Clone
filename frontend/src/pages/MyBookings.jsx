import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { formatShortDate } from "../utils/dateUtils";
import { fetchMyBookings, cancelBooking } from "../services/bookingService";
import Loader from "../components/Loader";

const STATUS_STYLES = {
  Confirmed: "text-emerald-600 dark:text-emerald-400",
  Cancelled: "text-red-500 dark:text-red-400",
  Completed: "text-blue-600 dark:text-blue-400",
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    const data = await fetchMyBookings();
    setBookings(data);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMyBookings()
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load your bookings");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCancelBooking = async (bookingId) => {
    setError("");
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="py-4">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">Trips</h1>

      {error && (
        <div className="p-3 mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] rounded-2xl">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">No trips booked... yet!</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1 mb-6">
            Time to dust off your bags and start planning your next adventure.
          </p>
          <Link to="/" className="btn-primary inline-block">
            Start searching
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((item) => {
            const bookingId = item.id || item._id;
            const listing = item.listing;
            if (!listing) return null;

            return (
              <div
                key={bookingId}
                className="flex flex-col sm:flex-row gap-5 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-sm"
              >
                <img
                  src={listing.image}
                  alt={listing.title}
                  className="w-full sm:w-48 h-40 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold uppercase tracking-wider ${
                            STATUS_STYLES[item.status] || "text-neutral-500"
                          }`}
                        >
                          ● {item.status} · #{bookingId.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          · Payment: {item.paymentStatus || "Pending"}
                        </span>
                      </div>
                      <span className="text-sm font-bold">
                        {formatPrice(item.grandTotal)}
                      </span>
                    </div>
                    <Link
                      to={`/property/${listing.id}`}
                      className="text-lg font-bold text-neutral-900 dark:text-white hover:underline mt-1 block"
                    >
                      {listing.title}
                    </Link>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{listing.location}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 text-xs sm:text-sm">
                    <div className="text-neutral-600 dark:text-neutral-300">
                      <span className="font-semibold">Dates:</span>{" "}
                      {formatShortDate(item.checkIn)} → {formatShortDate(item.checkOut)}{" "}
                      ({item.nights} nights · {item.guests} guests)
                    </div>
                    {item.status === "Confirmed" && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(bookingId)}
                        disabled={cancellingId === bookingId}
                        className="text-red-500 hover:underline font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {cancellingId === bookingId
                          ? "Cancelling..."
                          : "Cancel reservation"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
