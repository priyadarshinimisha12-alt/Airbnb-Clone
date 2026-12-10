// src/pages/Wishlist.jsx
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import PropertyGrid from "../components/PropertyGrid";

const Wishlist = () => {
  const { wishlist } = useWishlist();

  return (
    <div className="py-4">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">Wishlists</h1>

      {wishlist.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800 rounded-2xl">
          <h2 className="text-lg font-semibold">Create your first wishlist</h2>
          <p className="text-neutral-500 text-sm mt-1 mb-6">
            As you search, click the heart icon to save your favourite places to stay.
          </p>
          <Link to="/" className="btn-primary inline-block">
            Start exploring
          </Link>
        </div>
      ) : (
        <PropertyGrid listings={wishlist} />
      )}
    </div>
  );
};

export default Wishlist;