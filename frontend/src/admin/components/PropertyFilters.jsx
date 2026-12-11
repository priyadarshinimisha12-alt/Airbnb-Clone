import { Search, RotateCcw } from "lucide-react";

const CATEGORIES = [
  "All",
  "Amazing Pools",
  "Cabins",
  "Beachfront",
  "Mountains",
  "Historical",
  "Trending",
];

const PropertyFilters = ({ filters, onChange, onReset }) => {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.category !== "All" ||
    filters.status !== "all" ||
    filters.sortBy !== "newest";

  return (
    <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Title or location..."
              value={filters.search}
              onChange={(e) => onChange("search", e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => onChange("status", e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active (Published)</option>
            <option value="inactive">Inactive (Hidden)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1">
            Sort By
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange("sortBy", e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF385C] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default PropertyFilters;
