import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Calendar,
  Lock,
  Unlock,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
} from "lucide-react";
import {
  fetchAdminListingById,
  fetchAdminListings,
  updateAdminListing,
} from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AdminAvailability = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPropertyId = searchParams.get("propertyId") || "";

  const [properties, setProperties] = useState([]);
  const [selectedId, setSelectedId] = useState(initialPropertyId);
  const [propertyDetail, setPropertyDetail] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState("");

  // Block date range inputs
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("Owner maintenance / personal stay");

  // Pricing quick-editor state
  const [priceForm, setPriceForm] = useState({
    price: "",
    weekendPrice: "",
    seasonalPrice: "",
    cleaningFee: 1200,
    extraGuestFee: 0,
  });

  // Calendar month view
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());

  useEffect(() => {
    let active = true;
    fetchAdminListings({ page: 1, limit: 50 })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.listings) ? data.listings : [];
        setProperties(list);
        if (!selectedId && list.length > 0) {
          setSelectedId(list[0]._id);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load properties.");
        }
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId]);

  const loadSelectedProperty = useCallback(async (propId) => {
    if (!propId) return;
    setLoadingDetail(true);
    setError("");
    try {
      const detail = await fetchAdminListingById(propId);
      setPropertyDetail(detail);
      setPriceForm({
        price: detail.price ?? "",
        weekendPrice: detail.pricing?.weekendPrice ?? "",
        seasonalPrice: detail.pricing?.seasonalPrice ?? "",
        cleaningFee: detail.pricing?.cleaningFee ?? 1200,
        extraGuestFee: detail.pricing?.extraGuestFee ?? 0,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load property availability.");
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadSelectedProperty(selectedId);
    }
  }, [selectedId, loadSelectedProperty]);

  const handleSelectProperty = (id) => {
    setSelectedId(id);
    setSearchParams(id ? { propertyId: id } : {});
    setFeedback(null);
  };

  const handleBlockDates = async (e) => {
    e.preventDefault();
    if (!propertyDetail) return;
    setFeedback(null);

    if (!blockStart || !blockEnd || new Date(blockEnd) <= new Date(blockStart)) {
      setFeedback({
        type: "error",
        message: "End date must be after start date.",
      });
      return;
    }

    const existingBlocks = Array.isArray(propertyDetail.blockedDates)
      ? propertyDetail.blockedDates
      : [];

    const nextBlocks = [
      ...existingBlocks.map((b) => ({
        startDate: b.startDate,
        endDate: b.endDate,
        reason: b.reason,
      })),
      {
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason.trim() || "Blocked by owner",
      },
    ];

    setSaving(true);
    try {
      await updateAdminListing(propertyDetail._id, { blockedDates: nextBlocks });
      setBlockStart("");
      setBlockEnd("");
      await loadSelectedProperty(propertyDetail._id);
      setFeedback({
        type: "success",
        message: "Dates blocked successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to block dates.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUnblockDate = async (indexToRemove) => {
    if (!propertyDetail) return;
    setFeedback(null);
    const existingBlocks = Array.isArray(propertyDetail.blockedDates)
      ? propertyDetail.blockedDates
      : [];
    const nextBlocks = existingBlocks
      .filter((_, i) => i !== indexToRemove)
      .map((b) => ({
        startDate: b.startDate,
        endDate: b.endDate,
        reason: b.reason,
      }));

    setSaving(true);
    try {
      await updateAdminListing(propertyDetail._id, { blockedDates: nextBlocks });
      await loadSelectedProperty(propertyDetail._id);
      setFeedback({
        type: "success",
        message: "Date block removed.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to unblock dates.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    if (!propertyDetail) return;
    setFeedback(null);

    const basePrice = Number(priceForm.price);
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      setFeedback({
        type: "error",
        message: "Base nightly price must be greater than 0.",
      });
      return;
    }

    setSaving(true);
    try {
      await updateAdminListing(propertyDetail._id, {
        price: basePrice,
        pricing: {
          weekendPrice:
            priceForm.weekendPrice === "" ? null : Number(priceForm.weekendPrice),
          seasonalPrice:
            priceForm.seasonalPrice === "" ? null : Number(priceForm.seasonalPrice),
          cleaningFee: Number(priceForm.cleaningFee) || 0,
          extraGuestFee: Number(priceForm.extraGuestFee) || 0,
          baseGuestsIncluded: propertyDetail.pricing?.baseGuestsIncluded || 2,
        },
      });
      await loadSelectedProperty(propertyDetail._id);
      setFeedback({
        type: "success",
        message: "Pricing updated successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to update pricing.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Build calendar cells for current month
  const calendarDays = useMemo(() => {
    const firstDay = new Date(Date.UTC(calYear, calMonth, 1));
    const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
    const startOffset = firstDay.getUTCDay();

    const reservations = propertyDetail?.reservations || [];
    const blocks = propertyDetail?.blockedDates || [];

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const dayStart = new Date(Date.UTC(calYear, calMonth, d));
      const dayNext = new Date(Date.UTC(calYear, calMonth, d + 1));

      const isBooked = reservations.some(
        (r) => new Date(r.checkIn) < dayNext && new Date(r.checkOut) > dayStart
      );
      const isBlocked = blocks.some(
        (b) => new Date(b.startDate) < dayNext && new Date(b.endDate) > dayStart
      );

      cells.push({
        day: d,
        status: isBooked ? "booked" : isBlocked ? "blocked" : "available",
      });
    }

    return cells;
  }, [calYear, calMonth, propertyDetail]);

  const shiftMonth = (delta) => {
    const next = new Date(Date.UTC(calYear, calMonth + delta, 1));
    setCalYear(next.getUTCFullYear());
    setCalMonth(next.getUTCMonth());
  };

  if (loadingList) {
    return (
      <div className="py-16 text-center text-sm text-neutral-500">
        Loading availability manager...
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="py-16 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] space-y-3">
        <Calendar className="w-8 h-8 text-[#FF385C] mx-auto" />
        <h2 className="text-lg font-bold">No properties to manage</h2>
        <p className="text-xs text-neutral-500">
          Add a property first to manage its calendar, blocked dates, and pricing.
        </p>
        <Link to="/admin/properties/new" className="btn-primary text-xs py-2.5 px-5 inline-block">
          Add Property
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Availability &amp; Pricing</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Inspect booked dates, block/unblock dates, and adjust nightly or weekend pricing
          </p>
        </div>

        <div className="w-full sm:w-72">
          <select
            value={selectedId}
            onChange={(e) => handleSelectProperty(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-sm font-medium focus:outline-none focus:border-[#FF385C]"
          >
            {properties.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.location})
              </option>
            ))}
          </select>
        </div>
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

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500">
          {error}
        </div>
      )}

      {loadingDetail || !propertyDetail ? (
        <div className="py-12 text-center text-sm text-neutral-500">
          Loading property calendar...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Availability Calendar */}
          <div className="lg:col-span-2 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {MONTH_NAMES[calMonth]} {calYear}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-neutral-400">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((cell, idx) =>
                cell === null ? (
                  <div key={`empty-${idx}`} className="h-11" />
                ) : (
                  <div
                    key={cell.day}
                    className={`h-11 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold ${
                      cell.status === "booked"
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                        : cell.status === "blocked"
                          ? "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
                          : "bg-neutral-50 dark:bg-[#181818] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200"
                    }`}
                  >
                    <span>{cell.day}</span>
                  </div>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-neutral-500">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-neutral-200 dark:bg-neutral-700" />
                Available
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500/40" />
                Booked (Confirmed)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-red-500/40" />
                Blocked by Owner
              </span>
            </div>

            {/* Confirmed Reservations & Blocked Ranges List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Confirmed Reservations ({propertyDetail.reservations?.length || 0})
                </h4>
                {(propertyDetail.reservations || []).length === 0 ? (
                  <p className="text-xs text-neutral-400">No upcoming reservations.</p>
                ) : (
                  <div className="space-y-2">
                    {propertyDetail.reservations.map((r) => (
                      <div
                        key={r._id}
                        className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs"
                      >
                        <p className="font-semibold">
                          {formatShortDate(r.checkIn)} → {formatShortDate(r.checkOut)}
                        </p>
                        <p className="text-neutral-500">
                          {r.user?.name || "Guest"} · {r.guests} guests
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Blocked Dates ({propertyDetail.blockedDates?.length || 0})
                </h4>
                {(propertyDetail.blockedDates || []).length === 0 ? (
                  <p className="text-xs text-neutral-400">No blocked date ranges.</p>
                ) : (
                  <div className="space-y-2">
                    {propertyDetail.blockedDates.map((b, idx) => (
                      <div
                        key={`${b.startDate}-${idx}`}
                        className="p-2.5 rounded-xl bg-red-500/5 border border-red-500/20 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold">
                            {formatShortDate(b.startDate)} →{" "}
                            {formatShortDate(b.endDate)}
                          </p>
                          <p className="text-neutral-500">{b.reason}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleUnblockDate(idx)}
                          disabled={saving}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 font-semibold hover:bg-white dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          Unblock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Block Dates + Quick Pricing Editor */}
          <div className="space-y-6">
            <form
              onSubmit={handleBlockDates}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-3.5"
            >
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#FF385C]" />
                <h3 className="text-sm font-bold">Block Dates</h3>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={blockStart}
                  onChange={(e) => setBlockStart(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  min={blockStart || undefined}
                  value={blockEnd}
                  onChange={(e) => setBlockEnd(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving..." : "Block Selected Dates"}
              </button>
            </form>

            <form
              onSubmit={handleSavePricing}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-3.5"
            >
              <div className="flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-[#FF385C]" />
                <h3 className="text-sm font-bold">Pricing Controls</h3>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  Base Nightly Price ({formatPrice(priceForm.price || 0)})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={priceForm.price}
                  onChange={(e) =>
                    setPriceForm((p) => ({ ...p, price: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Weekend Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Optional"
                    value={priceForm.weekendPrice}
                    onChange={(e) =>
                      setPriceForm((p) => ({ ...p, weekendPrice: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Seasonal Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Optional"
                    value={priceForm.seasonalPrice}
                    onChange={(e) =>
                      setPriceForm((p) => ({ ...p, seasonalPrice: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Cleaning Fee
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={priceForm.cleaningFee}
                    onChange={(e) =>
                      setPriceForm((p) => ({ ...p, cleaningFee: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Extra Guest Fee
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={priceForm.extraGuestFee}
                    onChange={(e) =>
                      setPriceForm((p) => ({ ...p, extraGuestFee: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-xs focus:outline-none focus:border-[#FF385C]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full py-2.5 text-xs disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Updating..." : "Save Pricing"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAvailability;
