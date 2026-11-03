// A data-first figure in a page masthead. No chip, pill or card: the number
// carries the hierarchy and the label stays small. `tone="dark"` means the
// figure sits on the page masthead, which is navy in dark mode and light in
// light mode, so every colour below keeps a light-mode pair.
export default function StatChip({
  icon: Icon,
  value,
  label,
  tone = 'light',
  className = '',
}) {
  const dark = tone === 'dark'

  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      {Icon && (
        <Icon className="h-3.5 w-3.5 shrink-0 self-center text-school dark:text-school-light" aria-hidden="true" />
      )}
      <span
        className={`font-serif text-lg leading-none tabular-nums ${
          dark ? 'text-graphite dark:text-white' : 'text-graphite dark:text-paper'
        }`}
      >
        {value}
      </span>
      <span
        className={`text-[9px] font-semibold uppercase tracking-[0.14em] ${
          dark ? 'text-graphite-muted dark:text-white/45' : 'text-graphite-muted dark:text-paper/50'
        }`}
      >
        {label}
      </span>
    </span>
  )
}
