import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, LogOut, Plus } from "lucide-react";
import ThemeToggleButton from "../../components/ThemeToggleButton";

const AdminHeader = ({ user, onOpenSidebar, onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-20 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="p-2 rounded-full text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight">
            Property Owner Dashboard
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 hidden sm:block">
            Manage your listings, pricing, availability, and reservations
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 relative">
        <Link
          to="/admin/properties/new"
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF385C] hover:bg-[#e00b41] text-white text-xs font-semibold shadow-xs transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Property</span>
        </Link>

        <ThemeToggleButton />

        {/* Owner Profile Pill */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2.5 border border-neutral-300 dark:border-neutral-700 rounded-full p-1.5 pl-3 hover:shadow-md transition bg-white dark:bg-[#1e1e1e] cursor-pointer"
        >
          <span className="hidden md:block text-xs font-semibold text-neutral-800 dark:text-neutral-200 max-w-[120px] truncate">
            {user?.name || "Admin"}
          </span>
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#FF385C] text-white flex items-center justify-center text-xs font-bold uppercase">
              {user?.name?.[0] || "A"}
            </div>
          )}
        </button>

        {menuOpen && (
          <div
            onClick={() => setMenuOpen(false)}
            className="absolute right-0 top-14 w-56 bg-white dark:bg-[#1e1e1e] border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl py-2 flex flex-col text-sm z-50"
          >
            <div className="px-4 py-2.5 border-b border-neutral-200 dark:border-neutral-800">
              <p className="font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-[#FF385C]">
                Admin · Property Owner
              </span>
            </div>
            <Link
              to="/admin/properties"
              className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              My Properties
            </Link>
            <Link
              to="/admin/bookings"
              className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Bookings
            </Link>
            <Link
              to="/admin/profile"
              className="px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Profile &amp; Settings
            </Link>
            <hr className="my-1 border-neutral-200 dark:border-neutral-800" />
            <button
              type="button"
              onClick={onLogout}
              className="w-full text-left px-4 py-2.5 text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default AdminHeader;
