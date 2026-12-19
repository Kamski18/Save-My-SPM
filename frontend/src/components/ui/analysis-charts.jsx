import { useEffect, useState } from 'react'
import { MIN_ATTEMPTS, STRONG_AT, WEAK_BELOW } from '../../lib/scoring'
import { useT } from '../../lib/i18n'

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
  { band: 'good', label: 'chart_strong' },
  { band: 'mid', label: 'chart_building' },
  { band: 'bad', label: 'chart_needsWork' },
  { band: 'thin', label: 'chart_tooFew' },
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
  const { t } = useT()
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
    <div className="relative h-32 w-32 shrink-0" role="img" aria-label={t('chart_averageLabel', { n: value })}>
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
          <div className="mt-1 text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
            {t('chart_percentAverage')}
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

// One continuous curve through the dots in the order they were practised.
//
// A natural cubic spline in cumulative chord length — the smoothest curve that
// still passes through every dot. Its curvature is continuous, so there is no
// step in the bend where two pieces meet, which is what the eye reads as a kink
// in the evenly spaced Catmull–Rom this replaces; that version also put its
// handles a fixed sixth of the way to the neighbours, so a cluster of dots on
// the same score folded the line back on itself.
//
// Percent coordinates, so it can live in a 0–100 viewBox that stretches with the
// plot; `vector-effect` keeps the stroke one pixel wide while the box changes
// shape. Handles are clamped to that box, so the run can never wander out over
// the labels.
function smoothPath(points) {
  const ordered = [...points].sort((a, b) => a.x - b.x || a.y - b.y)

  // A dot sitting exactly on another has no direction to travel in, and visiting
  // the same place twice is the one thing that still makes a spline overshoot.
  const knots = []
  for (const point of ordered) {
    const last = knots[knots.length - 1]
    if (!last || Math.hypot(point.x - last.x, point.y - last.y) > 0.05) {
      knots.push({ x: point.x, y: point.y })
    }
  }
  if (knots.length < 2) return ''

  const gaps = []
  for (let index = 0; index < knots.length - 1; index += 1) {
    gaps[index] = Math.max(Math.hypot(knots[index + 1].x - knots[index].x, knots[index + 1].y - knots[index].y), 0.001)
  }

  // Second derivatives at the knots, zero at both ends (the "natural" condition).
  // The system is tridiagonal, so one forward pass and one back pass solve it.
  function secondDerivatives(values) {
    const second = new Array(values.length).fill(0)
    if (values.length < 3) return second
    const diagonal = []
    const upper = []
    const right = []
    for (let index = 1; index < values.length - 1; index += 1) {
      diagonal.push(2 * (gaps[index - 1] + gaps[index]))
      upper.push(gaps[index])
      right.push(6 * ((values[index + 1] - values[index]) / gaps[index] - (values[index] - values[index - 1]) / gaps[index - 1]))
    }
    for (let index = 1; index < diagonal.length; index += 1) {
      const factor = gaps[index - 1] / diagonal[index - 1]
      diagonal[index] -= factor * upper[index - 1]
      right[index] -= factor * right[index - 1]
    }
    const solved = new Array(diagonal.length).fill(0)
    solved[solved.length - 1] = right[right.length - 1] / diagonal[diagonal.length - 1]
    for (let index = diagonal.length - 2; index >= 0; index -= 1) {
      solved[index] = (right[index] - upper[index] * solved[index + 1]) / diagonal[index]
    }
    for (let index = 0; index < solved.length; index += 1) second[index + 1] = solved[index]
    return second
  }

  const bendX = secondDerivatives(knots.map((knot) => knot.x))
  const bendY = secondDerivatives(knots.map((knot) => knot.y))

  const clamp = (value) => Math.min(100, Math.max(0, value))
  const fixed = (value) => clamp(value).toFixed(2)

  let d = `M ${fixed(knots[0].x)} ${fixed(knots[0].y)}`
  for (let index = 0; index < knots.length - 1; index += 1) {
    const from = knots[index]
    const to = knots[index + 1]
    const gap = gaps[index]
    const slopeX = (to.x - from.x) / gap
    const slopeY = (to.y - from.y) / gap
    const outX = slopeX - (gap * (2 * bendX[index] + bendX[index + 1])) / 6
    const outY = slopeY - (gap * (2 * bendY[index] + bendY[index + 1])) / 6
    const inX = slopeX + (gap * (bendX[index] + 2 * bendX[index + 1])) / 6
    const inY = slopeY + (gap * (bendY[index] + 2 * bendY[index + 1])) / 6
    d += ` C ${fixed(from.x + (outX * gap) / 3)} ${fixed(from.y + (outY * gap) / 3)}, ${fixed(to.x - (inX * gap) / 3)} ${fixed(to.y - (inY * gap) / 3)}, ${fixed(to.x)} ${fixed(to.y)}`
  }

  return d
}

