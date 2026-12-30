import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react'
import ToolCard, { HIT } from './ToolCard'
import TimerBar, { TimerAnswers, clockText, useTimerTask } from './TimerBar'
import ProgressRing from '../ui/progress-ring'
import { choosePreset, focusOnTask, resetClock, toggleClock, useClock } from '../../lib/clock'
import { useT } from '../../lib/i18n'
import { burst, squish } from '../../lib/motion'
import { PRESETS, isUnderWay, minutesFor } from '../../lib/timer'

// The timer on the desk. The clock itself is in lib/clock.js, so it goes on when
// the student leaves for a chapter. When Focus is pressed on a task the timer
// names it, and each finished block is counted against that task as well as
// against today.
export default function Pomodoro({ blocksToday }) {
  const { t } = useT()
  const clock = useClock()
  const { preset, mode, left, said } = clock
  const running = clock.endsAt !== null
  const { item: focusItem, asking } = useTimerTask()
  const status = said ? t(said.key, said.vars) : ''
  const [offscreen, setOffscreen] = useState(false)
  const sentinel = useRef(null)
  const ringRef = useRef(null)

  // When the timer card scrolls out of view, a small bar keeps the time and a
  // pause button on screen, so a student can work down the list on a phone
  // without losing the clock.
  useEffect(() => {
    // A marker inside the card, so this works while the card is on another
    // phone tab and not in the page at all.
    const card = sentinel.current
    if (!card || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), {
      rootMargin: '-80px 0px 0px 0px',
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  const ended = useRef(said)
  useEffect(() => {
    if (said !== ended.current && said?.key === 'tools_blockDone') burst(ringRef.current, { count: 16, spread: 70 })
    ended.current = said
  }, [said])

  const total = minutesFor(preset, mode) * 60
  const progress = total ? 1 - left / total : 0

  return (
    <>
    <ToolCard
      id="timer"
      icon={Timer}
      tint="bg-highlight-pink"
      title={t('dash_tabTimer')}
      summary={isUnderWay(clock) ? clockText(left) : null}
    >
      <span ref={sentinel} aria-hidden="true" className="block h-px" />
      <div className="mt-3 flex items-center gap-4" data-running={running}>
        <span ref={ringRef} className="timer-breathe shrink-0">
        <ProgressRing percent={progress * 100} size={88} stroke={8} className={`shrink-0 ${mode === 'focus' ? 'timer-focus' : 'timer-rest'}`}>
          <span className="grid justify-items-center text-graphite dark:text-paper">
            <span className="text-[1.55rem]">{clockText(left)}</span>
            <span className="font-print text-[12.5px] font-normal leading-none text-graphite-soft dark:text-paper/65">
              {t(mode === 'focus' ? 'tools_focus' : 'tools_break')}
            </span>
          </span>
        </ProgressRing>
        </span>

        <div className="grid min-w-0 flex-1 gap-2">
          {focusItem && (
            <p className="flex min-w-0 items-center gap-1.5 rounded-lg bg-highlight-yellow/60 py-1 pl-2.5 pr-1 dark:bg-highlight-yellow/15">
              <span className="min-w-0 flex-1 break-words font-print text-[15.5px] text-graphite dark:text-paper">{focusItem.title}</span>
              {asking ? (
                <span className="shrink-0 pr-1.5 font-print text-[15.5px] text-graphite dark:text-paper">{t('flow_timerAsk')}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => focusOnTask(null)}
                  aria-label={t('tools_stopLinking')}
                  className={`tap ${HIT} grid h-6 w-6 shrink-0 place-items-center rounded-md text-graphite-soft hover:text-doodle-red dark:text-paper/60`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={asking ? `${t('flow_timerAsk')} ${focusItem.title}` : t('dash_tabTimer')}>
            {asking && <TimerAnswers item={focusItem} />}
            <button
              type="button"
              onClick={(event) => {
                squish(event.currentTarget)
                squish(ringRef.current?.firstElementChild, 0.08)
                toggleClock()
              }}
              aria-label={t(running ? 'tools_pause' : 'trials_start')}
              className={`tap btn btn-sm ${asking ? 'btn-quiet w-10 !px-0 sm:w-9' : 'btn-primary'}`}
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {!asking && t(running ? 'tools_pause' : 'trials_start')}
            </button>
            {!asking && (
              <button type="button" onClick={resetClock} aria-label={t('tools_reset')} title={t('tools_reset')} className="tap btn btn-sm btn-quiet w-9 !px-0">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {/* Keeps its room while the question is up, so the tile stays the same height. */}
            <div className={`seg seg-sm ${asking ? 'invisible' : ''}`} role="group" aria-label={t('tools_length')}>
              {PRESETS.map((item) => (
                <button key={item.id} type="button" className="tap" onClick={() => choosePreset(item)} aria-pressed={preset.id === item.id}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex min-h-4 flex-wrap items-center gap-1" role="img" aria-label={`${t('tools_blocksToday')}: ${blocksToday}`}>
            {Array.from({ length: Math.min(blocksToday, 12) }, (_, index) => (
              <span key={index} className="h-3 w-3 rounded-[4px] border-2 border-graphite bg-highlight-pink dark:border-paper/30" />
            ))}
            <span className="small-print !text-[13.5px]">{t('tools_blocksCount', { n: blocksToday })}</span>
          </div>
        </div>
      </div>

      <p role="status" className={status ? 'mt-3 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/65' : 'sr-only'}>
        {status}
      </p>
    </ToolCard>

      {offscreen && (isUnderWay(clock) || asking) && (
        <TimerBar onOpen={() => window.dispatchEvent(new CustomEvent('sms-show-tile', { detail: 'timer' }))} />
      )}
    </>
  )
}
