import { useState } from 'react'
import { CalendarClock, CalendarRange, Check, Plus, X } from 'lucide-react'
import ToolCard, { HIT } from './ToolCard'
import ExamPlanner from './ExamPlanner'
import JanuaryPapers from './JanuaryPapers'
import { daysUntil, parseDay } from '../../lib/assignments'
import { cleanDeadlines, newDeadline } from '../../lib/deadlines'
import { isJanuary, januaryPapers, withJanuary } from '../../lib/january'
import { dateLocale, useT } from '../../lib/i18n'
import { oneTap } from '../../lib/one-tap'

// Every date the student is counting down to, closest first. The closest one
// still to come is drawn large; the rest are a list with their days left. Each
// one still to come can fill the plan up to that day.
export default function ExamCountdown({ deadlines, setDeadlines, today, plan, added, onPlan, onUndo }) {
  const { t, lang } = useT()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [planning, setPlanning] = useState(null)
  // Ticking the papers moved to January; null when that is closed.
  const [january, setJanuary] = useState(null)
  const sitting = deadlines.filter(isJanuary).map((item) => item.id)
  const sorted = cleanDeadlines(deadlines)
  const upcoming = sorted.filter((item) => item.date >= today)
  const past = sorted.filter((item) => item.date < today)
  const [next, ...rest] = upcoming
  const format = (day) => parseDay(day).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short', year: 'numeric' })

  function add(event) {
    event.preventDefault()
    const item = newDeadline(title, date)
    if (!item) return
    setDeadlines((list) => cleanDeadlines([...list, item]))
    setTitle('')
    setDate('')
  }

  const remove = (id) => setDeadlines((list) => list.filter((item) => item.id !== id))
  const removeButton = (item) => (
    <button
      type="button"
      onClick={(event) => {
        oneTap(event)
        remove(item.id)
      }}
      aria-label={t('deadline_remove', { name: item.title })}
      className={`tap ${HIT} grid h-8 w-8 shrink-0 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 hover:text-doodle-red dark:text-paper/50 dark:hover:bg-white/10`}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  )

  if (planning) {
    return (
      <ToolCard id="countdown" icon={CalendarRange} tint="bg-highlight-green" title={t('flow_examPlanFor', { name: planning.title })}>
        <ExamPlanner
          deadline={planning}
          today={today}
          plan={plan}
          onBack={() => setPlanning(null)}
          onAdd={(items) => {
            onPlan(items)
            setPlanning(null)
          }}
        />
      </ToolCard>
    )
  }

  return (
    <ToolCard id="countdown" icon={CalendarClock} tint="bg-highlight-green" title={t('dash_tabCountdown')}>
      {next ? (
        <div data-testid="deadline-next" className="mt-4 flex items-end gap-4">
          <span className="shrink-0 pr-1 font-hand text-[4.4rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper sm:text-[5.5rem]">
            {daysUntil(next.date, today)}
          </span>
          <span className="mb-1 min-w-0 flex-1 break-words font-print text-[17px] leading-6 text-graphite-soft dark:text-paper/65">
            {t(daysUntil(next.date, today) === 1 ? 'deadline_dayTo' : 'deadline_daysTo', { name: next.title })}
            <span className="block small-print">{format(next.date)}</span>
          </span>
          {removeButton(next)}
        </div>
      ) : (
        <p className="mt-4 small-print">{t('deadline_none')}</p>
      )}

      {added ? (
        <div role="status" className="mt-4 flex items-center gap-2 rounded-xl border-2 border-graphite bg-highlight-green px-3 py-1 font-print text-[16.5px] text-graphite">
          <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
          <span className="min-w-0 flex-1">{t('flow_examAdded', { n: added.length })}</span>
          <button type="button" onClick={onUndo} data-testid="exam-undo" className="tap min-h-11 shrink-0 px-2 underline underline-offset-4">
            {t('task_undo')}
          </button>
        </div>
      ) : null}
      {next && (
        <button type="button" onClick={() => setPlanning(next)} data-testid="exam-plan" className="tap btn btn-primary mt-4 w-full">
          <CalendarRange className="h-5 w-5" aria-hidden="true" />
          {t('flow_examPlan')}
        </button>
      )}

      {rest.length + past.length > 0 && (
        <ul className="mt-4 grid gap-1.5 border-t-2 border-graphite/10 pt-3 dark:border-paper/10">
          {[...rest, ...past].map((item) => {
            const days = daysUntil(item.date, today)
            return (
              <li key={item.id} className={`flex items-center gap-3 ${days < 0 ? 'opacity-50' : ''}`}>
                <span className="w-14 shrink-0 text-right font-hand text-[1.9rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">
                  {days < 0 ? '—' : days}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words pb-0.5 font-print text-[17px] text-graphite dark:text-paper">{item.title}</span>
                  <span className="block small-print">{days < 0 ? t('deadline_past') : format(item.date)}</span>
                </span>
                {days > 0 && (
                  <button
                    type="button"
                    onClick={() => setPlanning(item)}
                    aria-label={t('flow_examPlanFor', { name: item.title })}
                    title={t('flow_examPlanFor', { name: item.title })}
                    className={`tap ${HIT} grid h-9 w-9 shrink-0 place-items-center rounded-lg text-graphite-soft hover:bg-highlight-yellow hover:text-graphite dark:text-paper/65 dark:hover:text-graphite`}
                  >
                    <CalendarRange className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                {removeButton(item)}
              </li>
            )
          })}
        </ul>
      )}

      {januaryPapers(today).length > 0 &&
        (january ? (
          <div className="mt-4 rounded-xl border-2 border-graphite/15 p-3 dark:border-paper/15">
            <JanuaryPapers today={today} value={january} onChange={setJanuary} />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="january-save"
                disabled={!january.length && !sitting.length}
                onClick={(event) => {
                  oneTap(event)
                  setDeadlines((list) => withJanuary(list, january, { t, lang }))
                  setJanuary(null)
                }}
                className="tap btn btn-primary disabled:opacity-50"
              >
                {t('jan_save')}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  oneTap(event)
                  setJanuary(null)
                }}
                className="tap btn btn-quiet"
              >
                {t('jan_cancel')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            data-testid="january-open"
            onClick={(event) => {
              oneTap(event)
              setJanuary(sitting)
            }}
            className="tap btn btn-quiet mt-4 w-full"
          >
            {t(sitting.length ? 'jan_edit' : 'jan_open')}
          </button>
        ))}

      <form onSubmit={add} className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t('deadline_namePlaceholder')}
          aria-label={t('deadline_name')}
          maxLength={80}
          className="field"
        />
        <input
          type="date"
          value={date}
          min={today}
          onChange={(event) => setDate(event.target.value)}
          aria-label={t('deadline_date')}
          className="field sm:!w-40"
        />
        <button type="submit" disabled={!title.trim() || !date} className="tap btn btn-quiet">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('add')}
        </button>
      </form>
    </ToolCard>
  )
}
