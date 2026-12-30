import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Check, ChevronLeft, ChevronRight, Clock, Trash2, X } from 'lucide-react'
import { HIT } from './ToolCard'
import { BusyBlocks } from './DayEditor'
import { weekdayOf } from '../../lib/timetable'
import { addDays, minutesOf, newAssignment, parseDay, timeOf, toggleDone } from '../../lib/assignments'
import { subjectId } from '../../lib/subject-name'
import { subjectLook } from '../../lib/subject-looks'
import { dateLocale, useT } from '../../lib/i18n'

// The plan as a week of hours, the way Google Calendar shows one. Click an
// empty hour to add something there, drag a block to move it to another time
// or day, drag its bottom edge to make it longer, and drag something from the
// all-day row into an hour to give it a time. A phone shows three days.

const HOUR = 52 // pixels per hour
const SNAP = 15 // minutes
const HOLD = 260 // how long a finger rests on a block before it can be dragged
const FIRST_HOUR = 7 // where the grid opens scrolled to
const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240]

function useDayCount() {
  const query = '(min-width: 768px)'
  const [wide, setWide] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const onChange = () => setWide(list.matches)
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }, [])
  return wide ? 7 : 3
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  return now
}

const snap = (minutes) => Math.round(minutes / SNAP) * SNAP

// Blocks that overlap share their column side by side.
function lanesOf(items) {
  const sorted = [...items].sort((a, b) => minutesOf(a.start) - minutesOf(b.start) || b.minutes - a.minutes)
  const placed = []
  let cluster = []
  let clusterEnd = -1
  const close = () => {
    const lanes = Math.max(...cluster.map((row) => row.lane)) + 1
    cluster.forEach((row) => placed.push({ ...row, lanes }))
    cluster = []
  }
  for (const item of sorted) {
    const start = minutesOf(item.start)
    const end = start + item.minutes
    if (cluster.length && start >= clusterEnd) close()
    const taken = new Set(cluster.filter((row) => row.end > start).map((row) => row.lane))
    let lane = 0
    while (taken.has(lane)) lane += 1
    cluster.push({ item, lane, end })
    clusterEnd = Math.max(clusterEnd, end)
  }
  if (cluster.length) close()
  return placed
}

function tint(subject) {
  const { color } = subjectLook(subjectId(subject))
  return color
}

