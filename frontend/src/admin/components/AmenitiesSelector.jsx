import { useState } from "react";
import { Plus, Check } from "lucide-react";

const PRESET_AMENITIES = [
  "Wi-Fi",
  "Swimming pool",
  "Air conditioning",
  "Free Parking",
  "Kitchen",
  "Washing machine",
  "TV",
  "Balcony",
  "Private bathroom",
  "Breakfast",
  "Gym",
  "Pet-friendly",
  "Dedicated workspace",
];

const AmenitiesSelector = ({ selected = [], onChange }) => {
  const [customAmenity, setCustomAmenity] = useState("");

  const toggleAmenity = (item) => {
    const exists = selected.includes(item);
    onChange(
      exists ? selected.filter((a) => a !== item) : [...selected, item]
    );
  };

  const handleAddCustom = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    if (!selected.includes(trimmed)) {
      onChange([...selected, trimmed]);
    }
    setCustomAmenity("");
  };

  const allOptions = Array.from(new Set([...PRESET_AMENITIES, ...selected]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5">
        {allOptions.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggleAmenity(item)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                active
                  ? "border-[#FF385C] bg-[#FF385C]/10 text-[#FF385C]"
                  : "border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#181818] text-neutral-700 dark:text-neutral-300 hover:border-neutral-400"
              }`}
            >
              {active && <Check className="w-3.5 h-3.5" />}
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <input
          type="text"
          placeholder="Add custom amenity (e.g. Fireplace)"
          value={customAmenity}
          onChange={(e) => setCustomAmenity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#181818] text-xs focus:outline-none focus:border-[#FF385C]"
        />
        <button
          type="button"
          onClick={handleAddCustom}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
    </div>
  );
};

export default AmenitiesSelector;
