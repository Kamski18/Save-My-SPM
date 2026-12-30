import { memo, useLayoutEffect, useRef, useState } from 'react'
import { CHART_SPECS } from '../lib/econ-charts'

// Economics diagrams for the notes, drawn as SVG so they inherit the site
// palette and type: the light/dark toggle recolours them with everything else,
// and they stay sharp when the note is zoomed or printed to PDF.
//
// Colours come from the Tailwind tokens through `currentColor`; nothing here is
// a hard-coded hex, so a palette change in tailwind.config.js reaches the
// figures too.
const TONES = {
  demand: 'text-school dark:text-school-light',
  supply: 'text-emerald-600 dark:text-emerald-400',
  tariff: 'text-amber-600 dark:text-amber-500',
  marginal: 'text-rose-600 dark:text-rose-400',
  muted: 'text-graphite-muted dark:text-paper/60',
}

// Text is 12 to 13 px on every screen: the drawing is laid out at the width it is
// shown at instead of being scaled down to fit a phone.
const WIDEST = 720
const NARROW = 520
const TEXT = 12.5
const CHAR = 7.3

const PLACEMENT = {
  above: { dx: 0, dy: -9, anchor: 'middle' },
  below: { dx: 0, dy: 17, anchor: 'middle' },
  left: { dx: -8, dy: 4, anchor: 'end' },
  right: { dx: 8, dy: 4, anchor: 'start' },
}

function linear(domain, range) {
  const [from, to] = domain
  const [start, end] = range
  const span = to - from || 1
  return (value) => start + ((value - from) / span) * (end - start)
}

function path(points, mapX, mapY) {
  return points
    .map(([px, py], index) => `${index === 0 ? 'M' : 'L'}${mapX(px).toFixed(1)} ${mapY(py).toFixed(1)}`)
    .join(' ')
}

