import { minutesOf, parseDay, timeOf } from './assignments.js'

// What a student's week already holds (school, tuition, sport) and when they go
// to bed, so that study can be put in the hours that are left. Kept in this
// browser. Days count from Monday, 0, to Sunday, 6.
export const TIMETABLE_KEY = 'sms-timetable'
export const BUSY_KINDS = ['school', 'tuition', 'sport', 'other']
export const STUDY_MINUTES = [30, 60, 120, 180]

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const MOST = 20
const REST = 30 // minutes to get home, eat or shower after something
const READY = 15 // minutes free before the next thing
const BREAK = 15 // minutes between two sessions
const EARLIEST = 8 * 60
const LATEST = 24 * 60

export const DEFAULT_TIMETABLE = {
  busy: [{ id: 'school', kind: 'school', name: '', days: [0, 1, 2, 3, 4], start: '07:30', end: '14:00' }],
  bed: '23:00',
  minutes: 60,
}

export const weekdayOf = (day) => (parseDay(day).getDay() + 6) % 7

// Whatever is stored, as something the page can trust.
export function cleanTimetable(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return DEFAULT_TIMETABLE
  const busy = (Array.isArray(value.busy) ? value.busy : [])
    .filter((row) => row && typeof row === 'object')
    .slice(0, MOST)
    .map((row, index) => ({
      id: typeof row.id === 'string' && row.id ? row.id : `busy-${index}`,
      kind: BUSY_KINDS.includes(row.kind) ? row.kind : 'other',
      name: typeof row.name === 'string' ? row.name.slice(0, 40) : '',
      days: [...new Set(Array.isArray(row.days) ? row.days : [])].filter((day) => Number.isInteger(day) && day >= 0 && day <= 6).sort(),
      start: TIME.test(row.start) ? row.start : '',
      end: TIME.test(row.end) ? row.end : '',
    }))
  return {
    busy,
    bed: TIME.test(value.bed) ? value.bed : DEFAULT_TIMETABLE.bed,
    minutes: STUDY_MINUTES.includes(value.minutes) ? value.minutes : DEFAULT_TIMETABLE.minutes,
  }
}

// A row counts once it has a day and ends after it starts.
export const badTimes = (row) => Boolean(row.start && row.end && row.end <= row.start)
export const countsAsBusy = (row) => Boolean(row.days.length && row.start && row.end && !badTimes(row))

export const busyOn = (timetable, weekday) =>
  timetable.busy
    .filter((row) => countsAsBusy(row) && row.days.includes(weekday))
    .map((row) => ({ ...row, from: minutesOf(row.start), to: minutesOf(row.end) }))
    .sort((a, b) => a.from - b.from)

// Bed after midnight still belongs to the evening before it.
export function bedMinute(bed) {
  const minute = minutesOf(bed)
  return minute < 12 * 60 ? LATEST : minute
}

// The hours that suit most students, tried in this order: after dinner first on
// a day with something on, the morning first on a free one.
const FULL_DAY = [20 * 60, 21 * 60 + 15, 16 * 60 + 30, 17 * 60 + 45]
const FREE_DAY = [10 * 60, 11 * 60 + 15, 16 * 60 + 30, 20 * 60]
const QUARTERS = Array.from({ length: (LATEST - EARLIEST) / 15 }, (_, index) => EARLIEST + index * 15)

// The study sessions for one weekday, none of them over something else, in the
// order of the day. `from` is the first minute that can still be used, for today.
export function slotsFor(timetable, weekday, from = 0) {
  const busy = busyOn(timetable, weekday)
  const bed = bedMinute(timetable.bed) - READY
  const taken = []
  const free = (start, minutes) =>
    start >= Math.max(from, EARLIEST) &&
    start + minutes <= bed &&
    busy.every((row) => start >= row.to + REST || start + minutes + READY <= row.from) &&
    taken.every((row) => start >= row.start + row.minutes + BREAK || start + minutes + BREAK <= row.start)
  const starts = [...(busy.length ? FULL_DAY : FREE_DAY), ...QUARTERS]

  let left = timetable.minutes
  while (left > 0) {
    let slot = null
    for (const minutes of left >= 60 ? [60, 30] : [30]) {
      const start = starts.find((minute) => free(minute, minutes))
      if (start != null) {
        slot = { start, minutes }
        break
      }
    }
    if (!slot) break
    taken.push(slot)
    left -= slot.minutes
  }
  return taken.sort((a, b) => a.start - b.start).map((slot) => ({ ...slot, time: timeOf(slot.start) }))
}
