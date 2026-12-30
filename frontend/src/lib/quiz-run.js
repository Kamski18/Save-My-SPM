import { useCallback, useEffect, useRef, useState } from 'react'

// Unfinished practice sets, kept for as long as the tab is open: a reload, another
// level or a look at the notes brings the reader back to the question they were on.
// { runs: { <set>: run }, places: { <chapter>: { scope, level } } }
const KEY = 'sms-quiz-runs'
const KEEP = 20
const FRESH = { index: 0, answers: {}, shown: false, done: false, spent: 0 }

let store = null

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function readStore() {
  if (store) return store
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    store = { runs: isObject(saved?.runs) ? saved.runs : {}, places: isObject(saved?.places) ? saved.places : {} }
  } catch {
    store = { runs: {}, places: {} }
  }
  return store
}

function writeStore(patch) {
  store = { ...readStore(), ...patch }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    // Private mode: kept until the page is reloaded.
  }
}

// A saved run still fits when the set has as many questions as it had then.
export function fits(run, size) {
  return (
    isObject(run) &&
    run.size === size &&
    Number.isInteger(run.index) &&
    run.index >= 0 &&
    run.index < size &&
    isObject(run.answers) &&
    typeof run.seed === 'string'
  )
}

// A finished set starts over the next time it is opened. Its result is recorded
// when it is shown, so showing it again would count it twice.
export function withoutFinished(runs, except = '') {
  const entries = Object.entries(runs).filter(([id, run]) => id === except || !run?.done)
  return entries.length === Object.keys(runs).length ? runs : Object.fromEntries(entries)
}

const newSeed = () => Math.random().toString(36).slice(2)

export function useQuizRun(setId, size) {
  const [runs, setRuns] = useState(() => readStore().runs)
  // One order per visit, so a shuffled set stays put while it is being answered.
  const [seed] = useState(newSeed)
  const since = useRef(Date.now())
  const run = fits(runs[setId], size) ? runs[setId] : { ...FRESH, size, seed }

  useEffect(() => {
    since.current = Date.now()
    setRuns((current) => withoutFinished(current, setId))
  }, [setId])

  useEffect(() => {
    writeStore({ runs: Object.fromEntries(Object.entries(withoutFinished(runs)).slice(-KEEP)) })
  }, [runs])

  const update = (patch) => {
    const now = Date.now()
    const spent = (run.spent || 0) + now - since.current
    since.current = now
    setRuns((current) => {
      const { [setId]: before, ...rest } = current
      return { ...rest, [setId]: { ...run, spent, ...patch } }
    })
  }
  const restart = () => {
    since.current = Date.now()
    setRuns((current) => ({ ...current, [setId]: { ...FRESH, size, seed: newSeed() } }))
  }

  return { run, update, restart }
}

// Which topic and level of a chapter was being practised.
export function useQuizPlace(id) {
  const [place, setPlace] = useState(() => readStore().places[id] || {})
  const change = useCallback(
    (patch) =>
      setPlace((current) => {
        const next = { ...current, ...patch }
        writeStore({ places: { ...readStore().places, [id]: next } })
        return next
      }),
    [id],
  )
  return [place, change]
}
