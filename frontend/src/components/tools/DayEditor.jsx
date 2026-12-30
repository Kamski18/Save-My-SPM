import { useMemo } from 'react'
import { BookOpen, Dumbbell, Moon, Plus, School, Shapes, X } from 'lucide-react'
import { HIT } from './ToolCard'
import { useStoredState } from './storage'
import { badTimes, bedMinute, busyOn, cleanTimetable, countsAsBusy, DEFAULT_TIMETABLE, slotsFor, STUDY_MINUTES, TIMETABLE_KEY } from '../../lib/timetable'
import { addDays, minutesOf, parseDay } from '../../lib/assignments'
import { dateLocale, useT } from '../../lib/i18n'
import { oneTap } from '../../lib/one-tap'

const MONDAY = '2026-12-28'
const WEEK = [0, 1, 2, 3, 4, 5, 6]
const TOP = 6 * 60
const BOTTOM = 24 * 60
const HEIGHT = 176

const KINDS = {
  school: { icon: School, tint: 'bg-highlight-blue', start: '07:30', end: '14:00' },
  tuition: { icon: BookOpen, tint: 'bg-highlight-orange', start: '15:00', end: '17:00' },
  sport: { icon: Dumbbell, tint: 'bg-highlight-green', start: '17:00', end: '18:30' },
  other: { icon: Shapes, tint: 'bg-highlight-pink', start: '19:00', end: '20:00' },
}

export const useTimetable = () => useStoredState(TIMETABLE_KEY, null, cleanTimetable)

export function dayNames(lang, width) {
  return WEEK.map((index) => parseDay(addDays(MONDAY, index)).toLocaleDateString(dateLocale(lang), { weekday: width }))
}

export const busyName = (row, t) => row.name.trim() || t(`day_${row.kind}`)

// The week as seven columns from six in the morning to midnight: what is already
// on in its colours, and the study sessions that fit around it in yellow.
function WeekPicture({ value }) {
  const { t, lang } = useT()
  const names = dayNames(lang, 'short')
  const days = useMemo(() => WEEK.map((day) => ({ busy: busyOn(value, day), slots: slotsFor(value, day) })), [value])
  const y = (minute) => ((Math.min(Math.max(minute, TOP), BOTTOM) - TOP) / (BOTTOM - TOP)) * HEIGHT
  const box = (from, to) => ({ top: y(from), height: Math.max(y(to) - y(from), 0) })
  const hours = days.reduce((sum, day) => sum + day.slots.reduce((all, slot) => all + slot.minutes, 0), 0) / 60
  const bed = bedMinute(value.bed)

  return (
    <figure data-testid="week-picture">
      <div aria-hidden="true" className="grid grid-cols-[2.1rem_repeat(7,minmax(0,1fr))] gap-x-1 sm:gap-x-2">
        <span />
        {names.map((name, index) => (
          <span key={index} className="truncate pb-1 text-center small-print">
            {name}
          </span>
        ))}
        <div className="relative" style={{ height: HEIGHT }}>
          {[8, 12, 16, 20].map((hour) => (
            <span key={hour} className="absolute right-1 -translate-y-1/2 font-print text-[12.5px] tabular-nums text-graphite-muted dark:text-paper/55" style={{ top: y(hour * 60) }}>
              {hour}:00
            </span>
          ))}
        </div>
        {days.map(({ busy, slots }, index) => (
          <div key={index} className="relative overflow-hidden rounded-lg bg-graphite/5 dark:bg-white/5" style={{ height: HEIGHT }}>
            {bed < BOTTOM && <span className="absolute inset-x-0 bg-graphite/15 dark:bg-black/35" style={box(bed, BOTTOM)} />}
            {busy.map((row) => (
              <span key={row.id} className={`absolute inset-x-0 rounded-md opacity-90 ${KINDS[row.kind].tint}`} style={box(row.from, row.to)} />
            ))}
            {slots.map((slot) => (
              <span key={slot.start} data-slot className="absolute inset-x-0 rounded-md border-2 border-graphite bg-highlight-yellow" style={box(slot.start, slot.start + slot.minutes)} />
            ))}
          </div>
        ))}
      </div>
      <figcaption role="status" className="mt-2.5 flex items-center gap-2 font-print text-[16.5px] leading-6 text-graphite dark:text-paper">
        <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded border-2 border-graphite bg-highlight-yellow" />
        {hours ? t('day_total', { n: hours }) : t('day_noRoom')}
      </figcaption>
    </figure>
  )
}

