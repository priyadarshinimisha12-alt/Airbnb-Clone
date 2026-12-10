import { useEffect, useState } from "react";
import { formatPrice } from "../utils/formatPrice";
import { fetchListings } from "../services/listingService";
import PropertyGrid from "../components/PropertyGrid";
import Loader from "../components/Loader";

const SearchResults = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(20000);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const timer = setTimeout(() => {
      fetchListings({ search: query, category, maxPrice })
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
  }, [query, category, maxPrice]);

  return (
    <div className="py-4">
      {/* Search & Filter Controls Bar */}
      <div className="p-5 mb-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1e1e1e] grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
        {/* Location / Keyword Input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
            Where to?
          </label>
          <input
            type="text"
            placeholder="Search Goa, Manali, Udaipur, Mumbai..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-sm focus:outline-none focus:border-[#FF385C]"
          />
        </div>

        {/* Category Select */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
            Property Type
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-sm focus:outline-none focus:border-[#FF385C]"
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
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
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
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">
          {loading
            ? "Searching stays..."
            : `${listings.length} ${listings.length === 1 ? "stay" : "stays"} found`}
        </h1>
        {(query || category !== "All" || maxPrice < 20000) && (
          <button
            onClick={() => {
              setQuery("");
              setCategory("All");
              setMaxPrice(20000);
            }}
            className="text-sm font-semibold text-[#FF385C] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <Loader />
      ) : error ? (
        <p className="text-red-500 text-center py-10">{error}</p>
      ) : (
        <PropertyGrid listings={listings} />
      )}
    </div>
  );
};

export default SearchResults;
