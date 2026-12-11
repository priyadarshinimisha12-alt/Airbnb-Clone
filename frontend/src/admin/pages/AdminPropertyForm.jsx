import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import {
  createAdminListing,
  fetchAdminListingById,
  updateAdminListing,
} from "../../services/adminService";
import { formatPrice } from "../../utils/formatPrice";
import PropertyImageUploader from "../components/PropertyImageUploader";
import AmenitiesSelector from "../components/AmenitiesSelector";

const CATEGORIES = [
  "Amazing Pools",
  "Cabins",
  "Beachfront",
  "Mountains",
  "Historical",
  "Trending",
];

const PROPERTY_TYPES = [
  "Entire home",
  "Hotel",
  "Boutique Stay",
  "Villa",
  "Cabin",
  "Resort",
  "Apartment",
  "Cottage",
];

const BED_TYPES = [
  "King Bed",
  "Queen Bed",
  "Double Bed",
  "Twin Beds",
  "Bunk Bed",
  "Sofa Bed",
];

const INITIAL_FORM = {
  title: "",
  propertyType: "Entire home",
  category: "Amazing Pools",
  location: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  lat: "",
  lng: "",
  distance: "Prime location",
  dates: "Available all month",
  shortDescription: "",
  description: "",
  roomName: "Standard Suite",
  roomCount: 1,
  availableRooms: 1,
  roomSizeSqFt: "",
  bedrooms: 1,
  beds: 1,
  bedType: "Queen Bed",
  bathrooms: 1,
  maxGuests: 2,
  roomDescription: "",
  price: 4500,
  weekendPrice: "",
  seasonalPrice: "",
  cleaningFee: 1200,
  extraGuestFee: 0,
  baseGuestsIncluded: 2,
  amenities: ["Wi-Fi", "Air conditioning", "Kitchen", "Free Parking"],
  imageAssets: [],
  isActive: true,
};

