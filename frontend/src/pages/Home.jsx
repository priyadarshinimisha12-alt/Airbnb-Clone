import { useEffect, useState } from "react";
import FilterPanel from "../components/FilterPanel";
import PropertyGrid from "../components/PropertyGrid";
import Loader from "../components/Loader";
import { fetchListings } from "../services/listingService";

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadListings = async () => {
      try {
        const data = await fetchListings({ category: selectedCategory });
        if (active) {
          setListings(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load stays from server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadListings();

    return () => {
      active = false;
    };
  }, [selectedCategory, retryKey]);

  const handleSelectCategory = (cat) => {
    setLoading(true);
    setError("");
    setSelectedCategory(cat);
  };

  return (
    <div>
      <FilterPanel
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />
      {loading ? (
        <Loader />
      ) : error ? (
        <div className="py-16 text-center">
          <p className="text-red-500 font-medium mb-3">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError("");
              setRetryKey((k) => k + 1);
            }}
            className="btn-primary"
          >
            Try again
          </button>
        </div>
      ) : (
        <PropertyGrid listings={listings} />
      )}
    </div>
  );
};

export default Home;
