// Assignments and deadlines for the Tools dashboard. Everything here is plain
// data in and out so the page, the calendar and the summary strip can share one
// list, and so the date rules can be tested without a browser.

export const ASSIGNMENTS_KEY = 'sms-assignments'

export const KINDS = ['homework', 'assignment', 'project', 'test', 'revision']

export const PRIORITIES = ['high', 'normal', 'low']

const KIND_IDS = new Set(KINDS)
const PRIORITY_IDS = new Set(PRIORITIES)
const PRIORITY_RANK = { high: 0, normal: 1, low: 2 }
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
// What a planned item opens: a chapter or a past paper on this site, nothing else.
// A chapter, a paper, a chapter's questions (?tab=quiz) or one topic's notes (#topic-1.2).
const LINK_RE = /^\/(subject|trials)\/[\w-]+\/[\w-]+(\/[\w-]+)?(\?tab=quiz)?(#topic-[\w.-]+)?$/

// The local calendar day, not the UTC one: a student in Malaysia at 7 a.m. is
// already on today's date, which toISOString() would still call yesterday.
export function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function parseDay(key) {
  return new Date(`${key}T00:00:00`)
}

export function addDays(key, count) {
  const date = parseDay(key)
  return dayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + count))
}

// Whole days from `today` to `due`; negative when it has passed.
export function daysUntil(due, today) {
  if (!due) return null
  return Math.round((parseDay(due) - parseDay(today)) / 86400000)
}

// Where an open item sits relative to today. Finished items are always 'done'.
export function dueBucket(item, today) {
  if (item.done) return 'done'
  if (!item.due) return 'someday'
  const days = daysUntil(item.due, today)
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= 7) return 'week'
  return 'later'
}

export const BUCKETS = ['overdue', 'today', 'week', 'later', 'someday', 'done']

// "In 3 days", "Due tomorrow", "2 days late": the locale key and its number.
export function dueText(item, today) {
  if (!item.due) return { key: 'due_none' }
  const days = daysUntil(item.due, today)
  if (days === 0) return { key: 'due_today' }
  if (days === 1) return { key: 'due_tomorrow' }
  if (days === -1) return { key: 'due_lateOne' }
  if (days < 0) return { key: 'due_late', n: -days }
  if (days <= 13) return { key: 'due_days', n: days }
  return { key: 'due_weeks', n: Math.round(days / 7) }
}

function cleanSteps(steps) {
  if (!Array.isArray(steps)) return []
  return steps
    .filter((step) => step && typeof step.label === 'string' && step.label.trim())
    .map((step, index) => ({
      id: typeof step.id === 'string' ? step.id : `step-${index}`,
      label: step.label.trim().slice(0, 120),
      done: Boolean(step.done),
    }))
}

// Accept whatever is in storage and hand back only well-formed rows, so a
// hand-edited or older store never breaks the page.
export function normalizeAssignments(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((row) => row && typeof row.title === 'string' && row.title.trim())
    .map((row, index) => ({
      id: typeof row.id === 'string' ? row.id : `assignment-${index}`,
      title: row.title.trim().slice(0, 140),
      subject: typeof row.subject === 'string' ? row.subject.slice(0, 60) : '',
      kind: KIND_IDS.has(row.kind) ? row.kind : 'assignment',
      priority: PRIORITY_IDS.has(row.priority) ? row.priority : 'normal',
      due: typeof row.due === 'string' && DATE_RE.test(row.due) ? row.due : '',
      start: typeof row.start === 'string' && TIME_RE.test(row.start) ? row.start : '',
      minutes: Number.isFinite(row.minutes) ? Math.min(Math.max(Math.round(row.minutes / 15) * 15, 15), 720) : 60,
      to: typeof row.to === 'string' && LINK_RE.test(row.to) ? row.to : '',
      notes: typeof row.notes === 'string' ? row.notes.slice(0, 600) : '',
      steps: cleanSteps(row.steps),
      done: Boolean(row.done),
      doneOn: typeof row.doneOn === 'string' && DATE_RE.test(row.doneOn) ? row.doneOn : '',
      focusBlocks: Number.isFinite(row.focusBlocks) && row.focusBlocks > 0 ? Math.floor(row.focusBlocks) : 0,
      createdAt: Number.isFinite(row.createdAt) ? row.createdAt : 0,
    }))
}

