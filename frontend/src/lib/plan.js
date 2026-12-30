import { useCallback, useEffect, useState } from 'react'
import { ASSIGNMENTS_KEY, dayKey, newAssignment, normalizeAssignments, toggleDone } from './assignments.js'

// The study plan, seen from the notes and the papers: put this chapter or paper
// on a day, and tick it off by finishing it. It is the dashboard's own list.
const EVENT = 'sms-plan-changed'

// The old planner kept its own list, by day. It becomes part of the one plan the
// first time that is read: unfinished tasks from past days lose their date, so
// nobody opens the page to a wall of late work. The old copy stays in storage.
const PLANNER_KEY = 'sms-planner'

export function fromPlanner(planner, today) {
  if (!planner || typeof planner !== 'object' || Array.isArray(planner)) return []
  const rows = Object.entries(planner).flatMap(([day, tasks]) =>
    (Array.isArray(tasks) ? tasks : []).map((task, index) => ({
      id: `planner-${day}-${task?.id ?? index}`,
      title: task?.text,
      kind: 'revision',
      due: day < today && !task?.done ? '' : day,
      done: task?.done,
      doneOn: task?.done ? day : '',
    })),
  )
  return normalizeAssignments(rows)
}

function movePlanner() {
  try {
    const raw = localStorage.getItem(PLANNER_KEY)
    if (!raw) return
    const moved = fromPlanner(JSON.parse(raw), dayKey(new Date()))
    const list = normalizeAssignments(JSON.parse(localStorage.getItem(ASSIGNMENTS_KEY) || '[]'))
    const known = new Set(list.map((item) => item.id))
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify([...list, ...moved.filter((item) => !known.has(item.id))]))
    localStorage.setItem(`${PLANNER_KEY}-old`, raw)
    localStorage.removeItem(PLANNER_KEY)
  } catch {
    // Left as it was; the next visit tries again.
  }
}

// Even naming localStorage throws when the browser blocks it, so there is no
// check out here: movePlanner catches that itself.
movePlanner()

function readPlan() {
  try {
    return normalizeAssignments(JSON.parse(localStorage.getItem(ASSIGNMENTS_KEY) || '[]'))
  } catch {
    return []
  }
}

function writePlan(list) {
  try {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list))
  } catch {
    // A full or blocked storage should never break the page.
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT))
}

// Always from what is stored now, so a change made in another tab is kept.
export const updatePlan = (change) => writePlan(change(readPlan()))

export function plannedItem(list, to) {
  return list.find((item) => item.to === to && !item.done) || null
}

// One open entry per chapter or paper: planning it again moves it.
export function withPlanned(list, fields, now) {
  const open = plannedItem(list, fields.to)
  if (open) return list.map((item) => (item.id === open.id ? { ...item, due: fields.due } : item))
  return [...list, newAssignment({ kind: 'revision', ...fields }, now)]
}

export function withoutPlanned(list, to) {
  return list.filter((item) => item.to !== to || item.done)
}

export function withFinished(list, to, today) {
  return list.map((item) => (item.to === to && !item.done ? toggleDone(item, today) : item))
}

// Puts a chapter, paper or topic on the plan from anywhere on the site.
export function planIt(fields, now = Date.now()) {
  updatePlan((list) => withPlanned(list, fields, now))
}

// Called when a chapter or a paper is finished.
export function finishPlanned(to) {
  const list = readPlan()
  if (!plannedItem(list, to)) return false
  writePlan(withFinished(list, to, dayKey(new Date())))
  return true
}

export function usePlan() {
  const [list, setList] = useState(readPlan)
  useEffect(() => {
    const sync = () => setList(readPlan())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  // Same shape as useState's setter, and every reader of the plan hears it.
  const update = useCallback((next) => {
    updatePlan((list) => (typeof next === 'function' ? next(list) : next))
  }, [])
  return [list, update]
}
