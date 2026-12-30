import { addDays, minutesOf } from './assignments.js'
import { slotsFor, weekdayOf } from './timetable.js'

// The first plan: the student's own assignments, and a week of study sessions in
// the hours their timetable leaves free. Pure, so it can be tested on its own.

export const GOALS = ['chapters', 'papers', 'steady']
const DAYS = 7
const SOON = 10 // minutes before today's first session can start
const NO_ROOM = 5 // tasks without a time, for a week with no free hour in it

// One subject's work in the order that suits the goal. A chapter is always read
// before its questions.
function queueOf(goal, chapters = [], papers = [], practiseTitle) {
  const study = chapters.flatMap((chapter) => [
    { to: chapter.to, title: chapter.title },
    ...(chapter.practice ? [{ to: chapter.practice, title: practiseTitle(chapter.title) }] : []),
  ])
  const sets = papers.map(({ to, title }) => ({ to, title }))
  if (goal === 'chapters') return [...study, ...sets]
  const out = []
  // A paper every other time, or after every chapter and its questions.
  const between = goal === 'papers' ? 1 : 2
  if (goal === 'papers' && sets.length) out.push(sets.shift())
  while (study.length || sets.length) {
    out.push(...study.splice(0, between))
    if (sets.length) out.push(sets.shift())
  }
  return out
}

// `chapters` and `papers` are lists per subject name, already in the order they
// should be done; a chapter is { to, practice, title }, a paper { to, title }.
// `assignments` are { title, subject, due }, `plan` what is on the plan already: nothing is added twice
// or over a task that has a time.
export function firstWeek({
  subjects = [], chapters = {}, papers = {}, assignments = [], timetable, goal = 'steady', plan = [],
  today, nowMinute = 0, practiseTitle = (title) => title, workTitle = (title) => title,
}) {
  const open = plan.filter((item) => !item.done)
  const isFree = (slot) =>
    open.every((item) => item.due !== slot.day || !item.start || minutesOf(item.start) >= slot.start + slot.minutes || minutesOf(item.start) + item.minutes <= slot.start)
  const slots = Array.from({ length: DAYS }, (_, index) => addDays(today, index)).flatMap((day, index) =>
    slotsFor(timetable, weekdayOf(day), index ? 0 : nowMinute + SOON).map((slot) => ({ ...slot, day })),
  ).filter(isFree)
  const out = []

  // What has to be handed in soonest gets the first free session before it. When
  // that is the same day, the assignment itself takes the time.
  const byDue = [...assignments].sort((a, b) => (a.due || '9').localeCompare(b.due || '9'))
  for (const { title, subject = '', due = '' } of byDue) {
    const task = { title, subject, due, kind: 'homework' }
    out.push(task)
    const index = slots.findIndex((slot) => !due || slot.day <= due)
    if (index < 0) continue
    const [slot] = slots.splice(index, 1)
    if (slot.day === due) Object.assign(task, { start: slot.time, minutes: slot.minutes })
    else out.push({ title: workTitle(title), subject, due: slot.day, start: slot.time, minutes: slot.minutes, kind: 'homework' })
  }

  // The subjects take turns over the sessions that are left.
  const planned = new Set(open.filter((item) => item.to).map((item) => item.to))
  const queues = subjects.map((name) => ({
    name,
    list: queueOf(goal, chapters[name], papers[name], practiseTitle).filter((item) => !planned.has(item.to)),
  }))
  let turn = 0
  const nextTask = () => {
    for (let tries = 0; tries < queues.length; tries += 1) {
      const { name, list } = queues[turn++ % queues.length]
      if (list.length) return { ...list.shift(), subject: name, kind: 'revision' }
    }
    return null
  }
  const noRoom = !slots.length && !assignments.length
  const places = noRoom ? Array.from({ length: NO_ROOM }, (_, index) => ({ day: addDays(today, index) })) : slots
  for (const { day, time, minutes } of places) {
    const task = nextTask()
    if (!task) break
    out.push({ ...task, due: day, ...(time ? { start: time, minutes } : {}) })
  }
  return out.sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || (a.start || '99').localeCompare(b.start || '99'))
}
