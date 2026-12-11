// src/components/SearchBar.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { formatShortDate } from "../utils/dateUtils";

const SearchBar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const containerRef = useRef(null);

  const [destination, setDestination] = useState(() => searchParams.get("search") || "");
  const [checkIn, setCheckIn] = useState(() => searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(() => searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(() => Number(searchParams.get("guests")) || 0);
  const [activePopover, setActivePopover] = useState(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActivePopover(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    setActivePopover(null);

    const params = new URLSearchParams();
    if (destination.trim()) params.set("search", destination.trim());
    if (checkIn && checkOut && new Date(checkOut) > new Date(checkIn)) {
      params.set("checkIn", checkIn);
      params.set("checkOut", checkOut);
    }
    if (guests > 0) params.set("guests", String(guests));

    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : "/search");
  };

  const dateLabel =
    checkIn && checkOut
      ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`
      : "Any week";

  const guestLabel =
    guests > 0 ? `${guests} ${guests === 1 ? "guest" : "guests"}` : "Add guests";

  return (
    <div ref={containerRef} className="relative w-full max-w-md mx-auto sm:w-auto">
      <form onSubmit={handleSearch} className="search-pill w-full">
        <div className="px-3 border-r border-neutral-300 dark:border-neutral-700 flex items-center min-w-0">
          <input
            type="text"
            aria-label="Destination"
            placeholder="Anywhere"
            value={destination}
            onFocus={() => setActivePopover(null)}
            onChange={(e) => setDestination(e.target.value)}
            className="w-24 sm:w-28 bg-transparent text-sm font-semibold text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-900 dark:placeholder:text-neutral-100 focus:outline-none truncate"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            setActivePopover((prev) => (prev === "dates" ? null : "dates"))
          }
          className="hidden sm:block text-sm font-semibold text-neutral-900 dark:text-neutral-100 px-4 border-r border-neutral-300 dark:border-neutral-700 truncate cursor-pointer"
        >
          {dateLabel}
        </button>

        <div className="flex items-center gap-3 pl-4 pr-1">
          <button
            type="button"
            onClick={() =>
              setActivePopover((prev) => (prev === "guests" ? null : "guests"))
            }
            className="text-sm text-neutral-500 dark:text-neutral-400 truncate cursor-pointer"
          >
            {guestLabel}
          </button>

          <button
            type="submit"
            aria-label="Search stays"
            className="bg-[#FF385C] hover:bg-[#e00b41] text-white p-2 rounded-full flex items-center justify-center shadow-sm transition cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
          </button>
        </div>
      </form>

      {activePopover === "dates" && (
        <div className="absolute left-1/2 -translate-x-1/2 top-14 w-80 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] text-neutral-900 dark:text-neutral-100 shadow-xl z-50 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-xs focus:outline-none focus:border-[#FF385C]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 text-xs focus:outline-none focus:border-[#FF385C]"
              />
            </div>
          </div>
          {checkIn && checkOut && new Date(checkOut) <= new Date(checkIn) && (
            <p className="text-xs text-red-500">Check-out must be after check-in.</p>
          )}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                setCheckIn("");
                setCheckOut("");
              }}
              className="text-xs text-neutral-500 dark:text-neutral-400 hover:underline cursor-pointer"
            >
              Clear dates
            </button>
            <button
              type="button"
              onClick={handleSearch}
              className="text-xs font-semibold text-white bg-[#FF385C] hover:bg-[#e00b41] px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {activePopover === "guests" && (
        <div className="absolute right-0 top-14 w-64 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] text-neutral-900 dark:text-neutral-100 shadow-xl z-50 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Guests</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Minimum capacity</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setGuests((g) => Math.max(0, g - 1))}
                className="w-7 h-7 rounded-full border border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-sm font-bold hover:border-neutral-900 dark:hover:border-white cursor-pointer"
              >
                −
              </button>
              <span className="w-5 text-center text-sm font-semibold">{guests}</span>
              <button
                type="button"
                onClick={() => setGuests((g) => Math.min(12, g + 1))}
                className="w-7 h-7 rounded-full border border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-sm font-bold hover:border-neutral-900 dark:hover:border-white cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setGuests(0)}
              className="text-xs text-neutral-500 dark:text-neutral-400 hover:underline cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleSearch}
              className="text-xs font-semibold text-white bg-[#FF385C] hover:bg-[#e00b41] px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
