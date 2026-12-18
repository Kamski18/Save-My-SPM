// The masthead eyebrow. `light` marks a label sitting on the page plate, which
// is navy in dark mode and the paper surface in light mode, so the label has to
// flip with the theme rather than stay white. It is written in the neat
// handwriting voice so each section reads like a heading in a notebook margin.
export default function SectionLabel({ children, light = false, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 font-print text-[14.5px] leading-none ${
        light ? 'text-graphite-muted dark:text-white/60' : 'text-graphite-muted dark:text-paper/55'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="h-[2px] w-6 shrink-0 rounded-full bg-school dark:bg-school-light"
      />
      {children}
    </div>
  )
}
