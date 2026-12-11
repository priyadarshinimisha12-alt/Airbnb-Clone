import { Link } from "react-router-dom";
import { Eye, Pencil, Power, Trash2, CalendarRange, ExternalLink } from "lucide-react";
import { formatPrice } from "../../utils/formatPrice";

const PropertyTable = ({
  listings,
  loading,
  busyId,
  onView,
  onToggleActive,
  onDelete,
}) => {
  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#181818] text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <th className="py-3.5 px-5">Property</th>
              <th className="py-3.5 px-5">Type &amp; Category</th>
              <th className="py-3.5 px-5">Capacity</th>
              <th className="py-3.5 px-5">Price / Night</th>
              <th className="py-3.5 px-5">Bookings</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-14 text-center text-neutral-500">
                  Loading your properties...
                </td>
              </tr>
            ) : listings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 px-6 text-center text-neutral-500">
                  <p className="font-semibold text-neutral-700 dark:text-neutral-300">
                    No properties found
                  </p>
                  <p className="text-xs mt-1 mb-4">
                    Add your first property to start accepting reservations.
                  </p>
                  <Link
                    to="/admin/properties/new"
                    className="btn-primary text-xs py-2 px-4 inline-block"
                  >
                    + Add Property
                  </Link>
                </td>
              </tr>
            ) : (
              listings.map((item) => {
                const isActive = item.isActive !== false;
                const isBusy = busyId === item._id;

                return (
                  <tr
                    key={item._id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3.5 min-w-[230px]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-14 h-11 rounded-xl object-cover bg-neutral-200 dark:bg-neutral-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-neutral-900 dark:text-white truncate max-w-[220px]">
                            {item.title}
                          </p>
                          <p className="text-xs text-neutral-500 truncate max-w-[220px]">
                            {item.location}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 whitespace-nowrap text-xs">
                      <span className="font-medium text-neutral-800 dark:text-neutral-200 block">
                        {item.propertyType || "Entire home"}
                      </span>
                      <span className="text-neutral-500">{item.category}</span>
                    </td>

                    <td className="py-3.5 px-5 text-xs text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                      {item.maxGuests ?? 4} guests · {item.bedrooms ?? 2} bd ·{" "}
                      {item.roomDetails?.availableRooms || 1} unit(s)
                    </td>

                    <td className="py-3.5 px-5 font-semibold whitespace-nowrap">
                      {formatPrice(item.price)}
                    </td>

                    <td className="py-3.5 px-5 text-xs whitespace-nowrap">
                      <span className="font-semibold">{item.bookingCount ?? 0}</span> total
                      {item.confirmedBookingCount > 0 && (
                        <span className="block text-[11px] text-emerald-600 dark:text-emerald-400">
                          {item.confirmedBookingCount} confirmed
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          isActive
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-neutral-500/10 text-neutral-500 border-neutral-500/20"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        {isActive && (
                          <Link
                            to={`/property/${item._id}`}
                            title="Preview on customer site"
                            className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => onView(item)}
                          disabled={isBusy}
                          title="Inspect details"
                          className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/admin/properties/${item._id}/edit`}
                          title="Edit property"
                          className="p-2 rounded-lg text-[#FF385C] hover:bg-[#FF385C]/10 transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/availability?propertyId=${item._id}`}
                          title="Availability & pricing"
                          className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                        >
                          <CalendarRange className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onToggleActive(item)}
                          disabled={isBusy}
                          title={isActive ? "Deactivate listing" : "Activate listing"}
                          className={`p-2 rounded-lg transition cursor-pointer ${
                            isActive
                              ? "text-amber-600 hover:bg-amber-500/10"
                              : "text-emerald-600 hover:bg-emerald-500/10"
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          disabled={isBusy}
                          title="Delete or deactivate"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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

export default PropertyTable;
