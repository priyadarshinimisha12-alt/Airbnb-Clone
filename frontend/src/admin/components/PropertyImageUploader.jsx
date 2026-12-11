import { useRef, useState } from "react";
import { Upload, Trash2, Star, ArrowLeft, ArrowRight, ImagePlus } from "lucide-react";
import {
  deleteAdminUploadedImage,
  uploadAdminImages,
} from "../../services/adminService";

const PropertyImageUploader = ({ images = [], onChange }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setError("");
    for (const file of files) {
      if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
        setError("Only JPG, PNG, and WEBP images are supported.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be 5 MB or smaller.");
        return;
      }
    }

    setUploading(true);
    try {
      const res = await uploadAdminImages(files);
      const uploadedAssets = Array.isArray(res?.images) ? res.images : [];
      onChange([...images, ...uploadedAssets]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload images.");
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = (idx) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const handleMove = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  const handleRemove = async (idx) => {
    const target = images[idx];
    const next = images.filter((_, i) => i !== idx);
    onChange(next);

    if (target?.publicId && target?.source && target.source !== "url") {
      deleteAdminUploadedImage({
        publicId: target.publicId,
        source: target.source,
      }).catch(() => {});
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Upload high-resolution JPG, PNG, or WEBP photos (max 5 MB each). The
            first image is used as the primary listing cover.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFilesSelected}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold hover:opacity-90 transition disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? "Uploading..." : "Upload Images"}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-red-200 bg-red-50 text-xs text-red-600">
          {error}
        </div>
      )}

      {images.length === 0 ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-10 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl flex flex-col items-center justify-center gap-2 text-neutral-500 hover:border-[#FF385C] hover:text-[#FF385C] transition cursor-pointer"
        >
          <ImagePlus className="w-8 h-8" />
          <span className="text-sm font-semibold">Click to upload property photos</span>
          <span className="text-xs">Upload multiple images to build your gallery</span>
        </button>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className={`rounded-2xl border overflow-hidden bg-white dark:bg-[#181818] ${
                idx === 0
                  ? "border-[#FF385C] ring-2 ring-[#FF385C]/20"
                  : "border-neutral-200 dark:border-neutral-800"
              }`}
            >
              <div className="relative aspect-4/3 bg-neutral-100 dark:bg-neutral-800">
                <img
                  src={img.url}
                  alt={`Property preview ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF385C] text-white text-[11px] font-semibold shadow-xs">
                    <Star className="w-3 h-3 fill-white" />
                    Cover Photo
                  </span>
                )}
              </div>

              <div className="p-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    title="Move left"
                    className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === images.length - 1}
                    title="Move right"
                    className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className="px-2 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      Set Cover
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    title="Remove image"
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyImageUploader;
