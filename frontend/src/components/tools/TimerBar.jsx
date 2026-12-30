import { createPortal } from 'react-dom'
import { Check, Pause, Play } from 'lucide-react'
import { answerAsk, toggleClock, useClock } from '../../lib/clock'
import { toggleDone, dayKey } from '../../lib/assignments'
import { useT } from '../../lib/i18n'
import { burst } from '../../lib/motion'
import { updatePlan, usePlan } from '../../lib/plan'
import { useShownPlan } from '../../lib/task-title'

export function clockText(total) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

// The timer's task, and whether to ask about it: "Done with this?" once its
// block has ended.
export function useTimerTask() {
  const { focusId, askId } = useClock()
  const [plan] = usePlan()
  const item = useShownPlan(plan).find((row) => row.id === focusId && !row.done) ?? null
  return { item, asking: Boolean(item && askId === item.id) }
}

export function TimerAnswers({ item }) {
  const { t } = useT()
  function yes(event) {
    burst(event.currentTarget, { count: 14, spread: 54 })
    answerAsk({ key: 'flow_timerTicked', vars: { task: item.title } })
    updatePlan((list) => list.map((row) => (row.id === item.id && !row.done ? toggleDone(row, dayKey(new Date())) : row)))
  }
  return (
    <>
      <button type="button" data-testid="timer-done" onClick={yes} className="tap btn btn-sm btn-primary">
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
        {t('flow_timerYes')}
      </button>
      <button type="button" data-testid="timer-not-yet" onClick={() => answerAsk()} className="tap btn btn-sm btn-quiet">
        {t('flow_timerNotYet')}
      </button>
    </>
  )
}

// The clock in a small bar at the bottom of the screen, for when the Timer tile
// is out of sight. `small` is only as wide as it needs, and on a phone keeps left, clear
// of the community's round button. `onOpen` goes
// to the timer itself.
export default function TimerBar({ small = false, onOpen }) {
  const { t } = useT()
  const { left, mode, endsAt } = useClock()
  const { item, asking } = useTimerTask()
  const running = endsAt !== null
  const box = 'flex items-center gap-2 rounded-2xl border-2 border-graphite bg-paper p-2 pl-3 shadow-lift dark:border-paper/30 dark:bg-surface-dark'
  return createPortal(
    <div
      data-testid="timer-bar"
      className={`timer-bar fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 print:hidden sm:right-6 ${small ? 'left-3 w-fit max-w-[min(20rem,calc(100vw-6rem))] sm:left-auto' : 'inset-x-3 sm:inset-x-auto sm:w-80'}`}
    >
      {asking && (
        <div role="group" aria-label={`${t('flow_timerAsk')} ${item.title}`} className={`${box} mb-2 flex-wrap`}>
          <span role="status" className="min-w-0 flex-1 basis-32">
            <span className="block font-print text-[16px] leading-5 text-graphite dark:text-paper">{t('flow_timerAsk')}</span>
            <span className="block truncate small-print">{item.title}</span>
          </span>
          <span className="flex gap-2">
            <TimerAnswers item={item} />
          </span>
        </div>
      )}
      <div className={`${box} ${small ? 'w-fit max-w-full sm:ml-auto' : ''}`}>
        <button
          type="button"
          onClick={onOpen}
          className="tap flex min-h-10 min-w-0 flex-1 items-center gap-2 text-left"
          aria-label={`${t('dash_tabTimer')}: ${t(mode === 'focus' ? 'tools_focus' : 'tools_break')}${item && mode === 'focus' ? `, ${item.title}` : ''}`}
        >
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${mode === 'focus' ? 'bg-doodle-red' : 'bg-doodle-green'} ${running ? 'motion-safe:animate-pulse' : ''}`}
          />
          <span className="font-serif text-2xl font-bold leading-none tabular-nums text-graphite dark:text-paper">{clockText(left)}</span>
          <span className={`min-w-0 truncate font-print text-[15.5px] text-graphite-muted dark:text-paper/55 ${small && mode === 'focus' ? 'max-sm:hidden' : ''}`}>
            {mode === 'focus' ? item?.title ?? t('tools_focus') : t('tools_break')}
          </span>
        </button>
        <button
          type="button"
          onClick={toggleClock}
          aria-label={t(running ? 'tools_pause' : 'trials_start')}
          className="tap grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-graphite bg-highlight-yellow text-graphite dark:border-paper/25"
        >
          {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>,
    document.body,
  )
}