// "P1 (pembeli bayar)" and "Anjal: Q turun banyak" do not fit beside a line on a
// phone. The short name stays on the drawing and the whole label joins the key.
const shortName = (label) => (label.length > 11 ? label.split(/ \(|: /)[0] : label)

function useDrawnWidth(ref) {
  const [width, setWidth] = useState(WIDEST)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined
    // A hidden tab measures 0: keep the last width.
    const measure = () => {
      const drawn = Math.round(node.getBoundingClientRect().width)
      if (drawn) setWidth(Math.min(WIDEST, Math.max(240, drawn)))
    }
    measure()
    if (!('ResizeObserver' in window)) return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return width
}

function EconChart({ name }) {
  const drawingRef = useRef(null)
  const WIDTH = useDrawnWidth(drawingRef)
  const spec = CHART_SPECS[name]
  if (!spec) return null

  const narrow = WIDTH < NARROW
  const HEIGHT = narrow ? 320 : 372
  const nameOf = (label) => (narrow ? shortName(label) : label)
  const explained = narrow ? [...(spec.rules || []), ...(spec.marks || [])].filter((item) => nameOf(item.label) !== item.label) : []
  const PAD = narrow
    ? { top: 20, right: spec.y2 ? 48 : 16, bottom: 46, left: 50 }
    : { top: 20, right: 66, bottom: 48, left: 66 }

  // The rule labels sit to the right of the plot, which makes room for the longest.
  const labelW = Math.max(0, ...(spec.rules || []).map((rule) => nameOf(rule.label).length * CHAR + 14))
  const innerW = WIDTH - PAD.left - Math.max(PAD.right, labelW)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const x = linear([spec.x.min, spec.x.max], [PAD.left, PAD.left + innerW])
  const y = linear([spec.y.min, spec.y.max], [PAD.top + innerH, PAD.top])
  const y2 = spec.y2
    ? linear([spec.y2.min, spec.y2.max], [PAD.top + innerH, PAD.top])
    : null
  const baseline = PAD.top + innerH

  // Keep a point's label between the axis and the edge of the drawing.
  const labelAt = (mark, place, text) => {
    const at = x(mark.x) + place.dx
    const size = text.length * CHAR
    const before = place.anchor === 'middle' ? size / 2 : place.anchor === 'end' ? size : 0
    return Math.max(PAD.left + 5 + before, Math.min(at, WIDTH - 4 - (size - before)))
  }

  return (
    <figure
      className="sheet not-prose my-6 px-3.5 py-3.5 sm:px-5 sm:py-4"
      data-testid={`econ-chart-${name}`}
    >
      <figcaption className="font-serif text-[17px] font-semibold leading-snug text-graphite dark:text-paper">
        {spec.title}
      </figcaption>

      <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {spec.series.map((series) => (
          <li
            key={series.label}
            className="flex items-center gap-1.5 text-[14px] font-medium text-graphite-soft dark:text-paper/75"
          >
            <span
              className={`h-0.5 w-4 ${TONES[series.tone] || TONES.demand}`}
              style={{ backgroundColor: 'currentColor' }}
              aria-hidden="true"
            />
            {series.label}
          </li>
        ))}
        {explained.map((item) => (
          <li
            key={item.label}
            className="text-[14px] font-medium text-graphite-soft dark:text-paper/75"
          >
            {item.label}
          </li>
        ))}
      </ul>

      <svg
        ref={drawingRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-1 h-auto w-full"
        role="img"
        aria-label={`${spec.title}: ${spec.series.map((series) => series.label).join(', ')}`}
      >
        {/* Horizontal grid, echoing the tables in the notes. */}
        {spec.y.ticks.map((tick) => (
          <line
            key={`grid-${tick}`}
            x1={PAD.left}
            x2={PAD.left + innerW}
            y1={y(tick)}
            y2={y(tick)}
            className="text-rule dark:text-rule-dark"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 5"
          />
        ))}

        {/* Price rules: dashed, so they read as reference lines, not curves. */}
        {(spec.rules || []).map((rule) => (
          <g key={`rule-${rule.label}`} className={TONES[rule.tone] || TONES.muted}>
            <line
              x1={PAD.left}
              x2={PAD.left + innerW}
              y1={y(rule.y)}
              y2={y(rule.y)}
              stroke="currentColor"
              strokeWidth="1.4"
              strokeDasharray="7 5"
            />
            <text
              x={PAD.left + innerW + 6}
              y={y(rule.y) + 4}
              fontSize={TEXT}
              fontWeight="600"
              fill="currentColor"
            >
              {nameOf(rule.label)}
            </text>
          </g>
        ))}

        {/* Axes. */}
        <line
          x1={PAD.left}
          x2={PAD.left}
          y1={PAD.top}
          y2={baseline}
          className="text-graphite-muted dark:text-paper/45"
          stroke="currentColor"
          strokeWidth="1"
        />
        <line
          x1={PAD.left}
          x2={PAD.left + innerW}
          y1={baseline}
          y2={baseline}
          className="text-graphite-muted dark:text-paper/45"
          stroke="currentColor"
          strokeWidth="1"
        />

        {/* Left ticks. */}
        {spec.y.ticks.map((tick) => (
          <g key={`ytick-${tick}`}>
            <line
              x1={PAD.left - 4}
              x2={PAD.left}
              y1={y(tick)}
              y2={y(tick)}
              className="text-graphite-muted dark:text-paper/45"
              stroke="currentColor"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 8}
              y={y(tick) + 4}
              textAnchor="end"
              fontSize={TEXT}
              className="fill-current text-graphite-muted dark:text-paper/75"
            >
              {tick}
            </text>
          </g>
        ))}

        {/* Bottom ticks. */}
        {spec.x.ticks.map((tick) => (
          <g key={`xtick-${tick}`}>
            <line
              x1={x(tick)}
              x2={x(tick)}
              y1={baseline}
              y2={baseline + 4}
              className="text-graphite-muted dark:text-paper/45"
              stroke="currentColor"
              strokeWidth="1"
            />
            <text
              x={x(tick)}
              y={baseline + 18}
              textAnchor="middle"
              fontSize={TEXT}
              className="fill-current text-graphite-muted dark:text-paper/75"
            >
              {tick}
            </text>
          </g>
        ))}

        {/* Right axis, only when a second scale is declared. */}
        {spec.y2 && (
          <>
            <line
              x1={PAD.left + innerW}
              x2={PAD.left + innerW}
              y1={PAD.top}
              y2={baseline}
              className="text-graphite-muted dark:text-paper/45"
              stroke="currentColor"
              strokeWidth="1"
            />
            {spec.y2.ticks.map((tick) => (
              <g key={`y2tick-${tick}`}>
                <line
                  x1={PAD.left + innerW}
                  x2={PAD.left + innerW + 4}
                  y1={y2(tick)}
                  y2={y2(tick)}
                  className="text-graphite-muted dark:text-paper/45"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left + innerW + 8}
                  y={y2(tick) + 4}
                  fontSize={TEXT}
                  className="fill-current text-graphite-muted dark:text-paper/75"
                >
                  {tick}
                </text>
              </g>
            ))}
            {spec.y2.label && (
              <text
                x={WIDTH - 14}
                y={PAD.top + innerH / 2}
                textAnchor="middle"
                fontSize={TEXT}
                fontWeight="600"
                transform={`rotate(90 ${WIDTH - 14} ${PAD.top + innerH / 2})`}
                className="fill-current text-graphite-soft dark:text-paper/75"
              >
                {spec.y2.label}
              </text>
            )}
          </>
        )}

        {/* Curves. */}
        {spec.series.map((series) => {
          const mapY = series.axis === 'right' && y2 ? y2 : y
          return (
            <path
              key={`series-${series.label}`}
              d={path(series.points, x, mapY)}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={TONES[series.tone] || TONES.demand}
            />
          )
        })}

        {/* Marked points. The dashed guide ties a letter back to the x axis. */}
        {(spec.marks || []).map((mark) => {
          const place = PLACEMENT[mark.place] || PLACEMENT.above
          const text = nameOf(mark.label)
          const tone = TONES[mark.tone] || 'text-graphite-soft dark:text-paper/75'
          return (
            <g key={`mark-${mark.label}`} className={tone}>
              {mark.guide && (
                <line
                  x1={x(mark.x)}
                  x2={x(mark.x)}
                  y1={y(mark.y)}
                  y2={baseline}
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                  opacity="0.45"
                />
              )}
              <circle
                cx={x(mark.x)}
                cy={y(mark.y)}
                r="3.2"
                fill="currentColor"
                className="text-current"
              />
              <text
                x={labelAt(mark, place, text)}
                y={y(mark.y) + place.dy}
                textAnchor={place.anchor}
                fontSize={TEXT}
                fontWeight="600"
                fill="currentColor"
                className="chart-halo"
              >
                {text}
              </text>
            </g>
          )
        })}

        {/* Axis titles. */}
        <text
          x={PAD.left + innerW / 2}
          y={HEIGHT - 8}
          textAnchor="middle"
          fontSize={TEXT}
          fontWeight="600"
          className="fill-current text-graphite-soft dark:text-paper/75"
        >
          {spec.x.label}
        </text>
        <text
          x={13}
          y={PAD.top + innerH / 2}
          textAnchor="middle"
          fontSize={TEXT}
          fontWeight="600"
          transform={`rotate(-90 13 ${PAD.top + innerH / 2})`}
          className="fill-current text-graphite-soft dark:text-paper/75"
        >
          {spec.y.label}
        </text>
      </svg>
    </figure>
  )
}

export default memo(EconChart)
