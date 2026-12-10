// src/components/PropertyCard.jsx
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import { useWishlist } from "../context/WishlistContext";

const PropertyCard = ({ property }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const liked = isWishlisted(property.id);

  return (
    <Link to={`/property/${property.id}`} className="group block">
      {/* Image Container */}
      <div className="card-image-wrapper">
        <img
          src={property.image}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Guest Favourite Badge */}
        {(property.isGuestFavourite || property.isGuestFaviourite) && (
          <span className="absolute top-3 left-3 bg-white/95 dark:bg-neutral-900/90 text-neutral-900 dark:text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm backdrop-blur-sm">
            Guest favourite
          </span>
        )}

        {/* Heart / Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(property);
          }}
          className="absolute top-3 right-3 p-1.5 rounded-full transition-transform active:scale-90 hover:scale-110"
          aria-label="Add to wishlist"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="white"
            className={`w-6 h-6 drop-shadow ${
              liked ? "fill-[#FF385C] stroke-[#FF385C]" : "fill-black/50"
            }`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
        </button>
      </div>

      {/* Card Info */}
      <div className="mt-3 flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-[15px] text-neutral-900 dark:text-neutral-100 truncate">
            {property.location}
          </h3>
          <div className="flex items-center gap-1 text-sm shrink-0">
            <span>★</span>
            <span className="font-medium">{property.rating.toFixed(2)}</span>
          </div>
        </div>

        <p className="text-neutral-500 dark:text-neutral-400 text-sm truncate">
          {property.title}
        </p>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">
          {property.dates}
        </p>

        <div className="mt-1 flex items-baseline gap-1">
          <span className="font-semibold text-[15px] text-neutral-900 dark:text-white">
            {formatPrice(property.price)}
          </span>
          <span className="text-neutral-500 dark:text-neutral-400 text-sm">
            night
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;