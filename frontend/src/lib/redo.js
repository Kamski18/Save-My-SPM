import { useCallback, useEffect, useState } from 'react'
import { trialSubjectName, getTrial, getTrialPaper } from '../content/trials/index.js'
import { SUBJECTS } from '../content/subjects.js'
import { DEALT } from './dealt.js'
import { latestRuns } from './insights.js'

// The pile of questions a student got wrong. The questions come from the saved
// answers, so nothing is kept twice; what is kept here, in this browser, is only
// what happened to one since:
// { [id]: { why, run, out, again } }
// `run` is the try it was missed in: once a question has left the pile (`out`),
// only missing it again in a newer try brings it back.
export const REDO_KEY = 'sms-redo'
const EVENT = 'sms-redo-changed'
const KEEP = 3000

export const REASONS = ['careless', 'unknown', 'misread', 'time']

// How many questions one sitting asks.
export const SITTING = 10

export const redoId = (setKey, index) => `${setKey}#${index}`

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export function cleanRedo(value) {
  if (!isObject(value)) return {}
  const clean = {}
  for (const [id, note] of Object.entries(value).slice(-KEEP)) {
    if (!isObject(note)) continue
    const next = {}
    if (REASONS.includes(note.why)) next.why = note.why
    if (typeof note.run === 'string') next.run = note.run
    if (typeof note.again === 'string') next.again = note.again
    if (note.out === true) next.out = true
    if (Object.keys(next).length) clean[id] = next
  }
  return clean
}

// The subject of a set whose questions can be found again, or null.
export function subjectOfSet(setKey) {
  const [kind, a, b] = String(setKey || '').split('/')
  if (kind === 'trial') return getTrialPaper(a, b)?.kind === 'mcq' ? trialSubjectName(getTrial(a).subject) : null
  if (kind !== 'topic' && (kind !== 'chapter' || DEALT.includes(a))) return null
  return (b && SUBJECTS.find((subject) => subject.slug === a)?.name.en) || null
}

// Every question missed in the newest try of its set and not put right since,
// the longest wait first. One missed again goes to the back.
export function pileOf(rows = [], notes = {}) {
  const pile = []
  const subjects = new Map()
  for (const row of latestRuns(rows)) {
    if (row.correct) continue
    if (!subjects.has(row.set_key)) subjects.set(row.set_key, subjectOfSet(row.set_key))
    const subject = subjects.get(row.set_key)
    if (!subject) continue
    const id = redoId(row.set_key, row.question_key)
    const run = row.created_at || ''
    const note = notes[id]
    if (note?.out && (note.run || '') >= run) continue
    pile.push({ id, setKey: row.set_key, index: Number(row.question_key), subject, run, why: note?.why || null, since: (note?.run || '') >= run && note?.again ? note.again : run })
  }
  return pile.sort((a, b) => a.since.localeCompare(b.since) || a.setKey.localeCompare(b.setKey) || a.index - b.index)
}

// The pile by subject, the biggest first.
export function pileBySubject(pile) {
  const counts = new Map()
  for (const { subject } of pile) counts.set(subject, (counts.get(subject) || 0) + 1)
  return [...counts].map(([subject, count]) => ({ subject, count })).sort((a, b) => b.count - a.count || a.subject.localeCompare(b.subject))
}

// Why marks were lost, the commonest reason first. Only questions in these
// answers count, so nobody sees the reasons of whoever used the browser before.
export function reasonsOf(rows = [], notes = {}) {
  const missed = new Set(rows.filter((row) => !row.correct).map((row) => redoId(row.set_key, row.question_key)))
  const counts = REASONS.map((why) => ({ why, count: 0 }))
  for (const id of missed) {
    const row = counts.find((item) => item.why === notes[id]?.why)
    if (row) row.count += 1
  }
  return counts.filter((row) => row.count).sort((a, b) => b.count - a.count)
}

// The same reason again takes it back.
export function withReason(notes, id, why) {
  const { why: before, ...rest } = notes[id] || {}
  return cleanRedo({ ...notes, [id]: before === why ? rest : { ...rest, why } })
}

export function withResult(notes, item, right, now = new Date().toISOString()) {
  const why = notes[item.id]?.why
  return cleanRedo({ ...notes, [item.id]: { ...(why ? { why } : {}), run: item.run, ...(right ? { out: true } : { again: now }) } })
}

// Taken out by hand, for a question the student does not want back. It was no
// mistake to learn from, so its reason goes too.
export function withoutItem(notes, item) {
  return cleanRedo({ ...notes, [item.id]: { run: item.run, out: true } })
}

// A new try of a set starts with no reasons: they were about the last one.
export function withoutReasons(notes, setKey) {
  return cleanRedo(
    Object.fromEntries(Object.entries(notes).map(([id, { why, ...rest }]) => [id, id.startsWith(`${setKey}#`) || !why ? rest : { ...rest, why }])),
  )
}

function read() {
  try {
    return cleanRedo(JSON.parse(localStorage.getItem(REDO_KEY) || '{}'))
  } catch {
    return {}
  }
}

// Read again just before each change, so two tabs do not undo each other.
export function changeRedo(change) {
  const next = change(read())
  try {
    localStorage.setItem(REDO_KEY, JSON.stringify(next))
  } catch {
    // Private mode: it still works on this screen.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }))
}

export function useRedo() {
  const [notes, setNotes] = useState(read)
  useEffect(() => {
    const here = (event) => setNotes(event.detail)
    const elsewhere = (event) => (event.key === REDO_KEY || event.key === null) && setNotes(read())
    window.addEventListener(EVENT, here)
    window.addEventListener('storage', elsewhere)
    return () => {
      window.removeEventListener(EVENT, here)
      window.removeEventListener('storage', elsewhere)
    }
  }, [])
  return [notes, useCallback(changeRedo, [])]
}
