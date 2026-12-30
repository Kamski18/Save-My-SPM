// How far along something is, as a ring with whatever belongs in the middle.
// The same green as the bars once it is complete.
export default function ProgressRing({ percent = 0, label, size = 48, stroke = 5, children, className = '', morph }) {
  const value = Math.min(100, Math.max(0, Math.round(percent)))
  const radius = (size - stroke) / 2
  const length = 2 * Math.PI * radius
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size }}
      data-morph={morph}
      {...(label
        ? { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': value }
        : { 'aria-hidden': true })}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="ring-track" />
        {value > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - value / 100)}
            className={`transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none ${
              value === 100 ? 'ring-done' : 'ring-value'
            }`}
          />
        )}
      </svg>
      <span className="relative font-hand font-bold leading-none tabular-nums">{children}</span>
    </span>
  )
}
