import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Plus,
} from "lucide-react";
import {
  deleteAdminListing,
  fetchAdminListings,
  updateAdminListing,
} from "../../services/adminService";
import PropertyFilters from "../components/PropertyFilters";
import PropertyTable from "../components/PropertyTable";
import PropertyDetailsModal from "../components/PropertyDetailsModal";

const DEFAULT_FILTERS = {
  search: "",
  category: "All",
  status: "all",
  sortBy: "newest",
};

const PAGE_LIMIT = 8;

const AdminProperties = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [deletingProperty, setDeletingProperty] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadListings = useCallback(async () => {
    const data = await fetchAdminListings({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      category: filters.category,
      status: filters.status,
      sortBy: filters.sortBy,
    });
    setListings(Array.isArray(data?.listings) ? data.listings : []);
    setPagination(
      data?.pagination || {
        page,
        limit: PAGE_LIMIT,
        total: 0,
        totalPages: 1,
      }
    );
  }, [page, debouncedSearch, filters.category, filters.status, filters.sortBy]);

  useEffect(() => {
    let active = true;

    fetchAdminListings({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      category: filters.category,
      status: filters.status,
      sortBy: filters.sortBy,
    })
      .then((data) => {
        if (!active) return;
        setListings(Array.isArray(data?.listings) ? data.listings : []);
        setPagination(
          data?.pagination || {
            page,
            limit: PAGE_LIMIT,
            total: 0,
            totalPages: 1,
          }
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load your properties.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, debouncedSearch, filters.category, filters.status, filters.sortBy]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
    setLoading(true);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
    setPage(1);
    setLoading(true);
  };

  const handleToggleActive = async (property) => {
    const nextActive = property.isActive === false;
    setBusyId(property._id);
    setFeedback(null);
    try {
      await updateAdminListing(property._id, { isActive: nextActive });
      await loadListings();
      setFeedback({
        type: "success",
        message: `"${property.title}" is now ${nextActive ? "Active" : "Inactive"}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to update status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProperty) return;
    const target = deletingProperty;
    setBusyId(target._id);
    setFeedback(null);
    try {
      const res = await deleteAdminListing(target._id);
      setDeletingProperty(null);
      await loadListings();
      setFeedback({
        type: "success",
        message: res?.message || "Property action completed.",
      });
    } catch (err) {
      setDeletingProperty(null);
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to delete property.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            My Properties
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {pagination.total} {pagination.total === 1 ? "property" : "properties"} owned by you
          </p>
        </div>

        <Link
          to="/admin/properties/new"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#e00b41] text-white text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Property</span>
        </Link>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-500"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadListings()
                .then(() => setError(""))
                .catch((err) =>
                  setError(err.response?.data?.message || "Failed to reload.")
                )
                .finally(() => setLoading(false));
            }}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <PropertyFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <PropertyTable
        listings={listings}
        loading={loading}
        busyId={busyId}
        onView={(item) => setSelectedProperty(item)}
        onToggleActive={handleToggleActive}
        onDelete={(item) => setDeletingProperty(item)}
      />

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-neutral-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold disabled:opacity-40 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.min(pagination.totalPages, p + 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold disabled:opacity-40 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onEdit={(item) => {
            setSelectedProperty(null);
            navigate(`/admin/properties/${item._id}/edit`);
          }}
        />
      )}

      {deletingProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">
                  {deletingProperty.bookingCount > 0
                    ? "Deactivate Property?"
                    : "Delete Property?"}
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {deletingProperty.bookingCount > 0
                    ? `"${deletingProperty.title}" has ${deletingProperty.bookingCount} booking record(s). To preserve booking history, it will be deactivated instead of deleted.`
                    : `"${deletingProperty.title}" has no bookings and will be permanently deleted.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProperty(null)}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busyId === deletingProperty._id}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
              >
                {deletingProperty.bookingCount > 0
                  ? "Deactivate Property"
                  : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProperties;
