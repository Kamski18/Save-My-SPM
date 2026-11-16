import { useRef, useState } from 'react'
import { marksAtAngle } from '../../lib/dial.js'

// The target is a clock face: sweep from 12 o'clock clockwise and the fraction
// of the circle is the fraction of the paper you are aiming for (six o'clock =
// half the marks). A dial reads faster than a number box at a glance, and it is
// a real slider for the keyboard and screen readers.
const CENTRE = 80
const RADIUS = 62
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const TICKS = Array.from({ length: 12 }, (_, index) => index * 30)

export default function MarkDial({ value = 0, max = 1, label, onChange, onCommit }) {
  const svgRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const shown = Math.max(0, Math.min(Number(value) || 0, max))
  const fraction = max > 0 ? shown / max : 0

  function pick(event) {
    const rect = svgRef.current.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    const next = marksAtAngle(angle, max)
    onChange?.(next)
    return next
  }

  function step(by) {
    const next = Math.max(0, Math.min(shown + by, max))
    onChange?.(next)
    onCommit?.(next)
  }

  function onKeyDown(event) {
    const jump = event.shiftKey ? 5 : 1
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      step(jump)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      step(-jump)
    } else if (event.key === 'Home') {
      event.preventDefault()
      step(-max)
    } else if (event.key === 'End') {
      event.preventDefault()
      step(max)
    }
  }

  return (
    <div className="relative mx-auto h-36 w-36 shrink-0 select-none sm:mx-0 sm:h-40 sm:w-40">
      <svg
        ref={svgRef}
        viewBox="0 0 160 160"
        className="group h-full w-full touch-none outline-none"
        role="slider"
        tabIndex={0}
        aria-label={label || 'Target'}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={`${shown} of ${max}`}
        data-testid="target-marks"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
          pick(event)
        }}
        onPointerMove={(event) => {
          if (dragging) pick(event)
        }}
        onPointerUp={(event) => {
          if (!dragging) return
          setDragging(false)
          onCommit?.(pick(event))
        }}
        onPointerCancel={() => {
          if (!dragging) return
          setDragging(false)
          onCommit?.(shown)
        }}
        onKeyDown={onKeyDown}
      >
        <circle
          cx={CENTRE}
          cy={CENTRE}
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          className="stroke-rule transition-colors group-focus-visible:stroke-graphite dark:stroke-rule-dark dark:group-focus-visible:stroke-paper"
        />

        {TICKS.map((degree) => (
          <line
            key={degree}
            x1={CENTRE}
            y1={CENTRE - RADIUS - 4}
            x2={CENTRE}
            y2={CENTRE - RADIUS - (degree % 90 === 0 ? 11 : 7)}
            strokeWidth="1.5"
            className="stroke-rule dark:stroke-rule-dark"
            transform={`rotate(${degree} ${CENTRE} ${CENTRE})`}
          />
        ))}

        <circle
          cx={CENTRE}
          cy={CENTRE}
          r={RADIUS}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
          transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
          className="gauge-arc stroke-school dark:stroke-school-light"
          style={{ opacity: shown > 0 ? 1 : 0 }}
        />

        {/* A knob rides the end of the arc instead of a needle through the middle,
            so the number in the middle is never covered. */}
        <circle
          cx={CENTRE}
          cy={CENTRE - RADIUS}
          r="5"
          className="dial-knob fill-school stroke-surface-light dark:fill-school-light dark:stroke-surface-dark"
          strokeWidth="2"
          style={{
            transform: `rotate(${fraction * 360}deg)`,
            transformOrigin: `${CENTRE}px ${CENTRE}px`,
            opacity: shown > 0 ? 1 : 0,
          }}
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center leading-none">
          <div className="font-serif text-2xl text-graphite tabular-nums dark:text-paper">{shown}</div>
          <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
            / {max}
          </div>
        </div>
      </div>
    </div>
  )
}
