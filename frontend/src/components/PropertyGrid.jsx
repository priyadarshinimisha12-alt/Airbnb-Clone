// src/components/PropertyGrid.jsx
import PropertyCard from "./PropertyCard";

const PropertyGrid = ({ listings }) => {
  if (!listings.length) {
    return (
      <div className="py-16 text-center">
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">No exact matches</h3>
        <p className="text-neutral-500 dark:text-neutral-400 mt-1">
          Try selecting a different category filter above.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
      {listings.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
};

export default PropertyGrid;