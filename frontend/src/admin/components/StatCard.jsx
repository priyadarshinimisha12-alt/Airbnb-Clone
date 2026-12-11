const StatCard = ({ title, value, subtitle, icon: Icon, loading = false }) => {
  return (
    <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1e1e1e] shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {title}
          </p>
          {loading ? (
            <div className="h-8 w-20 mt-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5 truncate">
              {value}
            </p>
          )}
        </div>

        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
        {loading ? (
          <div className="h-3.5 w-28 rounded bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
        ) : (
          <span className="text-xs text-neutral-500 dark:text-neutral-400 block truncate">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
