// The masthead eyebrow. `light` marks a label sitting on the page plate, which
// is navy in dark mode and the warm paper surface in light mode, so the label
// has to flip with the theme rather than stay white.
export default function SectionLabel({ children, light = false, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        light ? 'text-graphite-muted dark:text-white/55' : 'text-graphite-muted dark:text-paper/50'
      } ${className}`}
    >
      <span aria-hidden="true" className="h-px w-6 shrink-0 bg-school dark:bg-school-light" />
      {children}
    </div>
  )
}
