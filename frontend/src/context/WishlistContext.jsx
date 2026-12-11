import { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import { syncServerWishlist, toggleServerWishlist } from "../services/authService";
import { normalizeListing } from "../services/listingService";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, setUser, isAuthenticated } = useAuth();
  const syncInFlightRef = useRef(false);

  const [guestWishlist, setGuestWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("airbnb_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("airbnb_wishlist", JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  // Merge any guest-saved wishlist items into the authenticated user's server wishlist on login/signup.
  useEffect(() => {
    if (!isAuthenticated || guestWishlist.length === 0 || syncInFlightRef.current) {
      return;
    }

    const idsToSync = guestWishlist
      .map((item) => item?.id || item?._id)
      .filter(Boolean);

    if (idsToSync.length === 0) {
      setGuestWishlist([]);
      return;
    }

    syncInFlightRef.current = true;
    syncServerWishlist(idsToSync)
      .then((mergedWishlist) => {
        setUser((prev) =>
          prev ? { ...prev, wishlist: mergedWishlist } : prev
        );
        setGuestWishlist([]);
        localStorage.removeItem("airbnb_wishlist");
      })
      .catch((err) => {
        console.error("Failed to sync guest wishlist after login:", err);
      })
      .finally(() => {
        syncInFlightRef.current = false;
      });
  }, [isAuthenticated, guestWishlist, setUser]);

  const wishlist = isAuthenticated
    ? (user?.wishlist || [])
        .filter((item) => item && typeof item === "object")
        .map(normalizeListing)
    : guestWishlist;

  const toggleWishlist = async (property) => {
    const targetId = property.id || property._id;
    if (!targetId) return;

    if (isAuthenticated) {
      try {
        const updatedServerWishlist = await toggleServerWishlist(targetId);
        setUser((prev) =>
          prev ? { ...prev, wishlist: updatedServerWishlist } : prev
        );
      } catch (err) {
        console.error("Failed to update server wishlist:", err);
      }
      return;
    }

    setGuestWishlist((prev) => {
      const exists = prev.some((item) => (item.id || item._id) === targetId);
      return exists
        ? prev.filter((item) => (item.id || item._id) !== targetId)
        : [...prev, normalizeListing(property)];
    });
  };

  const isWishlisted = (id) =>
    wishlist.some((item) => (item.id || item._id) === id);

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
