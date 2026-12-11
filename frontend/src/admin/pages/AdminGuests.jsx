import { useEffect, useState } from "react";
import { Search, Users, CalendarCheck, AlertCircle } from "lucide-react";
import { fetchAdminGuests } from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const AdminGuests = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedGuest, setSelectedGuest] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    fetchAdminGuests(debouncedSearch)
      .then((data) => {
        if (!active) return;
        setGuests(Array.isArray(data?.guests) ? data.guests : []);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load guests.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Guests</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Guests who have booked your properties
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search guest name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setLoading(true);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-sm focus:outline-none focus:border-[#FF385C]"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#181818] text-xs font-semibold uppercase tracking-wider text-neutral-500">
                <th className="py-3.5 px-5">Guest</th>
                <th className="py-3.5 px-5">Contact</th>
                <th className="py-3.5 px-5">Total Bookings</th>
                <th className="py-3.5 px-5">Confirmed</th>
                <th className="py-3.5 px-5">Last Check-in</th>
                <th className="py-3.5 px-5">Total Booking Value</th>
                <th className="py-3.5 px-5 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    Loading guest overview...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 px-6 text-center text-neutral-500">
                    <Users className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                    <p className="font-semibold text-neutral-700 dark:text-neutral-300">
                      No guests found
                    </p>
                    <p className="text-xs mt-1">
                      Guests who reserve your properties will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                guests.map((g) => (
                  <tr key={g._id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="py-3.5 px-5 font-semibold">{g.name}</td>
                    <td className="py-3.5 px-5 text-xs text-neutral-500">
                      <span className="block">{g.email}</span>
                      {g.phone && <span className="block">{g.phone}</span>}
                    </td>
                    <td className="py-3.5 px-5 font-semibold">{g.bookingsCount}</td>
                    <td className="py-3.5 px-5 text-emerald-600 dark:text-emerald-400 font-semibold">
                      {g.confirmedCount}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-neutral-500">
                      {formatShortDate(g.lastCheckIn)}
                    </td>
                    <td className="py-3.5 px-5 font-semibold">
                      {formatPrice(g.totalBookingAmount || 0)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedGuest(g)}
                        className="text-xs font-semibold text-[#FF385C] hover:underline cursor-pointer"
                      >
                        View Stays
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <div>
                <h3 className="text-lg font-bold">{selectedGuest.name}</h3>
                <p className="text-xs text-neutral-500">{selectedGuest.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGuest(null)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-2.5">
              {(selectedGuest.stays || []).map((stay) => (
                <div
                  key={stay._id}
                  className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-sm flex items-center gap-1.5">
                      <CalendarCheck className="w-3.5 h-3.5 text-[#FF385C]" />
                      {stay.propertyTitle}
                    </p>
                    <p className="text-neutral-500">
                      {formatShortDate(stay.checkIn)} → {formatShortDate(stay.checkOut)} ·{" "}
                      {stay.guests} guests
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatPrice(stay.grandTotal)}</p>
                    <p className="text-neutral-500">
                      {stay.status} · {stay.paymentStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGuests;
