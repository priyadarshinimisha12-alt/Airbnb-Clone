const CATEGORIES = [
  { label: "All" },
  { label: "Amazing Pools"},
  { label: "Cabins"},
  { label: "Beachfront" },
  { label: "Mountains" },
  { label: "Historical" },
  { label: "Trending" },
];

const FilterPanel = ({ selectedCategory, onSelectCategory }) => {
  return (
    <div className="flex items-center gap-8 overflow-x-auto no-scrollbar py-4 border-b border-neutral-200 dark:border-neutral-800 mb-6">
      {CATEGORIES.map((cat) => {
        const isActive = selectedCategory === cat.label;
        return (
          <button
            key={cat.label}
            type="button"
            onClick={() => onSelectCategory(cat.label)}
            className={`flex flex-col items-center gap-2 pb-2.5 shrink-0 border-b-2 transition-all duration-200 cursor-pointer ${
              isActive
                ? "border-neutral-900 dark:border-white text-neutral-900 dark:text-white opacity-100"
                : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 opacity-75 hover:opacity-100"
            }`}
          >
            <span className="text-2xl">{cat.icon}</span>
            <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
              {cat.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default FilterPanel;
