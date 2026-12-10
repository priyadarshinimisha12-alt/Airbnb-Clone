import { useState, useEffect } from "react";
import { fetchListings } from "../services/listingService";

export const useListings = (category = "All") => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchListings({ category })
      .then((data) => {
        if (active) setListings(data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Failed to load listings");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category]);

  return { listings, loading, error };
};
