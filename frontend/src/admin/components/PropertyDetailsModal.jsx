import { useEffect, useState } from "react";
import { X, Users, BedDouble, Bath, MapPin, CalendarCheck, MessageSquare, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchAdminListingById } from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import { formatShortDate } from "../../utils/dateUtils";

const PropertyDetailsModal = ({ property, onClose, onEdit }) => {
  const [details, setDetails] = useState(property);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAdminListingById(property._id)
      .then((data) => {
        if (active && data) setDetails(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [property._id]);

  const isActive = details?.isActive !== false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-2xl">
        <div className="sticky top-0 z-10 px-6 py-4 bg-white dark:bg-[#1e1e1e] border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Property Overview</h3>
            <p className="text-xs text-neutral-500">
              {details?.propertyType || "Entire home"} · {details?.category}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="relative rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 aspect-video">
            <img
              src={details?.image}
              alt={details?.title}
              className="w-full h-full object-cover"
            />
            <span
              className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold ${
                isActive
                  ? "bg-emerald-600 text-white"
                  : "bg-neutral-900/80 text-white"
              }`}
            >
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h4 className="text-xl font-bold">{details?.title}</h4>
              <p className="inline-flex items-center gap-1.5 text-sm text-neutral-500 mt-1">
                <MapPin className="w-4 h-4 shrink-0 text-[#FF385C]" />
                <span>{details?.location}</span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-lg font-bold">
                {formatPrice(details?.price ?? 0)}{" "}
                <span className="text-xs font-normal text-neutral-500">/ night</span>
              </p>
              <p className="text-xs text-neutral-500">
                ★ {Number(details?.rating ?? 4.85).toFixed(2)} rating
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 rounded-2xl bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-neutral-800 text-xs">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF385C]" />
              <span>{details?.maxGuests ?? 4} Guests</span>
            </div>
            <div className="flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-[#FF385C]" />
              <span>
                {details?.bedrooms ?? 2} Bd · {details?.roomDetails?.beds ?? 2} Beds
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="w-4 h-4 text-[#FF385C]" />
              <span>{details?.bathrooms ?? 2} Baths</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#FF385C]" />
              <span>
                {loading
                  ? "..."
                  : `${details?.reservations?.length ?? details?.bookingCount ?? 0} Active Stays`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#FF385C]" />
              <span>
                {loading ? "..." : `${details?.reviewCount ?? 0} Reviews`}
              </span>
            </div>
          </div>

          {(details?.shortDescription || details?.description) && (
            <div className="space-y-1">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Description
              </h5>
              {details?.shortDescription && (
                <p className="text-sm font-medium">{details.shortDescription}</p>
              )}
              {details?.description && (
                <p className="text-sm text-neutral-600 dark:text-neutral-300">
                  {details.description}
                </p>
              )}
            </div>
          )}

          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
              Amenities
            </h5>
            <div className="flex flex-wrap gap-2">
              {(details?.amenities || []).map((perk) => (
                <span
                  key={perk}
                  className="px-3 py-1 rounded-xl text-xs font-medium bg-neutral-100 dark:bg-neutral-800"
                >
                  {perk}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs text-neutral-400">
            Created {formatShortDate(details?.createdAt)} · Room unit(s):{" "}
            {details?.roomDetails?.availableRooms || 1}
          </p>
        </div>

        <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          {isActive ? (
            <Link
              to={`/property/${details._id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF385C] hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview on Customer Website</span>
            </Link>
          ) : (
            <span className="text-xs text-neutral-400">
              Activate listing to preview publicly
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(details)}
              className="px-4 py-2 rounded-xl bg-[#FF385C] hover:bg-[#e00b41] text-xs font-semibold text-white cursor-pointer"
            >
              Edit Property
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetailsModal;
