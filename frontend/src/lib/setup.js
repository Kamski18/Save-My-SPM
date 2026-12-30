import { useEffect, useState } from 'react'
import { GOALS } from './first-week.js'

// The first visit to the dashboard: which subjects, which form, when the exam
// is, what they are aiming for, what their day looks like and what they have to
// hand in. The answers put a first week on the plan (lib/first-week.js), and the
// subjects keep ordering what the dashboard suggests afterwards. Kept in this
// browser: { done, subjects: ['Physics', ...], form: 'form-5', goal: 'steady' }.
// The timetable has its own key (lib/timetable.js), and target grades are the
// ones in Analytics (lib/exam-marks.js).
export const SETUP_KEY = 'sms-setup'
const EVENT = 'sms-setup-changed'
const FORMS = ['form-4', 'form-5']

export function cleanSetup(value) {
  const row = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  return {
    done: Boolean(row.done),
    subjects: [...new Set((Array.isArray(row.subjects) ? row.subjects : []).filter((name) => typeof name === 'string' && name))],
    form: FORMS.includes(row.form) ? row.form : '',
    goal: GOALS.includes(row.goal) ? row.goal : '',
  }
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export const readSetup = () => cleanSetup(readJson(SETUP_KEY))

export function saveSetup(change) {
  try {
    localStorage.setItem(SETUP_KEY, JSON.stringify({ ...cleanSetup(readJson(SETUP_KEY)), ...change }))
  } catch {
    // Private mode: it is asked again next time.
  }
  window.dispatchEvent(new Event(EVENT))
}

export function useSetup() {
  const [setup, setSetup] = useState(() => cleanSetup(readJson(SETUP_KEY)))
  useEffect(() => {
    const sync = () => setSetup(cleanSetup(readJson(SETUP_KEY)))
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return setup
}

// Has this student already put something of their own here? Then they are never
// asked. Things the site writes by itself do not count: the sample to-dos, the
// chapter opened last, a paper that was opened and left unanswered.
// `read` gives the stored value of a key, already parsed.
export function hasSavedStudy(read = readJson) {
  const filled = (key) => {
    const value = read(key)
    return Boolean(value && typeof value === 'object' && Object.keys(value).length)
  }
  if (['sms-assignments', 'sms-deadlines', 'sms-note-progress', 'sms-study-days', 'sms-bookmarks', 'sms-highlights', 'sms-saves', 'sms-attempts'].some(filled)) return true
  if (read('sms-exam-date')) return true
  const papers = Object.values(read('sms-trials-v1') || {}).flatMap((trial) => Object.values(trial || {}))
  if (papers.some((paper) => paper?.best != null || paper?.draft?.finished || paper?.progress?.done > 0)) return true
  const todos = read('sms-landing-todos')
  return Array.isArray(todos) && todos.some((row) => row?.label && !String(row.id || '').startsWith('seed-'))
}
