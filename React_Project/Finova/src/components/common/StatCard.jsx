export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'teal',
  trend,
  featured = false,
}) {
  const accentMap = {
    teal: {
      iconBox: 'bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-teal-600/20',
      softBox: 'bg-teal-50 text-teal-700 ring-teal-200/70',
      topBar: 'from-teal-500 to-emerald-400',
      trendPill: 'bg-teal-50 text-teal-700 border-teal-200/70',
    },
    navy: {
      iconBox: 'bg-gradient-to-br from-navy-800 to-navy-950 text-teal-300 shadow-navy-900/20',
      softBox: 'bg-slate-100 text-navy-900 ring-slate-200/80',
      topBar: 'from-navy-900 to-navy-700',
      trendPill: 'bg-slate-100 text-navy-900 border-slate-200',
    },
    emerald: {
      iconBox: 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-emerald-600/20',
      softBox: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
      topBar: 'from-emerald-500 to-teal-500',
      trendPill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    },
    amber: {
      iconBox: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20',
      softBox: 'bg-amber-50 text-amber-700 ring-amber-200/70',
      topBar: 'from-amber-500 to-orange-400',
      trendPill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    },
    sky: {
      iconBox: 'bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-sky-500/20',
      softBox: 'bg-sky-50 text-sky-700 ring-sky-200/70',
      topBar: 'from-sky-500 to-blue-600',
      trendPill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    },
    rose: {
      iconBox: 'bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-rose-500/20',
      softBox: 'bg-rose-50 text-rose-700 ring-rose-200/70',
      topBar: 'from-rose-500 to-pink-500',
      trendPill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    },
  };

  const theme = accentMap[accent] || accentMap.teal;

  return (
    <div className="finova-card finova-card-hover rounded-2xl overflow-hidden relative">
      {featured && (
        <div className={`h-1 w-full bg-gradient-to-r ${theme.topBar}`} />
      )}
      <div className={featured ? 'p-5 sm:p-6' : 'p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
              {title}
            </p>
            <p
              className={`mt-2 font-display font-extrabold text-navy-900 tabular-nums tracking-tight truncate ${
                featured ? 'text-2xl sm:text-[26px]' : 'text-2xl'
              }`}
            >
              {value}
            </p>
            {(subtitle || trend) && (
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                {trend && (
                  <span
                    className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border ${theme.trendPill}`}
                  >
                    {trend}
                  </span>
                )}
                {subtitle && (
                  <span className="text-xs text-slate-500 truncate">{subtitle}</span>
                )}
              </div>
            )}
          </div>
          {Icon && (
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                featured
                  ? `${theme.iconBox} shadow-md`
                  : `ring-1 ${theme.softBox}`
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
