import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CalendarCheck,
  CalendarClock,
  IndianRupee,
  Percent,
  RefreshCw,
  AlertCircle,
  Plus,
  Clock,
  Activity,
} from "lucide-react";
import StatCard from "../components/StatCard";
import { fetchAdminDashboard } from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const BOOKING_STATUS_BADGE = {
  Confirmed:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Cancelled:
    "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  Completed:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
};

const EMPTY_STATS = {
  totalProperties: 0,
  activeProperties: 0,
  inactiveProperties: 0,
  totalBookings: 0,
  upcomingCheckIns: 0,
  upcomingCheckOuts: 0,
  totalRevenue: 0,
  paidBookingsCount: 0,
  occupancyRate: null,
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    const data = await fetchAdminDashboard();
    setStats(data?.stats || EMPTY_STATS);
    setRecentBookings(Array.isArray(data?.recentBookings) ? data.recentBookings : []);
    setRecentActivity(Array.isArray(data?.recentActivity) ? data.recentActivity : []);
  }, []);

  useEffect(() => {
    let active = true;

    fetchAdminDashboard()
      .then((data) => {
        if (!active) return;
        setStats(data?.stats || EMPTY_STATS);
        setRecentBookings(
          Array.isArray(data?.recentBookings) ? data.recentBookings : []
        );
        setRecentActivity(
          Array.isArray(data?.recentActivity) ? data.recentActivity : []
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || "Failed to load your dashboard."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to refresh dashboard.");
    } finally {
      setRefreshing(false);
    }
  };

  const kpiCards = [
    {
      title: "My Properties",
      value: stats.totalProperties ?? 0,
      subtitle: `${stats.activeProperties ?? 0} active · ${
        stats.inactiveProperties ?? 0
      } inactive`,
      icon: Building2,
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? 0,
      subtitle: "Across your properties",
      icon: CalendarCheck,
    },
    {
      title: "Upcoming (30d)",
      value: stats.upcomingCheckIns ?? 0,
      subtitle: `${stats.upcomingCheckOuts ?? 0} upcoming check-outs`,
      icon: CalendarClock,
    },
    {
      title: "Verified Revenue",
      value: formatPrice(stats.totalRevenue ?? 0),
      subtitle: `${stats.paidBookingsCount ?? 0} paid bookings`,
      icon: IndianRupee,
    },
    {
      title: "30-Day Occupancy",
      value:
        stats.occupancyRate !== null && stats.occupancyRate !== undefined
          ? `${stats.occupancyRate}%`
          : "—",
      subtitle:
        stats.activeProperties > 0
          ? "Confirmed stays next 30 days"
          : "Publish an active property",
      icon: Percent,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Overview
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Performance and reservations for properties you own
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/properties/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF385C] hover:bg-[#e00b41] text-white text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Property</span>
          </Link>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/10 flex items-center justify-between gap-3 text-sm text-red-500">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpiCards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={card.value}
            subtitle={card.subtitle}
            icon={card.icon}
            loading={loading}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <section className="lg:col-span-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF385C]" />
              <h3 className="text-base font-bold">Recent Bookings</h3>
            </div>
            <Link
              to="/admin/bookings"
              className="text-xs font-semibold text-[#FF385C] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#181818] text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-5">Guest</th>
                  <th className="py-3 px-5">Property</th>
                  <th className="py-3 px-5">Dates</th>
                  <th className="py-3 px-5">Total</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-neutral-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 px-6 text-center text-neutral-500">
                      <p className="font-medium text-neutral-700 dark:text-neutral-300">
                        No bookings on your properties yet
                      </p>
                      <p className="text-xs mt-1">
                        Once guests book your published listings, reservations appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr key={b._id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-xs">{b.user?.name || "Guest"}</p>
                        <p className="text-xs text-neutral-500">{b.user?.email || "—"}</p>
                      </td>
                      <td className="py-3.5 px-5 text-xs font-medium">
                        {b.listing?.title || "Property"}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-500 whitespace-nowrap">
                        {formatShortDate(b.checkIn)} → {formatShortDate(b.checkOut)}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-xs whitespace-nowrap">
                        {formatPrice(b.grandTotal ?? 0)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            BOOKING_STATUS_BADGE[b.status] ||
                            "bg-neutral-500/10 text-neutral-500 border-neutral-500/20"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#FF385C]" />
            <h3 className="text-base font-bold">Recent Activity</h3>
          </div>

          <div className="p-5 space-y-4">
            {loading ? (
              <p className="text-xs text-neutral-500 text-center py-6">
                Loading activity...
              </p>
            ) : recentActivity.length === 0 ? (
              <div className="text-center py-8 text-xs text-neutral-500 space-y-2">
                <p className="font-medium text-neutral-700 dark:text-neutral-300">
                  No recent activity yet
                </p>
                <Link
                  to="/admin/properties/new"
                  className="text-[#FF385C] font-semibold hover:underline inline-block"
                >
                  Create your first property
                </Link>
              </div>
            ) : (
              recentActivity.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-3 pb-3 border-b last:border-b-0 border-neutral-100 dark:border-neutral-800"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                      {act.title}
                    </p>
                    <p className="text-xs text-neutral-500 truncate mt-0.5">
                      {act.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] text-neutral-400 shrink-0">
                    {formatShortDate(act.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