export default function WeekPlanner({ items, setItems, today, deadlines, selected, onSelect, timetable }) {
  const { t, lang } = useT()
  const locale = dateLocale(lang)
  const count = useDayCount()
  const now = useNow()
  const scrollRef = useRef(null)
  const gridRef = useRef(null)
  const allDayRef = useRef(null)
  const dragged = useRef(false)
  const [drag, setDrag] = useState(null)
  const [adding, setAdding] = useState(null) // { day, start }
  const [draft, setDraft] = useState('')
  const [editId, setEditId] = useState(null)

  // A week starts on Monday; on a phone the three days start at the chosen one.
  const first = count === 7 ? addDays(selected, -((parseDay(selected).getDay() + 6) % 7)) : selected
  const days = Array.from({ length: count }, (_, index) => addDays(first, index))
  const last = days[days.length - 1]

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = FIRST_HOUR * HOUR - 8
  }, [])

  const inRange = items.filter((item) => item.due >= first && item.due <= last)
  const timed = inRange.filter((item) => item.start)
  const allDay = inRange.filter((item) => !item.start)
  const editing = items.find((item) => item.id === editId) ?? null

  const update = (id, change) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...change } : item)))

  // Where the pointer is on the grid, as a day and a minute of that day.
  function pointAt(x, y) {
    const grid = gridRef.current.getBoundingClientRect()
    const column = Math.min(Math.max(Math.floor(((x - grid.left) / grid.width) * count), 0), count - 1)
    const minute = ((y - grid.top) / HOUR) * 60
    const allDayBox = allDayRef.current.getBoundingClientRect()
    const overAllDay = y < grid.top && y >= allDayBox.top - 4 && y <= allDayBox.bottom + 4
    const insideGrid = y >= scrollRef.current.getBoundingClientRect().top
    return { day: days[column], minute, overAllDay, insideGrid }
  }

  // A finger that moves at once is scrolling the day; one that rests on a block
  // first picks it up.
  function startDrag(event, item, mode) {
    if (event.button !== 0 || !event.isPrimary) return
    event.preventDefault()
    event.stopPropagation()
    const grid = gridRef.current.getBoundingClientRect()
    const grab = item.start && mode === 'move' ? event.clientY - grid.top - (minutesOf(item.start) / 60) * HOUR : 12
    const origin = { x: event.clientX, y: event.clientY }
    let moved = false
    let target = null
    let held = event.pointerType === 'mouse'
    const hold = setTimeout(() => {
      if (held) return
      held = true
      setDrag({ id: item.id, day: item.due, start: item.start, minutes: item.minutes })
    }, HOLD)
    const keepStill = (next) => held && next.preventDefault()
    const stop = () => {
      clearTimeout(hold)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('touchmove', keepStill)
      window.removeEventListener('contextmenu', keepStill)
      setDrag(null)
    }

    const onMove = (next) => {
      if (!held || next.pointerId !== event.pointerId) return
      if (!moved && Math.hypot(next.clientX - origin.x, next.clientY - origin.y) < 5) return
      moved = true
      const point = pointAt(next.clientX, next.clientY)
      if (mode === 'resize') {
        const end = snap(point.minute)
        target = { day: item.due, start: item.start, minutes: Math.min(Math.max(end - minutesOf(item.start), SNAP), 24 * 60 - minutesOf(item.start)) }
      } else if (point.overAllDay) {
        target = { day: point.day, start: '', minutes: item.minutes }
      } else if (point.insideGrid) {
        const start = snap(point.minute - (grab / HOUR) * 60)
        target = { day: point.day, start: timeOf(Math.min(start, 24 * 60 - SNAP)), minutes: item.minutes }
      }
      setDrag(target ? { id: item.id, ...target } : null)
    }
    const onUp = (next) => {
      if (next.pointerId !== event.pointerId) return
      stop()
      if (!moved) {
        setEditId((current) => (current === item.id ? null : item.id))
        return
      }
      // Letting go over the same day also counts as a click on it, which is not
      // a wish to add something there.
      dragged.current = true
      setTimeout(() => {
        dragged.current = false
      })
      if (target) update(item.id, { due: target.day, start: target.start, minutes: target.minutes })
    }
    const onCancel = (next) => next.pointerId === event.pointerId && stop()
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('touchmove', keepStill, { passive: false })
    window.addEventListener('contextmenu', keepStill)
  }

  function startAdd(event, day) {
    if (dragged.current || event.target !== event.currentTarget) return
    const box = event.currentTarget.getBoundingClientRect()
    const start = Math.min(Math.floor((((event.clientY - box.top) / HOUR) * 60) / 30) * 30, 23 * 60)
    setAdding({ day, start: timeOf(start) })
    setDraft('')
    setEditId(null)
  }

  function saveAdd(event) {
    event?.preventDefault()
    if (draft.trim()) {
      setItems((list) => [...list, newAssignment({ title: draft, due: adding.day, start: adding.start, minutes: 60, kind: 'revision' })])
    }
    setAdding(null)
    setDraft('')
  }

  const rangeLabel =
    parseDay(first).getMonth() === parseDay(last).getMonth()
      ? `${parseDay(first).getDate()} – ${parseDay(last).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}`
      : `${parseDay(first).toLocaleDateString(locale, { day: 'numeric', month: 'short' })} – ${parseDay(last).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}`
  const timeLabel = (minutes) =>
    new Date(2024, 0, 1, Math.floor(minutes / 60), minutes % 60).toLocaleTimeString(locale, { hour: 'numeric', minute: minutes % 60 ? '2-digit' : undefined, hour12: true })
  const columns = `3.5rem repeat(${count}, minmax(0, 1fr))`
  const nowMinute = now.getHours() * 60 + now.getMinutes()

  return (
    <div className="mt-4" data-testid="week-planner">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onSelect(today)} className="tap btn btn-sm btn-quiet">
          {t('plan_today')}
        </button>
        <button type="button" onClick={() => onSelect(addDays(selected, -count))} aria-label={t('week_previous')} className="tap btn btn-sm btn-quiet w-10 !px-0">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onSelect(addDays(selected, count))} aria-label={t('week_next')} className="tap btn btn-sm btn-quiet w-10 !px-0">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <h3 className="title-card ml-1" aria-live="polite">
          {rangeLabel}
        </h3>
        <p className="ml-auto small-print max-md:hidden">{t('week_hint')}</p>
      </div>

      <div className="relative mt-3 overflow-hidden rounded-xl border-2 border-graphite/15 dark:border-paper/15">
        {/* Day names */}
        <div className="grid border-b-2 border-graphite/10 dark:border-paper/10" style={{ gridTemplateColumns: columns }}>
          <span />
          {days.map((day) => {
            const date = parseDay(day)
            const isToday = day === today
            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelect(day)}
                className="tap grid justify-items-center gap-0.5 border-l border-graphite/10 py-2 dark:border-paper/10"
              >
                <span className={`font-print text-[13px] uppercase tracking-wide ${isToday ? 'text-[#2C62B5] dark:text-[#8FB6EE]' : 'text-graphite-muted dark:text-paper/55'}`}>
                  {date.toLocaleDateString(locale, { weekday: 'short' })}
                </span>
                <span
                  className={`grid h-10 w-10 place-items-center rounded-full font-hand text-[1.6rem] font-bold leading-none ${
                    isToday ? 'bg-doodle-blue text-paper' : 'text-graphite dark:text-paper'
                  }`}
                >
                  {date.getDate()}
                </span>
              </button>
            )
          })}
        </div>

        {/* All day: deadlines and plans with no time yet */}
        <div
          ref={allDayRef}
          className={`grid border-b-2 border-graphite/10 dark:border-paper/10 ${drag && !drag.start ? 'bg-highlight-yellow/40' : ''}`}
          style={{ gridTemplateColumns: columns }}
        >
          <span className="self-center pr-1.5 text-right font-print text-[12px] leading-4 text-graphite-muted dark:text-paper/50">
            {t('week_allDay')}
          </span>
          {days.map((day) => (
            <div key={day} className="grid min-h-10 content-start gap-1 border-l border-graphite/10 p-1 dark:border-paper/10">
              {deadlines
                .filter((item) => item.date === day)
                .map((item) => (
                  <span key={item.id} className="truncate rounded-md bg-highlight-green px-1.5 py-0.5 font-print text-[13.5px] leading-5 text-graphite">
                    {item.title}
                  </span>
                ))}
              {allDay
                .filter((item) => item.due === day)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onPointerDown={(event) => startDrag(event, item, 'move')}
                    onKeyDown={(event) => event.key === 'Enter' && setEditId(item.id)}
                    title={t('week_dragHint')}
                    className={`tap cursor-grab select-none truncate rounded-md px-1.5 py-0.5 text-left font-print text-[13.5px] leading-5 text-paper active:cursor-grabbing ${
                      item.done ? 'line-through opacity-50' : ''
                    } ${drag?.id === item.id ? 'opacity-40' : ''}`}
                    style={{ background: tint(item.subject) }}
                  >
                    {item.title}
                  </button>
                ))}
            </div>
          ))}
        </div>

        {/* Hours */}
        <div ref={scrollRef} data-lenis-prevent className="max-h-[min(64dvh,40rem)] overflow-y-auto overscroll-contain [scrollbar-width:thin] dark:[color-scheme:dark]">
          <div className="grid" style={{ gridTemplateColumns: columns }}>
            <div className="relative" style={{ height: HOUR * 24 }} aria-hidden="true">
              {Array.from({ length: 23 }, (_, index) => (
                <span
                  key={index}
                  className="absolute right-1.5 -translate-y-1/2 font-print text-[12px] text-graphite-muted dark:text-paper/50"
                  style={{ top: (index + 1) * HOUR }}
                >
                  {timeLabel((index + 1) * 60)}
                </span>
              ))}
            </div>
            <div ref={gridRef} className="relative grid" style={{ gridColumn: '2 / -1', gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`, height: HOUR * 24 }}>
              {days.map((day) => (
                <div
                  key={day}
                  data-testid="week-column"
                  onClick={(event) => startAdd(event, day)}
                  className="relative cursor-cell border-l border-graphite/10 dark:border-paper/10"
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${HOUR - 1}px, rgb(148 163 184 / 0.28) ${HOUR - 1}px ${HOUR}px)`,
                  }}
                >
                  {timetable && <BusyBlocks timetable={timetable} weekday={weekdayOf(day)} hour={HOUR} />}
                  {day === today && (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-doodle-red" style={{ top: (nowMinute / 60) * HOUR }}>
                      <span className="absolute -left-1.5 -top-[5px] h-3 w-3 rounded-full bg-doodle-red" />
                    </span>
                  )}

                  {lanesOf(timed.filter((item) => item.due === day)).map(({ item, lane, lanes }) => {
                    const start = minutesOf(item.start)
                    const short = item.minutes < 45
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        data-testid="week-block"
                        onPointerDown={(event) => startDrag(event, item, 'move')}
                        onKeyDown={(event) => event.key === 'Enter' && setEditId(item.id)}
                        aria-label={`${item.title}, ${timeLabel(start)} – ${timeLabel(start + item.minutes)}`}
                        className={`group absolute z-[5] cursor-grab select-none overflow-hidden rounded-lg border-2 border-paper px-1.5 text-paper shadow-note active:cursor-grabbing dark:border-surface-dark ${
                          item.done ? 'opacity-55' : ''
                        } ${drag?.id === item.id ? 'opacity-30' : ''} ${editId === item.id ? 'ring-2 ring-graphite dark:ring-paper' : ''}`}
                        style={{
                          top: (start / 60) * HOUR,
                          height: Math.max((item.minutes / 60) * HOUR, 20),
                          left: `calc(${(lane / lanes) * 100}% + 1px)`,
                          width: `calc(${100 / lanes}% - 3px)`,
                          background: tint(item.subject),
                        }}
                      >
                        <span className={`block truncate font-print text-[14px] leading-5 ${item.done ? 'line-through' : ''} ${short ? '' : 'pt-0.5'}`}>
                          {item.title}
                        </span>
                        {!short && (
                          <span className="block truncate font-print text-[12px] leading-4 opacity-85">
                            {timeLabel(start)} – {timeLabel(start + item.minutes)}
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          onPointerDown={(event) => startDrag(event, item, 'resize')}
                          className="absolute inset-x-0 bottom-0 h-2.5 cursor-ns-resize"
                        >
                          <span className="mx-auto mt-1 block h-1 w-6 rounded-full bg-paper/0 group-hover:bg-paper/70" />
                        </span>
                      </div>
                    )
                  })}

                  {drag?.start && drag.day === day && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0.5 z-20 rounded-lg border-2 border-dashed border-graphite bg-highlight-yellow/80 px-1.5 font-print text-[13px] text-graphite"
                      style={{ top: (minutesOf(drag.start) / 60) * HOUR, height: Math.max((drag.minutes / 60) * HOUR, 20) }}
                    >
                      {timeLabel(minutesOf(drag.start))} – {timeLabel(minutesOf(drag.start) + drag.minutes)}
                    </div>
                  )}

                  {adding?.day === day && (
                    <form
                      onSubmit={saveAdd}
                      className="absolute inset-x-0.5 z-30 rounded-lg border-2 border-graphite bg-paper p-1 shadow-lift dark:border-paper/50 dark:bg-surface-dark"
                      style={{ top: (minutesOf(adding.start) / 60) * HOUR, minHeight: HOUR }}
                    >
                      <span className="block px-1 font-print text-[12px] text-graphite-muted dark:text-paper/55">
                        {timeLabel(minutesOf(adding.start))} – {timeLabel(minutesOf(adding.start) + 60)}
                      </span>
                      <input
                        autoFocus
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onBlur={() => saveAdd()}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape') {
                            event.preventDefault()
                            setAdding(null)
                          }
                        }}
                        placeholder={t('week_addPlaceholder')}
                        aria-label={t('tools_newTask')}
                        maxLength={140}
                        className="w-full rounded bg-transparent px-1 font-print text-[15px] outline-none"
                      />
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {editing && (
          <EditPanel
            item={editing}
            today={today}
            onChange={(change) => update(editing.id, change)}
            onToggle={() => setItems((list) => list.map((item) => (item.id === editing.id ? toggleDone(item, today) : item)))}
            onDelete={() => {
              setItems((list) => list.filter((item) => item.id !== editing.id))
              setEditId(null)
            }}
            onClose={() => setEditId(null)}
            timeLabel={timeLabel}
          />
        )}
      </div>
    </div>
  )
}

