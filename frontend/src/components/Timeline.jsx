export default function Timeline({ items = [] }) {
  return (
    <ol data-testid="timeline" className="relative border-l-2 border-primary-200 dark:border-primary-900/60 ml-4 space-y-6 py-2">
      {items.map((it, i) => (
        <li key={`${it.year}-${(it.event || '').slice(0, 24)}-${i}`} className="ml-6">
          <span className="absolute -left-[9px] mt-2 w-4 h-4 rounded-full bg-accent ring-4 ring-white dark:ring-bgapp-dark"></span>
          <div className="rounded-xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-4">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              {it.year}
            </div>
            <div className="mt-1 text-sm md:text-base text-ink-800 dark:text-ink-100 leading-relaxed">
              {it.event}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
