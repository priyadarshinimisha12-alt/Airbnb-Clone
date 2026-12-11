import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  CalendarCheck,
  CalendarRange,
  Users,
  MessageSquare,
  UserCog,
  LogOut,
  X,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "My Properties", to: "/admin/properties", icon: Building2, end: true },
  { label: "Add Property", to: "/admin/properties/new", icon: PlusCircle },
  { label: "Bookings", to: "/admin/bookings", icon: CalendarCheck },
  { label: "Availability & Pricing", to: "/admin/availability", icon: CalendarRange },
  { label: "Guests", to: "/admin/guests", icon: Users },
  { label: "Reviews", to: "/admin/reviews", icon: MessageSquare },
  { label: "Profile / Settings", to: "/admin/profile", icon: UserCog },
];

const AdminSidebar = ({ open, onClose, onLogout }) => {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#181818] border-r border-neutral-200 dark:border-neutral-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Airbnb Brand Header */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <Link
            to="/admin/dashboard"
            onClick={onClose}
            className="flex items-center gap-2 text-[#FF385C]"
          >
            <svg
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 fill-current shrink-0"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.392 3.405-6.701 3.636l-.261.015-.231.005c-3.447 0-6.358-2.416-6.358-6.478 0-.895.242-1.884.888-3.48l.218-.52c1.002-2.322 5.138-10.989 7.099-14.835l.533-1.025C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.937 2.002 4.478 4.358 4.478 1.664 0 3.591-1.052 5.45-2.927l.991-1.035.701.732c1.89 1.947 3.829 3.016 5.487 3.21l.214.016.238.005c2.356 0 4.357-1.541 4.357-4.478 0-.627-.145-1.237-.595-2.323l-.355-.847c-.969-2.258-5.105-10.916-7.031-14.692l-.523-1.008C18.053 3.539 17.239 3 16 3zm0 10c2.761 0 5 2.239 5 5s-2.239 5-5 5-5-2.239-5-5 2.239-5 5-5zm0 2c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
            </svg>
            <div className="leading-tight">
              <span className="block font-bold text-lg tracking-tight">airbnb</span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Admin Portal
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-[#FF385C]/10 text-[#FF385C] font-semibold"
                      : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-1 shrink-0">
          <Link
            to="/search"
            onClick={onClose}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>View Customer Site</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
