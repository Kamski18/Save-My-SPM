// One bar for every "how far have I got" on the site: notes, papers and the
// dashboard. `label` names it for screen readers, and is
// left out where the words beside the bar already say it; `children` is the line of
// text above it, with the percentage on the right.
export default function ProgressBar({ percent = 0, label, children, size = 'md', className = '' }) {
  const value = Math.min(100, Math.max(0, Math.round(percent)))
  return (
    <span className={`block ${className}`}>
      {children != null && (
        <span className="mb-1 flex items-baseline justify-between gap-3 font-print text-[15px] leading-5 text-graphite-muted dark:text-paper/55">
          <span className="min-w-0 truncate">{children}</span>
          <span className="shrink-0 tabular-nums">{value}%</span>
        </span>
      )}
      <span
        {...(label
          ? { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': value }
          : { 'aria-hidden': true })}
        className={`block overflow-hidden rounded-full border border-graphite/25 bg-graphite/5 dark:border-paper/20 dark:bg-white/5 ${
          size === 'sm' ? 'h-2' : 'h-3'
        }`}
      >
        <span
          className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${
            value === 100 ? 'bg-doodle-green' : 'bg-doodle-blue'
          }`}
          style={{ width: `${value}%` }}
        />
      </span>
    </span>
  )
}

// Starting always shows, and only finishing reads as 100%.
export function percentOf(done, total) {
  if (!(total > 0) || !(done > 0)) return 0
  if (done >= total) return 100
  return Math.min(99, Math.max(1, Math.round((done / total) * 100)))
}
