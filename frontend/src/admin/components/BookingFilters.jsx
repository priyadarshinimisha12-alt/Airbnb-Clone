import { Search, RotateCcw } from "lucide-react";

const BookingFilters = ({ filters, onChange, onReset }) => {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== "all" ||
    filters.paymentStatus !== "all" ||
    filters.timeframe !== "all" ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate) ||
    filters.sortBy !== "newest";

  const inputClass =
    "w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]";

  return (
    <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="sm:col-span-2 lg:col-span-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Booking ID, guest, or property..."
              value={filters.search}
              onChange={(e) => onChange("search", e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Timeframe
          </label>
          <select
            value={filters.timeframe}
            onChange={(e) => onChange("timeframe", e.target.value)}
            className={inputClass}
          >
            <option value="all">All Bookings</option>
            <option value="upcoming">Upcoming Check-ins</option>
            <option value="past">Past Bookings</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Booking Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => onChange("status", e.target.value)}
            className={inputClass}
          >
            <option value="all">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Check-in From
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange("startDate", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Check-in To
          </label>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => onChange("endDate", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-neutral-500">
              Payment:
            </label>
            <select
              value={filters.paymentStatus}
              onChange={(e) => onChange("paymentStatus", e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-xs font-medium focus:outline-none focus:border-[#FF385C]"
            >
              <option value="all">All Payments</option>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-neutral-500">
              Sort:
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => onChange("sortBy", e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-xs font-medium focus:outline-none focus:border-[#FF385C]"
            >
              <option value="newest">Newest Created</option>
              <option value="oldest">Oldest Created</option>
              <option value="checkin_asc">Check-in: Soonest</option>
              <option value="checkin_desc">Check-in: Latest</option>
              <option value="amount_desc">Amount: High to Low</option>
              <option value="amount_asc">Amount: Low to High</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF385C] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingFilters;
