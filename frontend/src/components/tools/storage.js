import { useCallback, useEffect, useState } from 'react'

// Every desk tool keeps its data in this browser under an `sms-` key. The keys
// below are the ones the earlier Tools page wrote, so saved plans, the exam
// date and today's focus blocks carry straight over.
export const TIMER_KEY = 'sms-pomodoro'
export const EXAM_KEY = 'sms-exam-date'
export const PNG_KEY = 'sms-png-grades'

export function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private mode: the tool still works for this visit.
  }
}

// State that is saved on every change and picks up edits made in another tab.
// `clean` turns whatever is stored into a value the page can trust.
export function useStoredState(key, fallback, clean = (value) => value) {
  const [value, setValue] = useState(() => clean(readStored(key, fallback)))

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === key) setValue(clean(readStored(key, fallback)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
    // `clean` and `fallback` are fixed for a key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const update = useCallback(
    (next) => {
      setValue((current) => {
        const resolved = typeof next === 'function' ? next(current) : next
        writeStored(key, resolved)
        return resolved
      })
    },
    [key],
  )

  return [value, update]
}