function inBand(topic, filter) {
  if (filter === 'strengths') return topic.attempts >= MIN_ATTEMPTS && topic.percentage >= STRONG_AT
  if (filter === 'weak') return topic.attempts >= MIN_ATTEMPTS && topic.percentage < WEAK_BELOW
  return true
}

export function TopicPlot({ topics = [] }) {
  const { t } = useT()
  const [filter, setFilter] = useState('all')
  const [hovered, setHovered] = useState(null)
  const [pinned, setPinned] = useState(null)

  const counted = topics.filter((topic) => topic.attempts >= MIN_ATTEMPTS)
  const strong = counted.filter((topic) => topic.percentage >= STRONG_AT).length
  const weak = counted.filter((topic) => topic.percentage < WEAK_BELOW).length

  // Each topic is scored on its latest run, so they are all usually the same
  // size and the answered count made a useless x-axis: every dot landed on the
  // same column. Dots now spread evenly, weakest on the left, strongest right.
  const ranked = [...topics].sort((a, b) => a.percentage - b.percentage)
  const points = spread(
    ranked.map((topic, index) => ({
      topic,
      x: ranked.length > 1 ? PLOT_PAD + (index / (ranked.length - 1)) * (100 - PLOT_PAD * 2) : 50,
      y: PLOT_PAD + (1 - topic.percentage / 100) * (100 - PLOT_PAD * 2),
    })),
  )

  const chips = [
    { key: 'all', label: t('chart_allTopics'), count: topics.length },
    { key: 'strengths', label: t('chart_strengths'), count: strong },
    { key: 'weak', label: t('chart_needsWork'), count: weak },
  ]

  const activeKey = hovered ?? pinned
  const active = topics.find((topic) => topic.key === activeKey) || null

  // The plot reports which dot is nearest to the pointer, and the card is drawn
  // on that dot, so a whole column counts as one reading.
  const activePoint = points.find((point) => point.topic.key === activeKey) || null
  // A card centred on a dot near either edge would still hang outside the plot,
  // so it is anchored to the dot's edge on that side and only centred in the
  // middle. The maxWidth keeps the far end inside the plot as well.
  const tipSide = !activePoint ? 'center' : activePoint.x < 40 ? 'left' : activePoint.x > 60 ? 'right' : 'center'

  function nearest(x) {
    return points.reduce((best, point) => (Math.abs(point.x - x) < Math.abs(best.x - x) ? point : best), points[0])
  }

  function trackAt(event) {
    if (!points.length) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100))
    const closest = nearest(x)
    // One reading at a time, like a chart tooltip with intersect:false: the card
    // holds still while the pointer is inside a dot's column and slides to the
    // next dot when the pointer crosses over, so it never shivers along the
    // line. The plot only re-renders when that dot actually changes.
    if (closest.topic.key !== hovered) setHovered(closest.topic.key)
  }

  // A tap anywhere in a dot's column pins it, which is the only way to read a
  // value on a phone — there is no hover to leave behind once the finger lifts.
  function handlePointerDown(event) {
    if (!points.length) return
    trackAt(event)
    if (event.target.closest('.plot-dot')) return
    const rect = event.currentTarget.getBoundingClientRect()
    setPinned(nearest(((event.clientX - rect.left) / rect.width) * 100).topic.key)
  }

  function clearCursor() {
    setHovered(null)
  }

  function readout() {
    if (!active) {
      return counted.length
        ? t('chart_readout', { n: topics.length, strong, weak })
        : t('chart_readoutEmpty')
    }
    const short = MIN_ATTEMPTS - active.attempts
    return [
      active.label,
      `${active.percentage}%`,
      t('chart_marks', { earned: active.earned, total: active.total }),
      t('chart_answered', { n: active.attempts }),
      short > 0 ? t('chart_needsMore', { n: short }) : null,
    ]
      .filter(Boolean)
      .join(' · ')
  }

  return (
    <section className="min-w-0 border border-rule bg-surface-light px-4 pb-4 pt-3.5 dark:border-rule-dark dark:bg-surface-dark sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
          {t('chart_topicMap')}
        </h2>
        <div className="flex flex-wrap gap-1">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              aria-pressed={filter === chip.key}
              className={`tap rounded-full border px-2.5 py-1 text-[14.5px] font-print transition-colors duration-200 ${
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
        className="mt-2.5 min-h-[1.25rem] truncate text-[14.5px] leading-5 text-graphite-soft dark:text-paper/60"
      >
        {readout()}
      </p>

      <div className="mt-1 flex">
        <div className="relative w-8 shrink-0" aria-hidden="true">
          {[100, STRONG_AT, WEAK_BELOW, 0].map((tick) => (
            <span
              key={tick}
              className="absolute right-1.5 -translate-y-1/2 text-[13.5px] font-semibold tabular-nums text-graphite-muted dark:text-paper/35"
              style={{ top: `${PLOT_PAD + (1 - tick / 100) * (100 - PLOT_PAD * 2)}%` }}
            >
              {tick}
            </span>
          ))}
        </div>

        <div
          className="relative h-56 flex-1 touch-pan-y select-none border-b border-l border-rule dark:border-rule-dark sm:h-72"
          onPointerMove={trackAt}
          onPointerDown={handlePointerDown}
          onPointerLeave={clearCursor}
          onPointerCancel={clearCursor}
        >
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



          {points.map(({ topic, x, y }, index) => {
            const band = bandOf(topic.percentage, topic.attempts)
            const dim = !inBand(topic, filter)
            const selected = pinned === topic.key

            return (
              <button
                key={topic.key}
                type="button"
                className={`plot-dot group absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-7 sm:w-7 ${
                  dim ? 'pointer-events-none opacity-20' : 'opacity-100'
                }`}
                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${Math.min(index, 24) * 26}ms` }}
                tabIndex={dim ? -1 : 0}
                aria-pressed={selected}
                aria-label={t('chart_dotLabel', { topic: topic.label, pct: topic.percentage, earned: topic.earned, total: topic.total, n: topic.attempts })}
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

          {/* The detail, where the pointer is: a card on the nearest dot, like a
              chart tooltip with intersect:false. It only moves when the reading
              changes, so the left/top transition is a slide from one dot to the
              next rather than a chase, which is why it never lags the cursor.
              Slower than the dot's own hover so the slide reads as travel. */}
          {activePoint && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute z-10 rounded-sm bg-graphite px-2 py-1 text-[13.5px] leading-4 text-paper shadow-sm transition-[left,right,top] duration-[450ms] ease-out motion-reduce:transition-none dark:bg-paper dark:text-graphite ${
                tipSide === 'center' ? '-translate-x-1/2' : ''
              } ${activePoint.y < 26 ? 'translate-y-2' : '-translate-y-[calc(100%+9px)]'}`}
              style={{
                ...(tipSide === 'center'
                  ? {
                      left: `${activePoint.x}%`,
                      maxWidth: `calc(${2 * Math.min(activePoint.x, 100 - activePoint.x)}% - 10px)`,
                    }
                  : tipSide === 'left'
                    ? {
                        left: `calc(${activePoint.x}% + 6px)`,
                        maxWidth: `calc(${100 - activePoint.x}% - 16px)`,
                      }
                    : {
                        right: `calc(${100 - activePoint.x}% + 6px)`,
                        maxWidth: `calc(${activePoint.x}% - 16px)`,
                      }),
                top: `${activePoint.y}%`,
              }}
            >
              <span className="block font-semibold">{activePoint.topic.label}</span>
              <span className="block tabular-nums opacity-75">
                {activePoint.topic.percentage}% · {t('chart_marks', { earned: activePoint.topic.earned, total: activePoint.topic.total })}
              </span>
            </div>
          )}

          {!topics.length && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-[14.5px] text-graphite-muted dark:text-paper/45">
              {t('chart_nothing')}
            </p>
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pl-8 text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
        <span>{t('chart_axis')}</span>
        <span className="normal-case tracking-normal">
          {topics.length ? t('topicsCount', { n: topics.length }) : ''}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rule pt-2.5 pl-8 dark:border-rule-dark">
        {LEGEND.map(({ band, label }) => (
          <span
            key={band}
            className="inline-flex items-center gap-1.5 text-[13.5px] text-graphite-muted dark:text-paper/45"
          >
            <span className={`block h-2 w-2 rounded-full ${MARK_CLASS[band]}`} aria-hidden="true" />
            {t(label)}
          </span>
        ))}
        <span className="text-[13.5px] text-graphite-muted dark:text-paper/35">
          {t('chart_dashed', { strong: STRONG_AT, weak: WEAK_BELOW })}
        </span>
      </div>
    </section>
  )
}
