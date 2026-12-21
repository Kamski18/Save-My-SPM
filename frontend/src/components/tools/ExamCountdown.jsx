import { useState } from 'react'
import { CalendarClock, Plus, X } from 'lucide-react'
import ToolCard, { HIT } from './ToolCard'
import { daysUntil, parseDay } from '../../lib/assignments'
import { cleanDeadlines, newDeadline } from '../../lib/deadlines'
import { dateLocale, useT } from '../../lib/i18n'

// Every date the student is counting down to, closest first. The closest one
// still to come is drawn large; the rest are a list with their days left.
export default function ExamCountdown({ deadlines, setDeadlines, today }) {
  const { t, lang } = useT()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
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
      onClick={() => remove(item.id)}
      aria-label={t('deadline_remove', { name: item.title })}
      className={`tap ${HIT} grid h-8 w-8 shrink-0 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 hover:text-doodle-red dark:text-paper/50 dark:hover:bg-white/10`}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  )

  return (
    <ToolCard id="countdown" icon={CalendarClock} tint="bg-highlight-green" title={t('dash_tabCountdown')}>
      {next ? (
        <div data-testid="deadline-next" className="mt-4 flex items-end gap-3">
          <span className="font-hand text-[5.5rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper">
            {daysUntil(next.date, today)}
          </span>
          <span className="mb-1 min-w-0 flex-1 font-print text-[17px] leading-6 text-graphite-soft dark:text-paper/65">
            {t(daysUntil(next.date, today) === 1 ? 'deadline_dayTo' : 'deadline_daysTo', { name: next.title })}
            <span className="block small-print">{format(next.date)}</span>
          </span>
          {removeButton(next)}
        </div>
      ) : (
        <p className="mt-4 small-print">{t('deadline_none')}</p>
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
                  <span className="block truncate font-print text-[17px] text-graphite dark:text-paper">{item.title}</span>
                  <span className="block small-print">{days < 0 ? t('deadline_past') : format(item.date)}</span>
                </span>
                {removeButton(item)}
              </li>
            )
          })}
        </ul>
      )}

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
        <button type="submit" disabled={!title.trim() || !date} className="tap btn btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('add')}
        </button>
      </form>
    </ToolCard>
  )
}
