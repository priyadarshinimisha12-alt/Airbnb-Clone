import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  cancelAdminBooking,
  fetchAdminBookings,
} from "../../services/adminService";
import BookingFilters from "../components/BookingFilters";
import BookingTable from "../components/BookingTable";

const DEFAULT_FILTERS = {
  search: "",
  timeframe: "all",
  status: "all",
  paymentStatus: "all",
  startDate: "",
  endDate: "",
  sortBy: "newest",
};

const PAGE_LIMIT = 10;

const AdminBookings = () => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const invalidDateRange = Boolean(
    filters.startDate &&
      filters.endDate &&
      new Date(filters.endDate) < new Date(filters.startDate)
  );

  const loadBookings = useCallback(async () => {
    const data = await fetchAdminBookings({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      timeframe: filters.timeframe,
      status: filters.status,
      paymentStatus: filters.paymentStatus,
      startDate: filters.startDate,
      endDate: filters.endDate,
      sortBy: filters.sortBy,
    });
    setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
    setPagination(
      data?.pagination || {
        page,
        limit: PAGE_LIMIT,
        total: 0,
        totalPages: 1,
      }
    );
  }, [
    page,
    debouncedSearch,
    filters.timeframe,
    filters.status,
    filters.paymentStatus,
    filters.startDate,
    filters.endDate,
    filters.sortBy,
  ]);

  useEffect(() => {
    if (invalidDateRange) {
      return;
    }

    let active = true;

    fetchAdminBookings({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      timeframe: filters.timeframe,
      status: filters.status,
      paymentStatus: filters.paymentStatus,
      startDate: filters.startDate,
      endDate: filters.endDate,
      sortBy: filters.sortBy,
    })
      .then((data) => {
        if (!active) return;
        setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
        setPagination(
          data?.pagination || {
            page,
            limit: PAGE_LIMIT,
            total: 0,
            totalPages: 1,
          }
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load bookings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    page,
    debouncedSearch,
    filters.timeframe,
    filters.status,
    filters.paymentStatus,
    filters.startDate,
    filters.endDate,
    filters.sortBy,
    invalidDateRange,
  ]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
    if (field !== "startDate" && field !== "endDate") {
      setLoading(true);
    }
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
    setPage(1);
    setLoading(true);
  };

  const handleRefresh = async () => {
    if (invalidDateRange) return;
    setRefreshing(true);
    setError("");
    try {
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to refresh bookings.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    const target = cancellingBooking;
    setBusyId(target._id);
    setFeedback(null);
    try {
      const res = await cancelAdminBooking(target._id);
      setCancellingBooking(null);
      await loadBookings();
      setFeedback({
        type: "success",
        message:
          res?.message ||
          "Booking cancelled and property availability restored.",
      });
    } catch (err) {
      setCancellingBooking(null);
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to cancel booking.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const effectiveError = invalidDateRange
    ? "Check-in To date must be on or after Check-in From date."
    : error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Bookings</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Reservations across your properties ({pagination.total} total)
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing || invalidDateRange}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {effectiveError && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{effectiveError}</span>
          </div>
          {!invalidDateRange && (
            <button
              type="button"
              onClick={handleRefresh}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <BookingFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <BookingTable
        bookings={bookings}
        loading={loading && !invalidDateRange}
        busyId={busyId}
        onCancel={(item) => setCancellingBooking(item)}
      />

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-neutral-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold disabled:opacity-40 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.min(pagination.totalPages, p + 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold disabled:opacity-40 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {cancellingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Cancel Confirmed Booking?</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Booking #
                  {String(cancellingBooking._id || "").slice(-6).toUpperCase()} for{" "}
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {cancellingBooking.listing?.title || "your property"}
                  </span>{" "}
                  will be marked Cancelled and availability restored. Payment
                  status remains unchanged until a payment gateway is integrated.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={busyId === cancellingBooking._id}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
              >
                {busyId === cancellingBooking._id
                  ? "Cancelling..."
                  : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
