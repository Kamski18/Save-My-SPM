export default function SectionLabel({ children, light = false, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        light ? 'text-white/55' : 'text-graphite-muted dark:text-paper/50'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-px w-6 shrink-0 ${
          light ? 'bg-school-light' : 'bg-school dark:bg-school-light'
        }`}
      />
      {children}
    </div>
  )
}
