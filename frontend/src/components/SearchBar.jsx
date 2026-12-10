// src/components/SearchBar.jsx
import { useNavigate } from "react-router-dom";

const SearchBar = () => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate("/search")}
      className="search-pill w-full max-w-md mx-auto sm:w-auto"
    >
      <button className="text-sm font-semibold px-4 border-r border-neutral-300 dark:border-neutral-700 truncate">
        Anywhere
      </button>
      <button className="hidden sm:block text-sm font-semibold px-4 border-r border-neutral-300 dark:border-neutral-700 truncate">
        Any week
      </button>
      <div className="flex items-center gap-3 pl-4 pr-1">
        <span className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
          Add guests
        </span>
        <div className="bg-[#FF385C] text-white p-2 rounded-full flex items-center justify-center shadow-sm">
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
        </div>
      </div>
    </div>
  );
};

export default SearchBar;