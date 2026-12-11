import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { formatShortDate } from "../utils/dateUtils";

const Profile = () => {
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();

  if (!user) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-xl font-bold mb-2">You are not logged in</h2>
        <Link to="/user/login" className="btn-primary inline-block mt-2">
          Log in to view profile
        </Link>
      </div>
    );
  }

  const joinedLabel = user.createdAt
    ? formatShortDate(user.createdAt)
    : user.joined || "2026";

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#FF385C] text-white flex items-center justify-center text-3xl font-bold uppercase shadow">
            {user.name?.[0] || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">{user.name}</h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm">{user.email}</p>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
              Member since {joinedLabel} · {wishlist.length} saved stays
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            logout({ redirectTo: "/" });
          }}
          className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-sm font-semibold transition cursor-pointer"
        >
          Log out
        </button>
      </div>
    </div>
  );
};

export default Profile;