const AdminPropertyForm = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = mode === "edit";

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit || !id) return;
    let active = true;

    fetchAdminListingById(id)
      .then((data) => {
        if (!active || !data) return;
        const existingAssets =
          Array.isArray(data.imageAssets) && data.imageAssets.length > 0
            ? data.imageAssets
            : [
                ...(data.image ? [{ url: data.image, publicId: "", source: "url" }] : []),
                ...(Array.isArray(data.images)
                  ? data.images
                      .filter((u) => u && u !== data.image)
                      .map((u) => ({ url: u, publicId: "", source: "url" }))
                  : []),
              ];

        setForm({
          title: data.title || "",
          propertyType: data.propertyType || "Entire home",
          category: data.category || "Amazing Pools",
          location: data.location || "",
          street: data.address?.street || "",
          city: data.address?.city || "",
          state: data.address?.state || "",
          country: data.address?.country || "",
          postalCode: data.address?.postalCode || "",
          lat: data.coordinates?.lat ?? "",
          lng: data.coordinates?.lng ?? "",
          distance: data.distance || "Prime location",
          dates: data.dates || "Available all month",
          shortDescription: data.shortDescription || "",
          description: data.description || "",
          roomName: data.roomDetails?.roomName || "Entire Property",
          roomCount: data.roomDetails?.roomCount ?? 1,
          availableRooms: data.roomDetails?.availableRooms ?? 1,
          roomSizeSqFt: data.roomDetails?.roomSizeSqFt ?? "",
          bedrooms: data.bedrooms ?? 1,
          beds: data.roomDetails?.beds ?? 1,
          bedType: data.roomDetails?.bedType || "Queen Bed",
          bathrooms: data.bathrooms ?? 1,
          maxGuests: data.maxGuests ?? 2,
          roomDescription: data.roomDetails?.roomDescription || "",
          price: data.price ?? 0,
          weekendPrice: data.pricing?.weekendPrice ?? "",
          seasonalPrice: data.pricing?.seasonalPrice ?? "",
          cleaningFee: data.pricing?.cleaningFee ?? 1200,
          extraGuestFee: data.pricing?.extraGuestFee ?? 0,
          baseGuestsIncluded: data.pricing?.baseGuestsIncluded ?? 2,
          amenities: Array.isArray(data.amenities) ? data.amenities : [],
          imageAssets: existingAssets,
          isActive: data.isActive !== false,
        });
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Failed to load property.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Sample 2-night weekday total matching backend calculateStayPricing
  const sampleNightly =
    Number(form.seasonalPrice) > 0
      ? Number(form.seasonalPrice)
      : Number(form.price) || 0;
  const sampleBase = sampleNightly * 2;
  const sampleCleaning = Number(form.cleaningFee) || 0;
  const sampleServiceFee = Math.round(sampleBase * 0.12);
  const sampleTotal = sampleBase + sampleCleaning + sampleServiceFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Please enter a property or hotel name.");
      return;
    }
    if (form.imageAssets.length === 0) {
      setError("Please upload at least one property image.");
      return;
    }
    if (!Number(form.price) || Number(form.price) <= 0) {
      setError("Base nightly price must be greater than 0.");
      return;
    }

    const derivedLocation =
      form.location.trim() ||
      [form.city.trim(), form.state.trim() || form.country.trim()]
        .filter(Boolean)
        .join(", ");

    if (!derivedLocation) {
      setError("Please enter a city/country or display location.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      propertyType: form.propertyType,
      category: form.category,
      location: derivedLocation,
      distance: form.distance.trim() || "Prime location",
      dates: form.dates.trim() || "Available all month",
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      address: {
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        postalCode: form.postalCode.trim(),
      },
      coordinates: {
        lat: form.lat === "" ? null : Number(form.lat),
        lng: form.lng === "" ? null : Number(form.lng),
      },
      maxGuests: Number(form.maxGuests),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      roomDetails: {
        roomName: form.roomName.trim() || "Entire Property",
        roomCount: Number(form.roomCount),
        availableRooms: Number(form.availableRooms),
        roomSizeSqFt:
          form.roomSizeSqFt === "" ? null : Number(form.roomSizeSqFt),
        beds: Number(form.beds),
        bedType: form.bedType,
        roomDescription: form.roomDescription.trim(),
      },
      amenities: form.amenities,
      imageAssets: form.imageAssets,
      price: Number(form.price),
      pricing: {
        weekendPrice:
          form.weekendPrice === "" ? null : Number(form.weekendPrice),
        seasonalPrice:
          form.seasonalPrice === "" ? null : Number(form.seasonalPrice),
        cleaningFee:
          form.cleaningFee === "" ? 0 : Number(form.cleaningFee),
        extraGuestFee:
          form.extraGuestFee === "" ? 0 : Number(form.extraGuestFee),
        baseGuestsIncluded: Number(form.baseGuestsIncluded) || 2,
      },
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateAdminListing(id, payload);
      } else {
        await createAdminListing(payload);
      }
      navigate("/admin/properties", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${isEdit ? "update" : "create"} property.`
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-neutral-500">
        Loading property editor...
      </div>
    );
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#181818] text-sm focus:outline-none focus:border-[#FF385C]";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/properties"
            className="p-2 rounded-full hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold">
              {isEdit ? "Edit Property" : "Add New Property"}
            </h2>
            <p className="text-xs text-neutral-500">
              {isEdit
                ? "Update your listing details, photos, room info, and pricing"
                : "List a new hotel, room, or vacation stay on Airbnb"}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* A. Basic Property Information */}
        <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4">
          <h3 className="text-base font-bold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            A. Basic Property Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Property / Hotel Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sunset Ridge Boutique Villa"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Property Type</label>
              <select
                value={form.propertyType}
                onChange={(e) => setField("propertyType", e.target.value)}
                className={inputClass}
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Street Address</label>
              <input
                type="text"
                placeholder="House / Building / Street"
                value={form.street}
                onChange={(e) => setField("street", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>City *</label>
              <input
                type="text"
                placeholder="e.g. North Goa"
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>State / Province</label>
              <input
                type="text"
                placeholder="e.g. Goa"
                value={form.state}
                onChange={(e) => setField("state", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Country *</label>
              <input
                type="text"
                placeholder="e.g. India"
                value={form.country}
                onChange={(e) => setField("country", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Postal Code</label>
              <input
                type="text"
                placeholder="e.g. 403516"
                value={form.postalCode}
                onChange={(e) => setField("postalCode", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Display Location</label>
              <input
                type="text"
                placeholder="Auto-built from City, State if blank"
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Location Highlight</label>
              <input
                type="text"
                placeholder="e.g. 150 meters to beach"
                value={form.distance}
                onChange={(e) => setField("distance", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Latitude (optional)</label>
              <input
                type="number"
                step="any"
                placeholder="e.g. 15.5494"
                value={form.lat}
                onChange={(e) => setField("lat", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Longitude (optional)</label>
              <input
                type="number"
                step="any"
                placeholder="e.g. 73.7535"
                value={form.lng}
                onChange={(e) => setField("lng", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Short Description</label>
              <input
                type="text"
                placeholder="A brief one-line highlight for guests"
                value={form.shortDescription}
                onChange={(e) => setField("shortDescription", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Detailed Property Description</label>
              <textarea
                rows={4}
                placeholder="Describe your property, surroundings, check-in experience, and special features..."
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* B. Room Information */}
        <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4">
          <h3 className="text-base font-bold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            B. Room &amp; Capacity Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Room Name / Type</label>
              <input
                type="text"
                placeholder="e.g. Deluxe Ocean Suite"
                value={form.roomName}
                onChange={(e) => setField("roomName", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Room Size (sq. ft)</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 650"
                value={form.roomSizeSqFt}
                onChange={(e) => setField("roomSizeSqFt", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Available Units / Rooms</label>
              <input
                type="number"
                min={1}
                required
                value={form.availableRooms}
                onChange={(e) => setField("availableRooms", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Rooms in Property</label>
              <input
                type="number"
                min={1}
                required
                value={form.roomCount}
                onChange={(e) => setField("roomCount", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Bedrooms</label>
              <input
                type="number"
                min={0}
                required
                value={form.bedrooms}
                onChange={(e) => setField("bedrooms", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Bathrooms</label>
              <input
                type="number"
                min={0}
                required
                value={form.bathrooms}
                onChange={(e) => setField("bathrooms", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Number of Beds</label>
              <input
                type="number"
                min={1}
                required
                value={form.beds}
                onChange={(e) => setField("beds", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Bed Type</label>
              <select
                value={form.bedType}
                onChange={(e) => setField("bedType", e.target.value)}
                className={inputClass}
              >
                {BED_TYPES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Max Guests *</label>
              <input
                type="number"
                min={1}
                required
                value={form.maxGuests}
                onChange={(e) => setField("maxGuests", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-3">
              <label className={labelClass}>Room Description</label>
              <textarea
                rows={2}
                placeholder="Describe bedding layout, en-suite bathroom, or balcony details..."
                value={form.roomDescription}
                onChange={(e) => setField("roomDescription", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* C. Property Images */}
        <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4">
          <h3 className="text-base font-bold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            C. Property Images *
          </h3>
          <PropertyImageUploader
            images={form.imageAssets}
            onChange={(assets) => setField("imageAssets", assets)}
          />
        </section>

        {/* D. Amenities & Facilities */}
        <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-4">
          <h3 className="text-base font-bold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            D. Amenities &amp; Facilities
          </h3>
          <AmenitiesSelector
            selected={form.amenities}
            onChange={(next) => setField("amenities", next)}
          />
        </section>

        {/* E. Pricing & Summary */}
        <section className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] space-y-5">
          <h3 className="text-base font-bold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            E. Pricing &amp; Publishing
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Base Price / Night (INR) *</label>
              <input
                type="number"
                min={1}
                required
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Weekend Price / Night</label>
              <input
                type="number"
                min={0}
                placeholder="Optional (Fri/Sat)"
                value={form.weekendPrice}
                onChange={(e) => setField("weekendPrice", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Seasonal Price / Night</label>
              <input
                type="number"
                min={0}
                placeholder="Optional override"
                value={form.seasonalPrice}
                onChange={(e) => setField("seasonalPrice", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Cleaning Fee (INR)</label>
              <input
                type="number"
                min={0}
                value={form.cleaningFee}
                onChange={(e) => setField("cleaningFee", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Extra Guest Fee / Night</label>
              <input
                type="number"
                min={0}
                value={form.extraGuestFee}
                onChange={(e) => setField("extraGuestFee", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Guests Included in Base Price</label>
              <input
                type="number"
                min={1}
                value={form.baseGuestsIncluded}
                onChange={(e) => setField("baseGuestsIncluded", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Price Summary Preview */}
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-neutral-800 space-y-2 text-xs">
            <p className="font-bold text-neutral-900 dark:text-white">
              Sample Guest Checkout Summary (2 weekday nights, {form.baseGuestsIncluded} guests)
            </p>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
              <span>{formatPrice(sampleNightly)} × 2 nights</span>
              <span>{formatPrice(sampleBase)}</span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
              <span>Cleaning fee</span>
              <span>{formatPrice(sampleCleaning)}</span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
              <span>Platform service fee (12%)</span>
              <span>{formatPrice(sampleServiceFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <span>Estimated Guest Total</span>
              <span>{formatPrice(sampleTotal)}</span>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setField("isActive", e.target.checked)}
              className="w-4 h-4 accent-[#FF385C] rounded"
            />
            <span>Publish immediately (visible on customer website)</span>
          </label>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/admin/properties"
            className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary text-sm disabled:opacity-50 cursor-pointer"
          >
            {saving
              ? isEdit
                ? "Saving changes..."
                : "Publishing property..."
              : isEdit
                ? "Save Property Changes"
                : "Publish Property"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminPropertyForm;
