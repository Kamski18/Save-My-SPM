import { useContext, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import ToolCard, { CardContext, HIT } from './ToolCard'
import WeekPlanner from './WeekPlanner'
import BookCover from '../ui/subject-art'
import { dayKey, newAssignment, parseDay } from '../../lib/assignments'
import { isSubject, subjectId } from '../../lib/subject-name'
import { subjectLook } from '../../lib/subject-looks'
import { dateLocale, useT } from '../../lib/i18n'
import { oneTap } from '../../lib/one-tap'

// 1 January 2024 was a Monday, so these seven days name the columns.
const WEEK = Array.from({ length: 7 }, (_, index) => new Date(2024, 0, index + 1))

// The plan as a month. Each thing due is a pip in its subject's colour, filled
// until it is ticked off. Picking a day shows its list and adds to it.
export default function DeskCalendar({ summary, items, setItems, today, deadlines = [], onToggle, selected, onSelect, timetable }) {
  const { t, lang } = useT()
  const expanded = Boolean(useContext(CardContext)?.expanded)
  const [view, setView] = useState('week')
  const locale = dateLocale(lang)
  const [cursor, setCursor] = useState(() => {
    const date = parseDay(selected)
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })
  const [draft, setDraft] = useState('')
  const gridRef = useRef(null)
  const moveFocus = useRef(false)

  // Keep the month in view when a day is chosen from elsewhere on the page.
  useEffect(() => {
    const date = parseDay(selected)
    if (date.getMonth() !== cursor.getMonth() || date.getFullYear() !== cursor.getFullYear()) {
      setCursor(new Date(date.getFullYear(), date.getMonth(), 1))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  useEffect(() => {
    if (!moveFocus.current) return
    // The month may still be catching up with the chosen day; try again then.
    const cell = gridRef.current?.querySelector(`[data-day="${selected}"]`)
    if (!cell) return
    moveFocus.current = false
    cell.focus()
  }, [selected, cursor])

  // Arrow keys walk the month (left/right by a day, up/down by a week).
  function onGridKeyDown(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!step) return
    event.preventDefault()
    const current = parseDay(selected)
    moveFocus.current = true
    onSelect(dayKey(new Date(current.getFullYear(), current.getMonth(), current.getDate() + step)))
  }

  function shiftMonth(step) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + step, 1)
    const daysInNext = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
    setCursor(next)
    onSelect(dayKey(new Date(next.getFullYear(), next.getMonth(), Math.min(parseDay(selected).getDate(), daysInNext))))
  }

  function add(event) {
    event.preventDefault()
    if (!draft.trim()) return
    setItems((list) => [...list, newAssignment({ title: draft, due: selected, kind: 'revision' })])
    setDraft('')
  }

  const byDay = {}
  for (const item of items) {
    if (item.due) (byDay[item.due] ??= []).push(item)
  }

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()
  const monthLabel = cursor.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  const selectedLabel = parseDay(selected).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const dayItems = byDay[selected] ?? []
  const deadlinesOn = (key) => deadlines.filter((item) => item.date === key)

  const viewSwitch = expanded && (
    <div className="seg" role="group" aria-label={t('dash_tabCalendar')}>
      <button type="button" className="tap" onClick={() => setView('week')} aria-pressed={view === 'week'}>
        {t('week_week')}
      </button>
      <button type="button" className="tap" onClick={() => setView('month')} aria-pressed={view === 'month'}>
        {t('week_month')}
      </button>
    </div>
  )

  if (expanded && view === 'week') {
    return (
      <ToolCard id="calendar" icon={CalendarDays} tint="bg-highlight-green" title={t('dash_tabCalendar')} summary={summary} action={viewSwitch}>
        <WeekPlanner timetable={timetable} items={items} setItems={setItems} today={today} deadlines={deadlines} selected={selected} onSelect={onSelect} />
      </ToolCard>
    )
  }

  return (
    <ToolCard id="calendar" icon={CalendarDays} tint="bg-highlight-green" title={t('dash_tabCalendar')} summary={summary} action={viewSwitch}>
      <div className="mt-4 grid gap-5 [@container(min-width:640px)]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label={t('tools_prevMonth')} className="tap btn btn-sm btn-quiet w-10 !px-0">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelect(today)}
              title={t('tools_jumpToday')}
              aria-label={`${monthLabel}. ${t('tools_jumpToday')}`}
              className="tap title-card min-h-10 rounded-lg px-2 hover:underline"
            >
              {monthLabel}
            </button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label={t('tools_nextMonth')} className="tap btn btn-sm btn-quiet w-10 !px-0">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={gridRef}
            role="group"
            aria-label={t('tools_calendar', { month: monthLabel })}
            onKeyDown={onGridKeyDown}
            className="mt-3 grid grid-cols-7 gap-1"
          >
            {WEEK.map((date) => (
              <div key={date.getDate()} className="pb-1 text-center small-print" aria-hidden="true">
                {date.toLocaleDateString(locale, { weekday: 'narrow' })}
              </div>
            ))}
            {Array.from({ length: startOffset }, (_, index) => (
              <div key={`lead-${index}`} aria-hidden="true" />
            ))}
            {Array.from({ length: dayCount }, (_, index) => {
              const date = new Date(year, month, index + 1)
              const key = dayKey(date)
              const list = byDay[key] ?? []
              const open = list.filter((item) => !item.done).length
              const isSelected = key === selected
              const isExam = deadlinesOn(key).length > 0
              const parts = [
                date.toLocaleDateString(locale, { day: 'numeric', month: 'long' }),
                open ? t('task_open', { n: open }) : '',
                ...deadlinesOn(key).map((item) => item.title),
              ].filter(Boolean)
              return (
                <button
                  key={key}
                  type="button"
                  data-day={key}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelect(key)}
                  aria-pressed={isSelected}
                  aria-current={key === today ? 'date' : undefined}
                  aria-label={parts.join(', ')}
                  className={[
                    'tap relative flex h-12 flex-col items-center rounded-lg border-2 pt-1.5 font-print text-[17px] leading-none transition-colors sm:h-14 sm:pt-2',
                    isSelected
                      ? 'border-graphite bg-highlight-yellow text-graphite dark:border-paper/60'
                      : key === today
                        ? 'border-graphite/50 text-graphite dark:border-paper/50 dark:text-paper'
                        : 'border-transparent text-graphite/80 hover:border-graphite/25 dark:text-paper/75 dark:hover:border-paper/25',
                    isExam && !isSelected ? '!bg-highlight-green !text-graphite' : '',
                  ].join(' ')}
                >
                  {index + 1}
                  <span aria-hidden="true" className="mt-1.5 flex gap-0.5">
                    {list.slice(0, 4).map((item) => {
                      const { color } = subjectLook(subjectId(item.subject))
                      return (
                        <span
                          key={item.id}
                          className="h-2 w-2 rounded-full border-2"
                          style={{ borderColor: color, background: item.done ? 'transparent' : color }}
                        />
                      )
                    })}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <h3 className="title-card">{selectedLabel}</h3>
          {deadlinesOn(selected).map((item) => (
            <p key={item.id} className="mt-1.5 w-fit max-w-full break-words rounded-md bg-highlight-green px-2 py-0.5 font-print text-[15px] text-graphite">
              {item.title}
            </p>
          ))}

          {dayItems.length > 0 && (
            <ul className="mt-3 grid grid-cols-1 gap-2.5">
              {dayItems.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={(event) => {
                      oneTap(event)
                      onToggle(item.id)
                    }}
                    aria-pressed={item.done}
                    aria-label={t(item.done ? 'todoMarkNotDone' : 'todoMarkDone', { task: item.title })}
                    className={`tap ${HIT} grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors ${
                      item.done
                        ? 'border-doodle-green bg-doodle-green text-paper'
                        : 'border-graphite hover:bg-highlight-green/50 dark:border-paper/45'
                    }`}
                  >
                    {item.done && <Check className="h-3.5 w-3.5" strokeWidth={4} aria-hidden="true" />}
                  </button>
                  {isSubject(item.subject) && <BookCover mini name={item.subject} className="w-6" />}
                  <span
                    className={`min-w-0 flex-1 break-words font-print text-[17px] leading-5 ${
                      item.done ? 'text-graphite/50 line-through dark:text-paper/45' : 'text-graphite dark:text-paper'
                    }`}
                  >
                    {item.start && <span className="mr-1.5 tabular-nums text-graphite-muted dark:text-paper/55">{item.start}</span>}
                    {item.title}
                  </span>
                  {item.to && (
                    <Link
                      to={item.to}
                      aria-label={t('task_openItem', { name: item.title })}
                      className="tap btn btn-sm btn-quiet w-10 !px-0"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={add} className="mt-3 flex gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('tools_taskPlaceholder')}
              aria-label={t('tools_newTask')}
              maxLength={140}
              className="field"
            />
            <button type="submit" aria-label={t('tools_addTask')} disabled={!draft.trim()} className="tap btn btn-primary w-11 !px-0">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </ToolCard>
  )
}
