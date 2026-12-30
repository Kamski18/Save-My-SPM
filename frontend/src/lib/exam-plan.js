import { addDays, daysUntil } from './assignments.js'

// "Plan until exam": one subject's weak and unread chapters spread over the days
// before a deadline, with the last days kept for past papers. Pure, so what the
// preview shows is exactly what gets added.

export const PER_DAY = 2
const WEAK = 60
const MOST_PAPER_DAYS = 7

// How many of the last days are for past papers: about a fifth of the time, a
// week at most, none when there are only a couple of days left.
export function paperDaysFor(days) {
  if (days < 3) return 0
  return Math.min(MOST_PAPER_DAYS, Math.max(1, Math.round(days / 5)))
}

// Weakest first, then the chapters not read yet, in syllabus order. A chapter
// that is read and not weak needs nothing. `score` is null when never practised.
export function chaptersToPlan(chapters = []) {
  const weak = chapters.filter((item) => item.score != null && item.score < WEAK).sort((a, b) => a.score - b.score)
  const unread = chapters.filter((item) => !weak.includes(item) && !item.read)
  return [...weak.map((item) => ({ ...item, kind: 'weak' })), ...unread.map((item) => ({ ...item, kind: 'unread' }))]
}

// chapters: { to, practice, title, read, score }, papers: { to, title }, `plan`
// the tasks already there: their days are respected and nothing is added twice.
// Returns the new tasks by day, and how many chapters did not fit.
export function planUntil({ today, date, chapters = [], papers = [], plan = [], perDay = PER_DAY }) {
  const days = daysUntil(date, today)
  if (!(days > 0)) return { items: [], left: 0 }
  // From tomorrow to the day before the exam; the day before is today when the
  // exam is tomorrow.
  const open = days === 1 ? [today] : Array.from({ length: days - 1 }, (_, index) => addDays(today, index + 1))
  const reserved = papers.length ? Math.min(paperDaysFor(open.length), papers.length) : 0
  const studyDays = open.slice(0, open.length - reserved)
  const paperDays = open.slice(open.length - reserved)

  const planned = new Set(plan.filter((item) => !item.done && item.to).map((item) => item.to))
  const load = new Map()
  for (const item of plan) if (!item.done && item.due) load.set(item.due, (load.get(item.due) || 0) + 1)
  const place = (day, item) => {
    load.set(day, (load.get(day) || 0) + 1)
    items.push({ ...item, due: day })
  }
  const items = []
  let left = 0

  const wanted = chaptersToPlan(chapters)
    // A weak chapter that has been read goes straight to its questions.
    .map((item) => ({ kind: item.kind, title: item.title, to: item.kind === 'weak' && item.read && item.practice ? item.practice : item.to }))
    .filter((item) => !planned.has(item.to))
  // Evenly spaced when there is time to spare; a full day passes its task to
  // the next day with room, or else to an earlier one.
  wanted.forEach((item, index) => {
    const target = Math.floor((index * studyDays.length) / wanted.length)
    const free = (day) => (load.get(day) || 0) < perDay
    const day = studyDays.slice(target).find(free) || studyDays.slice(0, target).reverse().find(free)
    if (day) place(day, item)
    else left += 1
  })

  const fresh = papers.filter((item) => !planned.has(item.to))
  paperDays.forEach((day, index) => {
    if (fresh[index]) place(day, { kind: 'paper', title: fresh[index].title, to: fresh[index].to })
  })

  return { items: items.sort((a, b) => a.due.localeCompare(b.due)), left }
}
