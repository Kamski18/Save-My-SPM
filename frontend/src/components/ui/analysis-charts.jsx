import { useEffect, useRef, useState } from 'react'
import { MIN_ATTEMPTS, STRONG_AT, WEAK_BELOW } from '../../lib/scoring'

// Two graphics for /analysis, both plain SVG/CSS so they stay sharp on a phone
// and no charting dependency comes in for them.
//
//  · AccuracyGauge — the overall average as a clock face, with the number
//    counting up so the first paint and the final value are the same idea.
//  · TopicPlot — every practised topic as a dot: across is how many questions
//    have been answered, up is how often they were right. Hover, focus or tap a
//    dot for the marks behind it; the chips dim the rest instead of removing
//    rows, so the shape of the whole picture stays put.

function bandOf(percentage, attempts) {
  if (attempts < MIN_ATTEMPTS) return 'thin'
  if (percentage >= STRONG_AT) return 'good'
  if (percentage < WEAK_BELOW) return 'bad'
  return 'mid'
}

const BAND_TEXT = {
  good: 'text-emerald-700 dark:text-emerald-300',
  mid: 'text-school dark:text-school-light',
  bad: 'text-red-600 dark:text-red-400',
  thin: 'text-graphite-muted dark:text-paper/45',
}

const MARK_CLASS = {
  good: 'bg-emerald-600 dark:bg-emerald-400',
  mid: 'bg-school dark:bg-school-light',
  bad: 'bg-red-500 dark:bg-red-400',
  // Amber, not grey: a topic with too few answers is provisional, not absent.
  thin: 'border border-amber-500 bg-transparent dark:border-amber-400',
}

const LEGEND = [
  { band: 'good', label: 'Strong' },
  { band: 'mid', label: 'Building' },
  { band: 'bad', label: 'Needs work' },
  { band: 'thin', label: 'Too few answers' },
]

const PLOT_PAD = 4 // percent, so a dot on the limit is not clipped by the frame

// Counts the figure up once, on a curve that settles rather than stops. Reduced
// motion jumps straight to the answer: it is data, not decoration.
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return undefined
    }
    let frame = 0
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      setValue(Math.round(target * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])

  return value
}

