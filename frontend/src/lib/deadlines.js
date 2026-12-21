import { daysUntil } from './assignments.js'

// The dates a student is counting down to: their first SPM paper, a trial
// exam, a project hand-in. Kept in this browser. The single exam date the
// dashboard used to keep is carried over as the first one.
export const DEADLINES_KEY = 'sms-deadlines'
const DAY = /^\d{4}-\d{2}-\d{2}$/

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
  return typeof date === 'string' && DAY.test(date) ? cleanDeadlines([{ id: 'deadline-exam', title, date }]) : []
}
