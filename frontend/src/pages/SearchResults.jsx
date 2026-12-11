import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { fetchListings } from "../services/listingService";
import PropertyGrid from "../components/PropertyGrid";
import Loader from "../components/Loader";

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("search") || "");
  const [category, setCategory] = useState(() => searchParams.get("category") || "All");
  const [maxPrice, setMaxPrice] = useState(() => {
    const p = Number(searchParams.get("maxPrice"));
    return Number.isFinite(p) && p > 0 ? p : 20000;
  });
  const [checkIn, setCheckIn] = useState(() => searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(() => searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(() => {
    const g = Number(searchParams.get("guests"));
    return Number.isFinite(g) && g > 0 ? g : 0;
  });

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Sync state when navigating from the header SearchBar with updated URL query params.
  useEffect(() => {
    setQuery(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "All");
    const p = Number(searchParams.get("maxPrice"));
    setMaxPrice(Number.isFinite(p) && p > 0 ? p : 20000);
    setCheckIn(searchParams.get("checkIn") || "");
    setCheckOut(searchParams.get("checkOut") || "");
    const g = Number(searchParams.get("guests"));
    setGuests(Number.isFinite(g) && g > 0 ? g : 0);
  }, [searchParams]);

  const hasIncompleteDateRange = Boolean((checkIn && !checkOut) || (!checkIn && checkOut));
  const hasInvalidDateOrder = Boolean(
    checkIn && checkOut && new Date(checkOut) <= new Date(checkIn)
  );

  useEffect(() => {
    if (hasInvalidDateOrder) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      fetchListings({
        search: query,
        category,
        maxPrice,
        checkIn: !hasIncompleteDateRange ? checkIn : "",
        checkOut: !hasIncompleteDateRange ? checkOut : "",
        guests: guests > 0 ? guests : undefined,
      })
        .then((data) => {
          if (active) setListings(data);
        })
        .catch((err) => {
          if (active) {
            setError(err.response?.data?.message || "Failed to search stays.");
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, category, maxPrice, checkIn, checkOut, guests, hasIncompleteDateRange, hasInvalidDateOrder]);

  const effectiveError = hasInvalidDateOrder
    ? "Check-out date must be after check-in date."
    : error;

  const hasActiveFilters =
    Boolean(query) ||
    category !== "All" ||
    maxPrice < 20000 ||
    Boolean(checkIn) ||
    Boolean(checkOut) ||
    guests > 0;

  const handleReset = () => {
    setQuery("");
    setCategory("All");
    setMaxPrice(20000);
    setCheckIn("");
    setCheckOut("");
    setGuests(0);
    setSearchParams({});
  };

  return (
    <div className="py-4">
      {/* Search & Filter Controls Bar */}
      <div className="p-5 mb-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1e1e1e] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-end">
        {/* Location / Keyword Input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            Where to?
          </label>
          <input
            type="text"
            placeholder="Search Goa, Manali, Udaipur, Mumbai..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 text-sm focus:outline-none focus:border-[#FF385C]"
          />
        </div>

        {/* Category Select */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            Property Type
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:border-[#FF385C]"
          >
            <option value="All">All Stays</option>
            <option value="Amazing Pools">Amazing Pools</option>
            <option value="Cabins">Cabins</option>
            <option value="Beachfront">Beachfront</option>
            <option value="Mountains">Mountains</option>
            <option value="Historical">Historical</option>
            <option value="Trending">Trending</option>
          </select>
        </div>

        {/* Max Price Slider */}
        <div>
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            <span>Max Price / Night</span>
            <span className="text-neutral-900 dark:text-white">
              {formatPrice(maxPrice)}
            </span>
          </div>
          <input
            type="range"
            min={3000}
            max={20000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#FF385C] cursor-pointer"
          />
        </div>

        {/* Check-in Date */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            Check-in
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:border-[#FF385C]"
          />
        </div>

        {/* Check-out Date */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            Check-out
          </label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:border-[#FF385C]"
          />
        </div>

        {/* Guests */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
            Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-sm focus:outline-none focus:border-[#FF385C]"
          >
            <option value={0}>Any guests</option>
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <option key={num} value={num}>
                {num}+ {num === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasIncompleteDateRange && (
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
          Select both check-in and check-out dates to filter by availability.
        </p>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
          {loading
            ? "Searching stays..."
            : `${listings.length} ${listings.length === 1 ? "stay" : "stays"} found`}
        </h1>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="text-sm font-semibold text-[#FF385C] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {loading && !hasInvalidDateOrder ? (
        <Loader />
      ) : effectiveError ? (
        <p className="text-red-500 text-center py-10">{effectiveError}</p>
      ) : (
        <PropertyGrid listings={listings} />
      )}
    </div>
  );
};

export default SearchResults;