export function newAssignment(fields, now = Date.now()) {
  return normalizeAssignments([
    {
      ...fields,
      id: `assignment-${now}-${Math.random().toString(36).slice(2, 7)}`,
      done: false,
      doneOn: '',
      focusBlocks: 0,
      createdAt: now,
    },
  ])[0]
}

// Open work first by deadline (soonest first, undated last), then priority,
// then the order it was added. Finished work goes newest-finished first.
export function sortAssignments(list) {
  return [...list].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (a.done) return (b.doneOn || '').localeCompare(a.doneOn || '') || b.createdAt - a.createdAt
    if (a.due !== b.due) {
      if (!a.due) return 1
      if (!b.due) return -1
      return a.due.localeCompare(b.due)
    }
    if (a.start !== b.start) return (a.start || '99').localeCompare(b.start || '99')
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.createdAt - b.createdAt
  })
}

export function groupAssignments(list, today) {
  const groups = Object.fromEntries(BUCKETS.map((id) => [id, []]))
  for (const item of sortAssignments(list)) groups[dueBucket(item, today)].push(item)
  return BUCKETS.map((id) => ({ id, items: groups[id] })).filter(
    (group) => group.items.length > 0,
  )
}

// The numbers for the strip at the top of the dashboard.
export function summarize(list, today) {
  const weekAgo = addDays(today, -6)
  let overdue = 0
  let dueToday = 0
  let dueWeek = 0
  let open = 0
  let doneWeek = 0
  for (const item of list) {
    if (item.done) {
      if (item.doneOn && item.doneOn >= weekAgo && item.doneOn <= today) doneWeek += 1
      continue
    }
    open += 1
    const bucket = dueBucket(item, today)
    if (bucket === 'overdue') overdue += 1
    if (bucket === 'today') dueToday += 1
    if (bucket === 'today' || bucket === 'week') dueWeek += 1
  }
  const next = sortAssignments(list.filter((item) => !item.done && item.due && item.due >= today))[0] ?? null
  return { overdue, dueToday, dueWeek, open, doneWeek, total: list.length, next }
}

// Today as a goal: everything planned for today or already late, plus what was
// ticked off today.
export function todayGoal(list, today) {
  const open = list.filter((item) => !item.done && item.due && item.due <= today).length
  const done = list.filter((item) => item.done && item.doneOn === today).length
  return { done, total: open + done }
}

// Open and finished counts per subject, busiest first, for the progress bars.
export function subjectProgress(list) {
  const map = new Map()
  for (const item of list) {
    const name = item.subject || 'General'
    const row = map.get(name) ?? { subject: name, open: 0, done: 0 }
    if (item.done) row.done += 1
    else row.open += 1
    map.set(name, row)
  }
  return [...map.values()].sort((a, b) => b.open + b.done - (a.open + a.done) || a.subject.localeCompare(b.subject))
}

export function toggleDone(item, today) {
  return item.done ? { ...item, done: false, doneOn: '' } : { ...item, done: true, doneOn: today }
}

// "07:30" as minutes after midnight, and back.
export function minutesOf(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function timeOf(total) {
  const clamped = Math.min(Math.max(Math.round(total), 0), 23 * 60 + 45)
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`
}

// The planner sorted another way: by how important each item is, by subject,
// or by when it was added. Returns groups like groupAssignments does.
export function groupBy(list, by, today) {
  if (by === 'due') return groupAssignments(list, today)
  const sorted = sortAssignments(list)
  if (by === 'added') return [{ id: 'added', items: [...sorted].sort((a, b) => b.createdAt - a.createdAt) }]
  const keyOf = by === 'priority' ? (item) => item.priority : (item) => item.subject || ''
  const groups = new Map(by === 'priority' ? PRIORITIES.map((id) => [id, []]) : [])
  for (const item of sorted) {
    const key = keyOf(item)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }
  const rows = [...groups].map(([id, items]) => ({ id, items })).filter((group) => group.items.length)
  if (by === 'subject') rows.sort((a, b) => (!a.id ? 1 : !b.id ? -1 : a.id.localeCompare(b.id)))
  return rows
}
