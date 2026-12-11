import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const AdminLogin = ({ initialMode = "login" }) => {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, isAuthenticated, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated && user?.role === "host") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const fromPath = location.state?.from?.pathname;
  const targetRedirect =
    fromPath &&
    fromPath.startsWith("/admin") &&
    fromPath !== "/admin/login" &&
    fromPath !== "/admin/register"
      ? fromPath
      : "/admin/dashboard";

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter the property owner's full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password, { requiredRole: "host" });
        navigate(targetRedirect, { replace: true });
      } else {
        await register(name.trim(), email, password, "admin");
        setSuccess("Property Owner account created! Redirecting...");
        navigate("/admin/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 flex flex-col justify-center px-4 py-10 transition-colors duration-200">
      <div className="w-full max-w-md mx-auto space-y-6">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#FF385C] justify-center"
          >
            <svg
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 fill-current"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.392 3.405-6.701 3.636l-.261.015-.231.005c-3.447 0-6.358-2.416-6.358-6.478 0-.895.242-1.884.888-3.48l.218-.52c1.002-2.322 5.138-10.989 7.099-14.835l.533-1.025C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.937 2.002 4.478 4.358 4.478 1.664 0 3.591-1.052 5.45-2.927l.991-1.035.701.732c1.89 1.947 3.829 3.016 5.487 3.21l.214.016.238.005c2.356 0 4.357-1.541 4.357-4.478 0-.627-.145-1.237-.595-2.323l-.355-.847c-.969-2.258-5.105-10.916-7.031-14.692l-.523-1.008C18.053 3.539 17.239 3 16 3zm0 10c2.761 0 5 2.239 5 5s-2.239 5-5 5-5-2.239-5-5 2.239-5 5-5zm0 2c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
            </svg>
            <span className="font-bold text-xl tracking-tight">airbnb</span>
          </Link>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-lg space-y-5">
          {isAuthenticated && user?.role !== "host" && (
            <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 space-y-2">
              <p className="font-semibold">
                Currently signed in as User ({user?.email})
              </p>
              <p>
                Customer accounts cannot open the Property Owner Dashboard. Sign
                out or sign in with an Admin (Property Owner) account.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Link to="/" className="font-semibold underline">
                  Go to customer site
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="font-semibold text-[#FF385C] underline cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          {/* Login / Signup Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-neutral-100 dark:bg-[#121212]">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                mode === "login"
                  ? "bg-white dark:bg-[#1e1e1e] text-neutral-900 dark:text-white shadow-xs"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                mode === "signup"
                  ? "bg-white dark:bg-[#1e1e1e] text-neutral-900 dark:text-white shadow-xs"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              }`}
            >
              Sign up
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              {mode === "login"
                ? "Property Owner Sign In"
                : "Register as Property Owner"}
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              {mode === "login"
                ? "Manage your properties, images, pricing, availability, and bookings."
                : "Create an Admin account to list your hotel or vacation home."}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                  Property Owner&apos;s Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#FF385C]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="owner@property.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#FF385C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#FF385C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#FF385C]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating Admin Account..."
                : mode === "login"
                  ? "Log in to Admin Portal"
                  : "Create Admin Account"}
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to account type selection</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
