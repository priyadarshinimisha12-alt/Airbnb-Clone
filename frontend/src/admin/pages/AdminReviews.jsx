import { useEffect, useState } from "react";
import { Star, MessageSquare, AlertCircle } from "lucide-react";
import {
  fetchAdminListings,
  fetchAdminReviews,
} from "../../services/adminService";
import { formatShortDate } from "../../utils/dateUtils";

const AdminReviews = () => {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ totalReviews: 0, averageRating: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminListings({ page: 1, limit: 50 })
      .then((data) => {
        setProperties(Array.isArray(data?.listings) ? data.listings : []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;

    fetchAdminReviews(selectedProperty)
      .then((data) => {
        if (!active) return;
        setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
        setSummary(data?.summary || { totalReviews: 0, averageRating: 0 });
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load reviews.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedProperty]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Property Reviews</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Guest feedback across your properties ({summary.totalReviews} reviews ·{" "}
            {summary.averageRating > 0 ? `★ ${summary.averageRating}` : "No ratings yet"})
          </p>
        </div>

        <select
          value={selectedProperty}
          onChange={(e) => {
            setSelectedProperty(e.target.value);
            setLoading(true);
          }}
          className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e] text-sm focus:outline-none focus:border-[#FF385C]"
        >
          <option value="all">All My Properties</option>
          {properties.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-500">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1e1e1e]">
          <MessageSquare className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
          <p className="font-semibold text-neutral-700 dark:text-neutral-300">
            No reviews yet
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Customer reviews on your properties will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">{rev.user?.name || "Guest"}</p>
                  <p className="text-xs text-neutral-500">
                    {rev.listing?.title || "Property"} ·{" "}
                    {formatShortDate(rev.createdAt)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
