import { memo } from 'react'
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

const WIDTH = 720
const HEIGHT = 372
const PAD = { top: 16, right: 66, bottom: 44, left: 64 }

const PLACEMENT = {
  above: { dx: 0, dy: -8, anchor: 'middle' },
  below: { dx: 0, dy: 14, anchor: 'middle' },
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

function EconChart({ name }) {
  const spec = CHART_SPECS[name]
  if (!spec) return null

  const innerW = WIDTH - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const x = linear([spec.x.min, spec.x.max], [PAD.left, PAD.left + innerW])
  const y = linear([spec.y.min, spec.y.max], [PAD.top + innerH, PAD.top])
  const y2 = spec.y2
    ? linear([spec.y2.min, spec.y2.max], [PAD.top + innerH, PAD.top])
    : null
  const baseline = PAD.top + innerH

  return (
    <figure
      className="not-prose my-6 border border-rule bg-surface-light px-3.5 py-3.5 dark:border-rule-dark dark:bg-surface-dark sm:px-5 sm:py-4"
      data-testid={`econ-chart-${name}`}
    >
      <figcaption className="font-serif text-[13.5px] font-semibold leading-snug text-graphite dark:text-paper">
        {spec.title}
      </figcaption>

      <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {spec.series.map((series) => (
          <li
            key={series.label}
            className="flex items-center gap-1.5 text-[10.5px] font-medium text-graphite-soft dark:text-paper/65"
          >
            <span
              className={`h-0.5 w-4 ${TONES[series.tone] || TONES.demand}`}
              style={{ backgroundColor: 'currentColor' }}
              aria-hidden="true"
            />
            {series.label}
          </li>
        ))}
      </ul>

      <svg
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
              y={y(rule.y) + 3.5}
              fontSize="10"
              fontWeight="600"
              fill="currentColor"
            >
              {rule.label}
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
              y={y(tick) + 3.5}
              textAnchor="end"
              fontSize="10"
              className="fill-current text-graphite-muted dark:text-paper/55"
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
              y={baseline + 16}
              textAnchor="middle"
              fontSize="10"
              className="fill-current text-graphite-muted dark:text-paper/55"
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
                  y={y2(tick) + 3.5}
                  fontSize="10"
                  className="fill-current text-graphite-muted dark:text-paper/55"
                >
                  {tick}
                </text>
              </g>
            ))}
            {spec.y2.label && (
              <text
                x={WIDTH - 12}
                y={PAD.top + innerH / 2}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                transform={`rotate(90 ${WIDTH - 12} ${PAD.top + innerH / 2})`}
                className="fill-current text-graphite-soft dark:text-paper/65"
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
                x={x(mark.x) + place.dx}
                y={y(mark.y) + place.dy}
                textAnchor={place.anchor}
                fontSize="10.5"
                fontWeight="600"
                fill="currentColor"
              >
                {mark.label}
              </text>
            </g>
          )
        })}

        {/* Axis titles. */}
        <text
          x={PAD.left + innerW / 2}
          y={HEIGHT - 8}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          className="fill-current text-graphite-soft dark:text-paper/65"
        >
          {spec.x.label}
        </text>
        <text
          x={12}
          y={PAD.top + innerH / 2}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          transform={`rotate(-90 12 ${PAD.top + innerH / 2})`}
          className="fill-current text-graphite-soft dark:text-paper/65"
        >
          {spec.y.label}
        </text>
      </svg>
    </figure>
  )
}

export default memo(EconChart)
