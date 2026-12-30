import { useEffect, useState } from 'react'
import { grade, isGraded } from './scoring.js'

// Practice results from someone who is not signed in, kept in this browser so
// Analytics has something true to show them. One entry per finished set, marks
// only: { set_key, set_label, subject, topic, at, marks: [[number, correct, marks]] }.
const KEY = 'sms-attempts'
const EVENT = 'sms-attempts-changed'
const KEEP = 200

function readRuns() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(value) ? value.filter((run) => run?.set_key && Array.isArray(run.marks)) : []
  } catch {
    return []
  }
}

// Only questions the site can mark. Null when the set has none.
export function runOf({ setKey, setLabel, subject, topic }, questions = [], answers = {}, at = new Date().toISOString()) {
  const marks = questions.flatMap((question, index) => {
    if (!isGraded(question)) return []
    const result = grade(question, answers[index])
    return [[index, result.correct ? 1 : 0, result.marks]]
  })
  if (!setKey || !marks.length) return null
  return { set_key: setKey, set_label: setLabel || setKey, subject: subject || null, topic: topic || setLabel || null, at, marks }
}

// Opening a finished paper again shows its results again, which is not another
// try, so the same answers to the same paper are kept once.
export function withRun(runs, run) {
  if (!run) return runs
  const last = runs.filter((item) => item.set_key === run.set_key).at(-1)
  if (last && run.set_key.startsWith('trial/') && JSON.stringify(last.marks) === JSON.stringify(run.marks)) return runs
  return [...runs, run].slice(-KEEP)
}

// The same rows the account keeps, one per question.
export function rowsOf(runs) {
  return runs.flatMap((run) =>
    run.marks.map(([number, correct, marks]) => ({
      topic: run.topic,
      set_key: run.set_key,
      set_label: run.set_label,
      subject: run.subject,
      question_key: String(number),
      marks,
      correct: Boolean(correct),
      created_at: run.at,
    })),
  )
}

export function recordOnDevice(set, questions, answers) {
  try {
    localStorage.setItem(KEY, JSON.stringify(withRun(readRuns(), runOf(set, questions, answers))))
    window.dispatchEvent(new Event(EVENT))
  } catch {
    // A full or blocked storage should never break the result screen.
  }
}

export function useDeviceRows() {
  const [rows, setRows] = useState(() => rowsOf(readRuns()))
  useEffect(() => {
    const sync = () => setRows(rowsOf(readRuns()))
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return rows
}
