// src/components/Footer.jsx
const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#181818] py-6 text-xs text-neutral-600 dark:text-neutral-400">
      <div className="container-airbnb flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span>© {CURRENT_YEAR} Airbnb Clone</span>
          <span>·</span>
          <a href="#privacy" className="hover:underline">Privacy</a>
          <span>·</span>
          <a href="#terms" className="hover:underline">Terms</a>
          <span>·</span>
          <a href="#sitemap" className="hover:underline">Sitemap</a>
        </div>
        <div className="flex items-center gap-4 font-semibold text-neutral-800 dark:text-neutral-200">
          <span>🌐 English (IN)</span>
          <span>₹ INR</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;