function BusyRow({ row, onChange, onRemove }) {
  const { t, lang } = useT()
  const letters = dayNames(lang, 'narrow')
  const long = dayNames(lang, 'long')
  const { icon: Icon, tint } = KINDS[row.kind]
  const name = busyName(row, t)
  const wrong = badTimes(row)
  return (
    <li data-testid="busy-row" data-kind={row.kind} className="sheet-quiet grid gap-2.5 p-3">
      <div className="flex items-center gap-2.5">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-graphite text-graphite ${tint}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <input
          value={row.name}
          maxLength={40}
          onChange={(event) => onChange({ name: event.target.value })}
          placeholder={t(`day_${row.kind}`)}
          aria-label={t('day_name')}
          className="field min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={(event) => {
            oneTap(event)
            onRemove()
          }}
          aria-label={t('todoRemove', { task: name })}
          className={`tap ${HIT} grid h-9 w-9 shrink-0 place-items-center rounded-lg text-graphite-muted hover:text-doodle-red dark:text-paper/55`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div role="group" aria-label={t('day_days', { name })} className="grid min-w-0 flex-[1_1_17rem] grid-cols-7 gap-1">
          {letters.map((letter, index) => {
            const on = row.days.includes(index)
            return (
              <button
                key={index}
                type="button"
                aria-pressed={on}
                aria-label={long[index]}
                onClick={() => onChange({ days: on ? row.days.filter((day) => day !== index) : [...row.days, index].sort() })}
                className={`tap h-10 rounded-lg border-2 font-print text-[16px] ${
                  on ? `border-graphite text-graphite ${tint}` : 'border-graphite/20 text-graphite-soft hover:border-graphite/50 dark:border-paper/20 dark:text-paper/65'
                }`}
              >
                {letter}
              </button>
            )
          })}
        </div>
        <div className="flex min-w-0 flex-[1_1_15rem] items-center gap-2">
          <input type="time" value={row.start} onChange={(event) => onChange({ start: event.target.value })} aria-label={t('day_from', { name })} className="field min-w-0 flex-1 !px-2" />
          <span aria-hidden="true" className="small-print">–</span>
          <input type="time" value={row.end} aria-invalid={wrong || undefined} onChange={(event) => onChange({ end: event.target.value })} aria-label={t('day_to', { name })} className={`field min-w-0 flex-1 !px-2 ${wrong ? '!border-doodle-red' : ''}`} />
        </div>
      </div>
      {!countsAsBusy(row) && <p className={`font-print text-[15.5px] leading-5 ${wrong ? 'bad' : 'text-graphite-soft dark:text-paper/70'}`}>{t(wrong ? 'day_wrong' : row.days.length ? 'day_noTime' : 'day_noDay')}</p>}
    </li>
  )
}

// What the student's week looks like: school, tuition and whatever else is on,
// bedtime, and how long they want to study on a day.
export default function DayEditor({ value = DEFAULT_TIMETABLE, onChange }) {
  const { t } = useT()
  const set = (change) => onChange({ ...value, ...change })
  const setRow = (id, change) => set({ busy: value.busy.map((row) => (row.id === id ? { ...row, ...change } : row)) })
  const add = (kind) => {
    const { start, end } = KINDS[kind]
    set({ busy: [...value.busy, { id: `busy-${Date.now()}`, kind, name: '', days: kind === 'school' ? [0, 1, 2, 3, 4] : [], start, end }] })
  }
  const offered = Object.keys(KINDS).filter((kind) => kind !== 'school' || !value.busy.some((row) => row.kind === 'school'))

  return (
    // Side by side by the room it has: the page is wide, the pop-up panel is not.
    <div className="[container-type:inline-size]">
      <div className="grid grid-cols-1 gap-5 [@container(min-width:820px)]:grid-cols-2 [@container(min-width:820px)]:items-start [@container(min-width:820px)]:gap-8">
      <div className="grid gap-4">
        <WeekPicture value={value} />
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <div className="min-w-0">
            <span id="study-minutes" className="mb-1 block small-print">{t('day_minutes')}</span>
            <div className="seg" role="group" aria-labelledby="study-minutes">
              {STUDY_MINUTES.map((minutes) => (
                <button key={minutes} type="button" className="tap" data-testid={`study-${minutes}`} aria-pressed={value.minutes === minutes} onClick={() => set({ minutes })}>
                  {minutes < 60 ? t('day_min', { n: minutes }) : t('day_hour', { n: minutes / 60 })}
                </button>
              ))}
            </div>
          </div>
          <label className="small-print">
            <span className="mb-1 flex items-center gap-1.5">
              <Moon className="h-4 w-4" aria-hidden="true" />
              {t('day_bed')}
            </span>
            <input type="time" value={value.bed} onChange={(event) => event.target.value && set({ bed: event.target.value })} className="field !w-36" />
          </label>
        </div>
      </div>
      <div>
        <ul className="grid gap-2.5">
          {value.busy.map((row) => (
            <BusyRow key={row.id} row={row} onChange={(change) => setRow(row.id, change)} onRemove={() => set({ busy: value.busy.filter((item) => item.id !== row.id) })} />
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          {offered.map((kind) => (
            <button key={kind} type="button" data-testid={`add-${kind}`} disabled={value.busy.length >= 20} onClick={() => add(kind)} className="tap btn btn-sm btn-quiet">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t(`day_${kind}`)}
            </button>
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}

// What is on, behind the plan in the week calendar.
export function BusyBlocks({ timetable, weekday, hour }) {
  const { t } = useT()
  return busyOn(timetable, weekday).map((row) => (
    <span
      key={row.id}
      aria-hidden="true"
      data-testid="busy-block"
      className="pointer-events-none absolute inset-x-0.5 overflow-hidden rounded-lg"
      style={{ top: (minutesOf(row.start) / 60) * hour, height: ((row.to - row.from) / 60) * hour }}
    >
      <span className={`absolute inset-0 opacity-60 dark:opacity-35 ${KINDS[row.kind].tint}`} />
      <span className="relative block truncate px-1.5 pt-0.5 font-print text-[13px] leading-5 text-graphite dark:text-paper">{busyName(row, t)}</span>
    </span>
  ))
}
