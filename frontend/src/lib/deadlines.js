import { daysUntil } from './assignments.js'

// The dates a student is counting down to: their first SPM paper, a trial
// exam, a project hand-in. Kept in this browser. The single exam date the
// dashboard used to keep is carried over as the first one.
export const DEADLINES_KEY = 'sms-deadlines'
const DAY = /^\d{4}-\d{2}-\d{2}$/
// The deadline that stands for the exam itself: the one the site starts with,
// and the one the first-visit setup fills in.
export const EXAM_ID = 'deadline-exam'

export function cleanDeadlines(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((row) => row && typeof row.title === 'string' && row.title.trim() && DAY.test(row.date))
    .map((row, index) => ({
      id: typeof row.id === 'string' ? row.id : `deadline-${index}`,
      title: row.title.trim().slice(0, 80),
      date: row.date,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function newDeadline(title, date, now = Date.now()) {
  return cleanDeadlines([{ id: `deadline-${now}-${Math.random().toString(36).slice(2, 6)}`, title, date }])[0] ?? null
}

// The closest deadline that has not passed yet, with its days left.
export function nextDeadline(list, today) {
  const next = cleanDeadlines(list).find((item) => item.date >= today)
  return next ? { ...next, days: daysUntil(next.date, today) } : null
}

// The first visit after this change: the old exam date becomes a deadline.
export function fromOldExamDate(date, title) {
  return typeof date === 'string' && DAY.test(date) ? cleanDeadlines([{ id: EXAM_ID, title, date }]) : []
}

// The next 1 December, about when the written papers start. School runs from
// January to December, so SPM is always in the year after someone's Form 4 year,
// also in December, when this year's papers are over. Only a starting point: the
// date the student sets is the source of truth.
export function defaultExamDate(form = '', now = new Date()) {
  return examDay(form === 'form-4' ? now.getFullYear() + 1 : spmYears(now)[0])
}

export const examDay = (year) => `${year}-12-01`

// The SPM years someone in Form 4 or 5 can be sitting: this one until its first
// paper, and the next.
export function spmYears(now = new Date()) {
  // The day itself still counts: it is the first paper, not a year to go.
  const first = now.getFullYear() + (now < new Date(now.getFullYear(), 11, 2) ? 0 : 1)
  return [first, first + 1]
}

// The site's own name for that date follows the page's language; a name the
// student typed stays theirs.
const OWN_NAMES = ['first SPM paper', 'kertas SPM pertama']
export const deadlineName = (item, name) => (item && OWN_NAMES.includes(item.title) ? { ...item, title: name } : item)

export function withExamDate(list, date, title) {
  return cleanDeadlines([...list.filter((item) => item.id !== EXAM_ID), { id: EXAM_ID, title, date }])
}
