// src/components/ImageGallery.jsx
import { useState } from "react";

const EXTRA_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80",
];

const ImageGallery = ({ mainImage, images = [], title }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const uploaded = [mainImage, ...images].filter(
    (url, index, arr) => Boolean(url) && arr.indexOf(url) === index
  );
  const photos =
    uploaded.length >= 5
      ? uploaded
      : [...uploaded, ...EXTRA_IMAGES.slice(0, Math.max(0, 5 - uploaded.length))];

  const handleNext = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <>
      {/* 5-Photo Bento Grid */}
      <div className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[320px] sm:h-[440px] rounded-2xl overflow-hidden my-6">
        {/* Main Large Photo (Left Half) */}
        <div
          onClick={() => setSelectedIndex(0)}
          className="md:col-span-2 md:row-span-2 overflow-hidden bg-neutral-200 dark:bg-neutral-800 cursor-pointer"
        >
          <img
            src={photos[0]}
            alt={title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* 4 Sub Photos (Right Half) */}
        {photos.slice(1, 5).map((imgUrl, idx) => (
          <div
            key={idx}
            onClick={() => setSelectedIndex(idx + 1)}
            className="hidden md:block overflow-hidden bg-neutral-200 dark:bg-neutral-800 cursor-pointer"
          >
            <img
              src={imgUrl}
              alt={`${title} view ${idx + 2}`}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
        ))}

        {/* "Show all photos" Floating Pill Button */}
        <button
          onClick={() => setSelectedIndex(0)}
          className="absolute bottom-4 right-4 bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-white border border-neutral-300 dark:border-neutral-700 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-md hover:scale-[1.02] transition flex items-center gap-2 backdrop-blur-sm"
        >
          <span>⊞</span>
          <span>Show all photos</span>
        </button>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {selectedIndex !== null && (
        <div
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          {/* Close Button */}
          <button
            onClick={() => setSelectedIndex(null)}
            className="absolute top-6 right-6 text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm font-semibold transition"
          >
            ✕ Close
          </button>

          {/* Counter */}
          <div className="absolute top-6 left-6 text-white/80 text-sm font-medium">
            {selectedIndex + 1} / {photos.length}
          </div>

          {/* Previous Button */}
          <button
            onClick={handlePrev}
            className="absolute left-4 sm:left-8 text-white bg-white/10 hover:bg-white/20 w-10 h-10 rounded-full flex items-center justify-center text-lg transition"
          >
            ‹
          </button>

          {/* Active Photo */}
          <img
            src={photos[selectedIndex]}
            alt={`${title} fullscreen`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[85vw] object-contain rounded-xl shadow-2xl"
          />

          {/* Next Button */}
          <button
            onClick={handleNext}
            className="absolute right-4 sm:right-8 text-white bg-white/10 hover:bg-white/20 w-10 h-10 rounded-full flex items-center justify-center text-lg transition"
          >
            ›
          </button>
        </div>
      )}
    </>
  );
};

export default ImageGallery;