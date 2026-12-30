import { dayKey } from './assignments.js'

// The dashboard's timer, kept in this browser so that a reload, or a look at a
// chapter, does not lose the clock. A running one is kept by the time it ends,
// which stays true while the page is closed or the phone is asleep.
export const CLOCK_KEY = 'sms-timer'
// Today's finished blocks: { date, count }.
export const TIMER_KEY = 'sms-pomodoro'

export const PRESETS = [
  { id: '25-5', label: '25 / 5', focus: 25, rest: 5 },
  { id: '50-10', label: '50 / 10', focus: 50, rest: 10 },
  { id: '15-3', label: '15 / 3', focus: 15, rest: 3 },
]

export const minutesFor = (preset, mode) => (mode === 'focus' ? preset.focus : preset.rest)

// Under way: running, or stopped partway through.
export const isUnderWay = (clock) => clock.endsAt !== null || clock.left < minutesFor(clock.preset, clock.mode) * 60

// What is kept of it; cleanClock reads this back.
export const savedClock = ({ preset, mode, endsAt, left, focusId, askId }, now = Date.now()) => ({ preset: preset.id, mode, endsAt, left, focusId, askId, at: now })

// Whole seconds until then, 0 once it has passed.
export const secondsLeft = (endsAt, now = Date.now()) => Math.max(0, Math.ceil((endsAt - now) / 1000))

const FRESH = { preset: PRESETS[0], mode: 'focus', left: PRESETS[0].focus * 60, endsAt: null, focusId: null, askId: null }

// What was saved, or a fresh timer when it is damaged or from another day.
export function cleanClock(raw, now = Date.now()) {
  const preset = PRESETS.find((item) => item.id === raw?.preset)
  if (!preset || !['focus', 'rest'].includes(raw.mode) || !Number.isFinite(raw.at)) return FRESH
  const today = dayKey(new Date(now))
  const full = preset[raw.mode] * 60
  const text = (value) => (typeof value === 'string' ? value : null)
  const rest = { preset, mode: raw.mode, focusId: text(raw.focusId), askId: text(raw.askId) }
  if (Number.isFinite(raw.endsAt)) {
    if (raw.endsAt < now && dayKey(new Date(raw.endsAt)) !== today) return FRESH
    // At least a second, so that one that ran out meanwhile ends in the usual way.
    return { ...rest, endsAt: raw.endsAt, left: Math.min(full, Math.max(1, secondsLeft(raw.endsAt, now))) }
  }
  if (dayKey(new Date(raw.at)) !== today || !(raw.left > 0)) return FRESH
  return { ...rest, endsAt: null, left: Math.min(full, Math.ceil(raw.left)) }
}
