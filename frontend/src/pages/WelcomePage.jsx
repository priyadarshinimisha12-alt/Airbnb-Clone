import { Link } from "react-router-dom";
import { Compass, Building2, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import ThemeToggleButton from "../components/ThemeToggleButton";

const WelcomePage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 flex flex-col transition-colors duration-200">
      {/* Top Airbnb-style Brand Header */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="container-airbnb h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#FF385C]">
            <svg
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 fill-current"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.392 3.405-6.701 3.636l-.261.015-.231.005c-3.447 0-6.358-2.416-6.358-6.478 0-.895.242-1.884.888-3.48l.218-.52c1.002-2.322 5.138-10.989 7.099-14.835l.533-1.025C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.937 2.002 4.478 4.358 4.478 1.664 0 3.591-1.052 5.45-2.927l.991-1.035.701.732c1.89 1.947 3.829 3.016 5.487 3.21l.214.016.238.005c2.356 0 4.357-1.541 4.357-4.478 0-.627-.145-1.237-.595-2.323l-.355-.847c-.969-2.258-5.105-10.916-7.031-14.692l-.523-1.008C18.053 3.539 17.239 3 16 3zm0 10c2.761 0 5 2.239 5 5s-2.239 5-5 5-5-2.239-5-5 2.239-5 5-5zm0 2c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
            </svg>
            <span className="font-bold text-xl tracking-tight">airbnb</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 text-sm">
            <ThemeToggleButton />
            <Link
              to="/user/login"
              className="px-4 py-2 rounded-full font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            >
              User Login
            </Link>
            <Link
              to="/admin/login"
              className="px-4 py-2 rounded-full font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero + Account Choice */}
      <main className="flex-1 container-airbnb py-10 sm:py-16 flex flex-col justify-center">
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FF385C]/10 text-[#FF385C] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Curated Stays &amp; Property Hosting
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Welcome to Airbnb Clone
          </h1>
          <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto">
            Choose how you would like to continue—explore and book unique
            stays as a guest, or list and manage your properties as an owner.
          </p>
        </div>

        {/* Two Prominent Account Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto w-full">
          {/* USER CARD */}
          <div className="group rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
            <div className="h-52 overflow-hidden bg-neutral-100 dark:bg-neutral-800 relative">
              <img
                src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80"
                alt="Luxury pool villa for guests"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 dark:bg-neutral-900/90 text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                User
              </span>
            </div>

            <div className="p-7 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  Find Your Perfect Stay
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Discover beautiful properties, explore destinations and book
                  your next stay.
                </p>
              </div>

              <Link
                to="/user/login"
                className="btn-primary w-full inline-flex items-center justify-center gap-2 text-sm"
              >
                <span>Continue as User</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* ADMIN CARD */}
          <div className="group rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
            <div className="h-52 overflow-hidden bg-neutral-100 dark:bg-neutral-800 relative">
              <img
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80"
                alt="Boutique hotel property management"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-neutral-900/90 text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                Admin · Property Owner
              </span>
            </div>

            <div className="p-7 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-neutral-900 dark:bg-neutral-800 text-white flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  List and Manage Your Property
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Add your hotel, upload property images, manage room details,
                  pricing and bookings.
                </p>
              </div>

              <Link
                to="/admin/login"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 dark:bg-neutral-800 hover:bg-neutral-800 dark:hover:bg-neutral-700 text-white font-semibold text-sm transition active:scale-[0.98] shadow-sm"
              >
                <span>Continue as Admin</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="w-4 h-4 text-[#FF385C]" />
          <span>Protected by role-based JWT authentication</span>
        </div>
      </main>
    </div>
  );
};

export default WelcomePage;