// What a block can do once clicked: tick it off, open it, change its day, time
// and length, or delete it.
function EditPanel({ item, onChange, onToggle, onDelete, onClose, timeLabel }) {
  const { t } = useT()
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    // Before the board hears it, which would close the whole calendar.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div
      data-testid="week-edit"
      className="absolute bottom-3 right-3 z-40 w-[min(22rem,calc(100%-1.5rem))] rounded-2xl border-2 border-graphite bg-paper p-4 shadow-lift dark:border-paper/40 dark:bg-surface-dark"
    >
      <div className="flex items-start gap-2.5">
        <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded" style={{ background: tint(item.subject) }} />
        <p className={`min-w-0 flex-1 break-words font-print text-[18px] leading-6 text-graphite dark:text-paper ${item.done ? 'line-through opacity-60' : ''}`}>
          {item.title}
        </p>
        <button type="button" onClick={onClose} aria-label={t('dash_close')} className={`tap ${HIT} grid h-7 w-7 shrink-0 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 dark:text-paper/55`}>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2">
        <label className="small-print">
          {t('task_due')}
          <input type="date" value={item.due} onChange={(event) => event.target.value && onChange({ due: event.target.value })} className="mt-1 field" />
        </label>
        <label className="small-print">
          {t('week_time')}
          <input
            type="time"
            step={900}
            value={item.start}
            onChange={(event) => onChange({ start: event.target.value })}
            // Snapped only once it is typed: doing it earlier turned the 4 of 2:45 into 2:00.
            onBlur={() => item.start && onChange({ start: timeOf(snap(minutesOf(item.start))) })}
            className="mt-1 field"
          />
        </label>
      </div>
      {item.start && (
        <label className="mt-2 block small-print">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {t('week_length')}
          </span>
          <select value={item.minutes} onChange={(event) => onChange({ minutes: Number(event.target.value) })} className="mt-1 field">
            {[...new Set([...DURATIONS, item.minutes])]
              .sort((a, b) => a - b)
              .map((minutes) => (
                <option key={minutes} value={minutes}>
                  {timeLabel(minutesOf(item.start))} – {timeLabel(minutesOf(item.start) + minutes)} ({minutes >= 60 ? `${minutes / 60} h` : `${minutes} min`})
                </option>
              ))}
          </select>
        </label>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onToggle} aria-pressed={item.done} className={`tap btn btn-sm ${item.done ? 'btn-quiet' : 'btn-primary'}`}>
          <Check className="h-4 w-4" aria-hidden="true" />
          {t(item.done ? 'week_undone' : 'week_done')}
        </button>
        {item.to && (
          <Link to={item.to} className="tap btn btn-sm btn-quiet">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {t('open')}
          </Link>
        )}
        <button type="button" onClick={onDelete} className="tap btn btn-sm btn-quiet btn-danger ml-auto">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('delete')}
        </button>
      </div>
    </div>
  )
}

