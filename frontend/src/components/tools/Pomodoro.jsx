import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react'
import ToolCard, { HIT } from './ToolCard'
import ProgressRing from '../ui/progress-ring'
import { useT } from '../../lib/i18n'
import { burst, squish } from '../../lib/motion'

const PRESETS = [
  { id: '25-5', label: '25 / 5', focus: 25, rest: 5 },
  { id: '50-10', label: '50 / 10', focus: 50, rest: 10 },
  { id: '15-3', label: '15 / 3', focus: 15, rest: 3 },
]

function clock(total) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

// The timer on the desk. When a student presses Focus on an assignment the
// timer names it, and each finished block is counted against that assignment
// as well as against today.
export default function Pomodoro({ blocksToday, onBlockDone, focusItem, onClearFocus }) {
  const { t } = useT()
  const [preset, setPreset] = useState(PRESETS[0])
  const [mode, setMode] = useState('focus')
  const [left, setLeft] = useState(PRESETS[0].focus * 60)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const lastFocus = useRef(focusItem?.id)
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

  // A new assignment picked from the list starts a fresh focus block.
  useEffect(() => {
    if (!focusItem || focusItem.id === lastFocus.current) return
    lastFocus.current = focusItem.id
    setMode('focus')
    setLeft(preset.focus * 60)
    setRunning(true)
    setStatus(t('tools_started', { n: preset.focus, name: focusItem.title }))
  }, [focusItem, preset, t])

  useEffect(() => {
    if (!focusItem) lastFocus.current = undefined
  }, [focusItem])

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!running || left > 0) return
    if (mode === 'focus') {
      const done = onBlockDone(focusItem?.id)
      burst(ringRef.current, { count: 16, spread: 70 })
      setMode('rest')
      setLeft(preset.rest * 60)
      setStatus(t('tools_blockDone', { n: done, rest: preset.rest }))
    } else {
      setMode('focus')
      setLeft(preset.focus * 60)
      setStatus(t('tools_breakOver'))
    }
  }, [left, mode, preset, running, onBlockDone, focusItem, t])

  function choosePreset(next) {
    setPreset(next)
    setMode('focus')
    setLeft(next.focus * 60)
    setRunning(false)
    setStatus('')
  }

  function reset() {
    setRunning(false)
    setLeft((mode === 'focus' ? preset.focus : preset.rest) * 60)
    setStatus(t('tools_timerReset'))
  }

  const total = (mode === 'focus' ? preset.focus : preset.rest) * 60
  const progress = total ? 1 - left / total : 0

  return (
    <>
    <ToolCard
      id="timer"
      icon={Timer}
      tint="bg-highlight-pink"
      title={t('dash_tabTimer')}
      summary={running || left < total ? clock(left) : null}
    >
      <span ref={sentinel} aria-hidden="true" className="block h-px" />
      <div className="mt-3 flex items-center gap-4" data-running={running}>
        <span ref={ringRef} className="timer-breathe shrink-0">
        <ProgressRing percent={progress * 100} size={88} stroke={8} className={`shrink-0 ${mode === 'focus' ? 'timer-focus' : 'timer-rest'}`}>
          <span className="grid justify-items-center text-graphite dark:text-paper">
            <span className="text-[1.55rem]">{clock(left)}</span>
            <span className="font-print text-[12.5px] font-normal leading-none text-graphite-soft dark:text-paper/65">
              {t(mode === 'focus' ? 'tools_focus' : 'tools_break')}
            </span>
          </span>
        </ProgressRing>
        </span>

        <div className="grid min-w-0 flex-1 gap-2">
          {focusItem && (
            <p className="flex min-w-0 items-center gap-1.5 rounded-lg bg-highlight-yellow/60 py-1 pl-2.5 pr-1 dark:bg-highlight-yellow/15">
              <span className="min-w-0 flex-1 truncate font-print text-[15.5px] text-graphite dark:text-paper">{focusItem.title}</span>
              <button
                type="button"
                onClick={onClearFocus}
                aria-label={t('tools_stopLinking')}
                className={`tap ${HIT} grid h-6 w-6 shrink-0 place-items-center rounded-md text-graphite-soft hover:text-doodle-red dark:text-paper/60`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={(event) => {
                squish(event.currentTarget)
                squish(ringRef.current?.firstElementChild, 0.08)
                setRunning((value) => !value)
              }}
              aria-label={t(running ? 'tools_pause' : 'trials_start')}
              className="tap btn btn-sm btn-primary"
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {t(running ? 'tools_pause' : 'trials_start')}
            </button>
            <button type="button" onClick={reset} aria-label={t('tools_reset')} title={t('tools_reset')} className="tap btn btn-sm btn-quiet w-9 !px-0">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="seg seg-sm" role="group" aria-label={t('tools_length')}>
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

      {offscreen && (running || left < total) && createPortal(
        <div className="timer-bar fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 sm:inset-x-auto sm:right-6 sm:w-80 print:hidden">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-graphite bg-paper p-2 pl-3 shadow-lift dark:border-paper/30 dark:bg-surface-dark">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('sms-show-tile', { detail: 'timer' }))}
              className="tap flex min-w-0 flex-1 items-center gap-2 text-left"
              aria-label={t('dash_tabTimer')}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${mode === 'focus' ? 'bg-doodle-red' : 'bg-doodle-green'} ${running ? 'animate-pulse' : ''}`}
              />
              <span className="font-serif text-2xl font-bold leading-none tabular-nums text-graphite dark:text-paper">
                {clock(left)}
              </span>
              <span className="min-w-0 truncate font-print text-[15.5px] text-graphite-muted dark:text-paper/55">
                {mode === 'focus' ? focusItem?.title ?? t('tools_focus') : t('tools_break')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              aria-label={t(running ? 'tools_pause' : 'trials_start')}
              className="tap grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-graphite bg-highlight-yellow text-graphite dark:border-paper/25"
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
