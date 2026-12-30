import { useSyncExternalStore } from 'react'
import { dayKey } from './assignments.js'
import { updatePlan } from './plan.js'
import { markStudied } from './streak.js'
import { CLOCK_KEY, TIMER_KEY, cleanClock, minutesFor, savedClock, secondsLeft } from './timer.js'

// The one running timer, shared by the dashboard's Timer tile and the small bar
// on the other pages, and by every open tab. It lives outside the pages, so it
// carries on, and its blocks are counted, wherever the student is.

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private mode: it still runs for this visit.
  }
}

const listeners = new Set()
// `said` is the last thing the timer has to say: a locale key and its words.
let clock = null
let ticking = 0

const current = () => (clock ??= { ...cleanClock(read(CLOCK_KEY)), said: null })

function show(change) {
  clock = { ...current(), ...change }
  listeners.forEach((listener) => listener())
}

function set(change) {
  show(change)
  write(CLOCK_KEY, savedClock(clock))
  schedule()
}

const running = () => current().endsAt !== null

function schedule() {
  const wanted = running() && listeners.size > 0
  if (wanted && !ticking) ticking = setInterval(tick, 500)
  if (!wanted && ticking) {
    clearInterval(ticking)
    ticking = 0
  }
}

function tick() {
  const left = secondsLeft(clock.endsAt)
  if (left > 0) {
    if (left !== clock.left) show({ left })
    return
  }
  // Another tab may have ended this block already; then it is not counted twice.
  const saved = read(CLOCK_KEY)
  if (saved && saved.endsAt !== clock.endsAt) {
    show({ ...cleanClock(saved), said: null })
    schedule()
    return
  }
  const { mode, preset, focusId, endsAt } = clock
  const next = mode === 'focus' ? 'rest' : 'focus'
  const seconds = minutesFor(preset, next) * 60
  if (mode === 'focus') {
    // Written first, so that a second tab finds it done.
    set({ mode: next, left: seconds, endsAt: Date.now() + seconds * 1000, askId: focusId })
    const n = countBlock(focusId, new Date(endsAt))
    show({ said: { key: 'tools_blockDone', vars: { n, rest: preset.rest } } })
  } else {
    // Back to work without an answer means it is not done yet.
    set({ mode: next, left: seconds, endsAt: Date.now() + seconds * 1000, askId: null, said: { key: 'tools_breakOver' } })
  }
}

// A finished block counts for the day it ended, even when the computer only
// wakes up the next morning.
export const BLOCKS_EVENT = 'sms-blocks-changed'
function countBlock(assignmentId, ended) {
  const day = dayKey(ended)
  const stored = read(TIMER_KEY)
  const count = (stored?.date === day && stored.count > 0 ? stored.count : 0) + 1
  write(TIMER_KEY, { date: day, count })
  window.dispatchEvent(new Event(BLOCKS_EVENT))
  markStudied(ended)
  if (assignmentId) {
    updatePlan((list) => list.map((item) => (item.id === assignmentId ? { ...item, focusBlocks: item.focusBlocks + 1 } : item)))
  }
  return count
}

const runFor = (seconds) => ({ left: seconds, endsAt: Date.now() + seconds * 1000 })

export const toggleClock = () => set(running() ? { endsAt: null } : runFor(current().left))

export function resetClock() {
  const { mode, preset } = current()
  set({ endsAt: null, left: minutesFor(preset, mode) * 60, said: { key: 'tools_timerReset' } })
}

export const choosePreset = (preset) => set({ preset, mode: 'focus', left: preset.focus * 60, endsAt: null, askId: null, said: null })

// A new task starts a fresh block. `again` is "Start timer" pressed for the task
// it already has: that carries on with its block.
export function focusOnTask(item, again = false) {
  const { focusId, mode, preset, left } = current()
  if (!item) {
    if (focusId) set({ focusId: null, askId: null })
    return
  }
  if (item.id === focusId && !again) return
  if (item.id === focusId && mode === 'focus') {
    if (!running()) set(runFor(left))
    return
  }
  set({ focusId: item.id, askId: null, mode: 'focus', ...runFor(preset.focus * 60), said: { key: 'tools_started', vars: { n: preset.focus, name: item.title } } })
}

export const answerAsk = (said = null) => set({ askId: null, ...(said ? { said } : {}) })

function subscribe(listener) {
  listeners.add(listener)
  schedule()
  return () => {
    listeners.delete(listener)
    schedule()
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== CLOCK_KEY || !clock) return
    show({ ...cleanClock(read(CLOCK_KEY)), said: null })
    schedule()
  })
}

export const useClock = () => useSyncExternalStore(subscribe, current)