// The overall accuracy as a clock face: the arc sweeps clockwise from 12 and a
// quarter turn is 25%. The number in the middle is the one that matters, so the
// arc is only there to make the level readable at a glance.
export function AccuracyGauge({ value = 0 }) {
  const [swept, setSwept] = useState(0)
  const shown = useCountUp(value)

  useEffect(() => {
    const id = requestAnimationFrame(() => setSwept(value))
    return () => cancelAnimationFrame(id)
  }, [value])

  const radius = 54
  const circumference = 2 * Math.PI * radius
  // The average already pools every answered question, so it is never "thin".
  const band = bandOf(value, 99)

  return (
    <div className="relative h-32 w-32 shrink-0" role="img" aria-label={`${value}% average`}>
      <svg viewBox="0 0 140 140" className="h-full w-full">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-rule/70 dark:stroke-rule-dark"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.min(Math.max(swept, 0), 100) / 100)}
          transform="rotate(-90 70 70)"
          className={`gauge-arc ${BAND_TEXT[band]}`}
          style={{ stroke: 'currentColor' }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center leading-none">
          <div className="font-serif text-[1.9rem] text-graphite tabular-nums dark:text-paper">{shown}</div>
          <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            % average
          </div>
        </div>
      </div>
    </div>
  )
}

// Two topics with the same score on the same number of questions would sit
// exactly on top of each other, so equal positions fan out into a small cluster.
function spread(points) {
  const seen = new Map()
  return points.map((point) => {
    const key = `${Math.round(point.x)}:${Math.round(point.y)}`
    const index = seen.get(key) || 0
    seen.set(key, index + 1)
    if (!index) return point
    const angle = index * 2.4
    return { ...point, x: point.x + Math.cos(angle) * 2.2, y: point.y + Math.sin(angle) * 2.2 }
  })
}

// One continuous curve through the dots in the order they were practised. Percent
// coordinates, so it can live in a 0–100 viewBox that stretches with the plot;
// `vector-effect` keeps the stroke one pixel wide while the box changes shape.
function smoothPath(points) {
  if (points.length < 2) return ''
  const ordered = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  let d = `M ${ordered[0].x.toFixed(2)} ${ordered[0].y.toFixed(2)}`

  for (let index = 0; index < ordered.length - 1; index += 1) {
    const before = ordered[index - 1] || ordered[index]
    const from = ordered[index]
    const to = ordered[index + 1]
    const after = ordered[index + 2] || to
    const c1x = from.x + (to.x - before.x) / 6
    const c1y = from.y + (to.y - before.y) / 6
    const c2x = to.x - (after.x - from.x) / 6
    const c2y = to.y - (after.y - from.y) / 6
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${to.x.toFixed(2)} ${to.y.toFixed(2)}`
  }

  return d
}

function inBand(topic, filter) {
  if (filter === 'strengths') return topic.attempts >= MIN_ATTEMPTS && topic.percentage >= STRONG_AT
  if (filter === 'weak') return topic.attempts >= MIN_ATTEMPTS && topic.percentage < WEAK_BELOW
  return true
}

export function TopicPlot({ topics = [] }) {
  const [filter, setFilter] = useState('all')
  const [hovered, setHovered] = useState(null)
  const [pinned, setPinned] = useState(null)

  const counted = topics.filter((topic) => topic.attempts >= MIN_ATTEMPTS)
  const strong = counted.filter((topic) => topic.percentage >= STRONG_AT).length
  const weak = counted.filter((topic) => topic.percentage < WEAK_BELOW).length

  const maxAttempts = Math.max(MIN_ATTEMPTS, ...topics.map((topic) => topic.attempts))
  const points = spread(
    topics.map((topic) => ({
      topic,
      x: PLOT_PAD + (topic.attempts / maxAttempts) * (100 - PLOT_PAD * 2),
      y: PLOT_PAD + (1 - topic.percentage / 100) * (100 - PLOT_PAD * 2),
    })),
  )

  const chips = [
    { key: 'all', label: 'All topics', count: topics.length },
    { key: 'strengths', label: 'Strengths', count: strong },
    { key: 'weak', label: 'Needs work', count: weak },
  ]

  const activeKey = hovered ?? pinned
  const active = topics.find((topic) => topic.key === activeKey) || null

  // The ring is always mounted while a dot is active, and holds its last spot
  // when nothing is, so it can glide from dot to dot instead of re-appearing.
  const activePoint = points.find((point) => point.topic.key === activeKey) || null
  const ring = useRef(null)
  useEffect(() => {
    if (activePoint) ring.current = { x: activePoint.x, y: activePoint.y }
  }, [activePoint])
  const ringAt = activePoint || ring.current

  function readout() {
    if (!active) {
      return counted.length
        ? `${topics.length} topics · ${strong} strong · ${weak} needs work`
        : 'Finish a set to start plotting topics.'
    }
    const short = MIN_ATTEMPTS - active.attempts
    return [
      active.label,
      `${active.percentage}%`,
      `${active.earned} / ${active.total} marks`,
      `${active.attempts} answered`,
      short > 0 ? `needs ${short} more to count` : null,
    ]
      .filter(Boolean)
      .join(' · ')
  }

  return (
    <section className="border border-rule bg-surface-light px-4 pb-4 pt-3.5 dark:border-rule-dark dark:bg-surface-dark sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite dark:text-paper">
          Topic map
        </h2>
        <div className="flex flex-wrap gap-1">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              aria-pressed={filter === chip.key}
              className={`tap rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors duration-200 ${
                filter === chip.key
                  ? 'border-graphite bg-graphite text-paper dark:border-paper dark:bg-paper dark:text-graphite'
                  : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
              }`}
            >
              {chip.label} <span className="tabular-nums opacity-60">{chip.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* One line that answers "which dot is this": hover, keyboard focus and a
          tap all write here, so nothing on a phone depends on hover. */}
      <p
        aria-live="polite"
        className="mt-2.5 min-h-[1.25rem] truncate text-[12px] leading-5 text-graphite-soft dark:text-paper/60"
      >
        {readout()}
      </p>

      <div className="mt-1 flex">
        <div className="relative w-8 shrink-0" aria-hidden="true">
          {[100, STRONG_AT, WEAK_BELOW, 0].map((tick) => (
            <span
              key={tick}
              className="absolute right-1.5 -translate-y-1/2 text-[9px] font-semibold tabular-nums text-graphite-muted dark:text-paper/35"
              style={{ top: `${PLOT_PAD + (1 - tick / 100) * (100 - PLOT_PAD * 2)}%` }}
            >
              {tick}
            </span>
          ))}
        </div>

        <div className="relative h-56 flex-1 border-b border-l border-rule dark:border-rule-dark sm:h-72">
          {[STRONG_AT, WEAK_BELOW].map((tick) => (
            <span
              key={tick}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rule/70 dark:border-rule-dark"
              style={{ top: `${PLOT_PAD + (1 - tick / 100) * (100 - PLOT_PAD * 2)}%` }}
            />
          ))}

          {points.length > 1 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path
                d={smoothPath(points)}
                fill="none"
                strokeWidth="1.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="stroke-graphite/20 dark:stroke-paper/20"
              />
            </svg>
          )}

          {ringAt && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-school/50 bg-school/10 transition-[left,top,opacity] duration-300 ease-out motion-reduce:transition-none dark:border-school-light/45 dark:bg-school-light/10 ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ left: `${ringAt.x}%`, top: `${ringAt.y}%` }}
            />
          )}

          {points.map(({ topic, x, y }, index) => {
            const band = bandOf(topic.percentage, topic.attempts)
            const dim = !inBand(topic, filter)
            const selected = pinned === topic.key

            return (
              <button
                key={topic.key}
                type="button"
                className={`plot-dot group absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  dim ? 'pointer-events-none opacity-20' : 'opacity-100'
                }`}
                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${Math.min(index, 24) * 26}ms` }}
                tabIndex={dim ? -1 : 0}
                aria-pressed={selected}
                aria-label={`${topic.label}: ${topic.percentage} percent, ${topic.earned} of ${topic.total} marks, ${topic.attempts} answered`}
                onPointerEnter={() => setHovered(topic.key)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(topic.key)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned(selected ? null : topic.key)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setPinned(null)
                }}
              >
                <span
                  className={`block h-2.5 w-2.5 rounded-full transition-transform duration-200 ${MARK_CLASS[band]} ${
                    hovered === topic.key || selected ? 'scale-[1.6]' : 'scale-100'
                  }`}
                />
              </button>
            )
          })}

          {!topics.length && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-[12px] text-graphite-muted dark:text-paper/45">
              Nothing plotted yet — finish a practice set and it appears here.
            </p>
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pl-8 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
        <span>Questions answered →</span>
        <span className="normal-case tracking-normal">
          {topics.length ? `1 to ${maxAttempts}` : ''}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rule pt-2.5 pl-8 dark:border-rule-dark">
        {LEGEND.map(({ band, label }) => (
          <span
            key={band}
            className="inline-flex items-center gap-1.5 text-[10px] text-graphite-muted dark:text-paper/45"
          >
            <span className={`block h-2 w-2 rounded-full ${MARK_CLASS[band]}`} aria-hidden="true" />
            {label}
          </span>
        ))}
        <span className="text-[10px] text-graphite-muted dark:text-paper/35">
          Dashed lines: {STRONG_AT}% and {WEAK_BELOW}%
        </span>
      </div>
    </section>
  )
}
