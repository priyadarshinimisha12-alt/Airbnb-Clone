import { Link } from "react-router-dom";
import { Eye, Ban } from "lucide-react";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const BOOKING_BADGE = {
  Confirmed:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Cancelled:
    "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  Completed:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
};

const PAYMENT_BADGE = {
  Paid: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Pending:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Unpaid:
    "bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 border-neutral-500/20",
  Refunded:
    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
};

const BookingTable = ({ bookings, loading, busyId, onCancel }) => {
  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#181818] text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <th className="py-3.5 px-5">Ref</th>
              <th className="py-3.5 px-5">Guest</th>
              <th className="py-3.5 px-5">Property</th>
              <th className="py-3.5 px-5">Dates &amp; Guests</th>
              <th className="py-3.5 px-5">Amount</th>
              <th className="py-3.5 px-5">Booking</th>
              <th className="py-3.5 px-5">Payment</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-14 text-center text-neutral-500">
                  Loading bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-14 px-6 text-center text-neutral-500">
                  <p className="font-semibold text-neutral-700 dark:text-neutral-300">
                    No bookings found for your properties
                  </p>
                  <p className="text-xs mt-1">
                    Reservations made on your active properties will appear here.
                  </p>
                </td>
              </tr>
            ) : (
              bookings.map((item) => {
                const bookingId = String(item._id || "");
                const shortId = bookingId.slice(-6).toUpperCase();
                const isBusy = busyId === bookingId;
                const canCancel = item.status === "Confirmed";
                const paymentStatus = item.paymentStatus || "Pending";

                return (
                  <tr
                    key={bookingId}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold">
                        #{shortId}
                      </span>
                      <span className="block text-[11px] text-neutral-400">
                        {formatShortDate(item.createdAt)}
                      </span>
                    </td>

                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-xs">
                        {item.user?.name || "Guest"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.user?.email || "—"}
                      </p>
                    </td>

                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-xs truncate max-w-[200px]">
                        {item.listing?.title || "Property"}
                      </p>
                      <p className="text-xs text-neutral-500 truncate max-w-[200px]">
                        {item.listing?.location || "—"}
                      </p>
                    </td>

                    <td className="py-3.5 px-5 text-xs text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                      {formatShortDate(item.checkIn)} →{" "}
                      {formatShortDate(item.checkOut)}
                      <span className="block text-[11px] text-neutral-400 mt-0.5">
                        {item.nights} {item.nights === 1 ? "night" : "nights"} ·{" "}
                        {item.guests} {item.guests === 1 ? "guest" : "guests"}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 font-semibold whitespace-nowrap">
                      {formatPrice(item.grandTotal ?? 0)}
                    </td>

                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          BOOKING_BADGE[item.status] ||
                          "bg-neutral-500/10 text-neutral-500 border-neutral-500/20"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          PAYMENT_BADGE[paymentStatus] ||
                          "bg-neutral-500/10 text-neutral-500 border-neutral-500/20"
                        }`}
                      >
                        {paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Link
                          to={`/admin/bookings/${bookingId}`}
                          title="View booking details"
                          className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => onCancel(item)}
                            disabled={isBusy}
                            title="Cancel confirmed booking"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingTable;
