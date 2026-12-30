import { useEffect, useState } from 'react'
import { addDays } from './assignments.js'

// The first visit to the dashboard: which subjects, which form, when the exam
// is. The answers put a first few tasks on the plan, and the subjects keep
// ordering what the dashboard suggests afterwards. Kept in this browser:
// { done, subjects: ['Physics', ...], form: 'form-5' }.
export const SETUP_KEY = 'sms-setup'
const EVENT = 'sms-setup-changed'
const FORMS = ['form-4', 'form-5']

export function cleanSetup(value) {
  const row = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  return {
    done: Boolean(row.done),
    subjects: [...new Set((Array.isArray(row.subjects) ? row.subjects : []).filter((name) => typeof name === 'string' && name))],
    form: FORMS.includes(row.form) ? row.form : '',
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

const FIRST_SUBJECTS = 2

// A few real tasks for the first days: a chapter to read today, its questions
// tomorrow, the same for a second subject a day behind, then one past paper.
// `chapters` and `papers` are lists per subject name, already in the order they
// should be done; a chapter is { to, practice, title }, a paper { to, title }.
export function firstPlan({ subjects = [], chapters = {}, papers = {}, today, practiseTitle = (title) => title }) {
  const out = []
  const readers = subjects.filter((name) => chapters[name]?.length).slice(0, FIRST_SUBJECTS)
  readers.forEach((name, index) => {
    const chapter = chapters[name][0]
    out.push({ to: chapter.to, title: chapter.title, subject: name, due: addDays(today, index) })
    if (chapter.practice) {
      out.push({ to: chapter.practice, title: practiseTitle(chapter.title), subject: name, due: addDays(today, index + 1) })
    }
  })
  // A subject that only has past papers here still gets its first task from them.
  const withPapers = subjects.filter((name) => papers[name]?.length)
  const paper = withPapers.find((name) => !readers.includes(name)) || withPapers[0]
  if (paper) out.push({ ...papers[paper][0], subject: paper, due: addDays(today, readers.length ? readers.length + 1 : 0) })
  return out.sort((a, b) => a.due.localeCompare(b.due))
}
