// src/components/Navbar.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import SearchBar from "./SearchBar";
import ThemeToggleButton from "./ThemeToggleButton";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="glass-nav">
      <div className="container-airbnb h-20 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link to="/" className="flex items-center gap-1.5 text-[#FF385C] shrink-0">
          <svg
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8 fill-current"
          >
            <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.392 3.405-6.701 3.636l-.261.015-.231.005c-3.447 0-6.358-2.416-6.358-6.478 0-.895.242-1.884.888-3.48l.218-.52c1.002-2.322 5.138-10.989 7.099-14.835l.533-1.025C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.937 2.002 4.478 4.358 4.478 1.664 0 3.591-1.052 5.45-2.927l.991-1.035.701.732c1.89 1.947 3.829 3.016 5.487 3.21l.214.016.238.005c2.356 0 4.357-1.541 4.357-4.478 0-.627-.145-1.237-.595-2.323l-.355-.847c-.969-2.258-5.105-10.916-7.031-14.692l-.523-1.008C18.053 3.539 17.239 3 16 3zm0 10c2.761 0 5 2.239 5 5s-2.239 5-5 5-5-2.239-5-5 2.239-5 5-5zm0 2c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
          </svg>
          <span className="hidden md:block font-bold text-xl tracking-tight">
            airbnb
          </span>
        </Link>

        {/* Center: Search Pill */}
        <SearchBar />

        {/* Right: Actions & User Dropdown */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 relative">
          <Link
            to="/wishlist"
            className="hidden lg:block text-sm font-medium px-4 py-2 rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            Wishlist
          </Link>

          <ThemeToggleButton />

          {/* Profile Pill Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Open account menu"
            className="flex items-center gap-2.5 border border-neutral-300 dark:border-neutral-700 rounded-full p-1.5 pl-3 hover:shadow-md transition bg-white dark:bg-[#1e1e1e] text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <div className="w-7 h-7 rounded-full bg-[#FF385C] text-white flex items-center justify-center text-xs font-bold uppercase">
              {user ? user.name[0] : "U"}
            </div>
          </button>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div
              onClick={() => setMenuOpen(false)}
              className="absolute right-0 top-14 w-56 bg-white dark:bg-[#1e1e1e] border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-2xl shadow-xl py-2 flex flex-col text-sm z-50"
            >
              {user ? (
                <>
                  <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-800">
                    <p className="font-semibold text-neutral-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{user.email}</p>
                  </div>
                  {user.role === "host" ? (
                    <Link
                      to="/admin/dashboard"
                      className="px-4 py-2.5 font-semibold text-[#FF385C] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Admin Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/profile"
                      className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Account
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/user/login"
                    className="px-4 py-2.5 font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Sign up
                  </Link>
                </>
              )}
              <hr className="my-1 border-neutral-200 dark:border-neutral-800" />
              <Link
                to="/wishlist"
                className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Wishlists
              </Link>
              <Link
                to="/my-bookings"
                className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Trips / Bookings
              </Link>
              {user && (
                <>
                  <hr className="my-1 border-neutral-200 dark:border-neutral-800" />
                  <button
                    onClick={() => {
                      logout({ redirectTo: "/" });
                    }}
                    className="w-full text-left px-4 py-2.5 text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-semibold"
                  >
                    Log out
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
