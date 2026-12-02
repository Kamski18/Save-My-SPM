import { useCallback, useEffect, useState } from 'react'

// Questions and explanations a reader wants to come back to. Kept in this
// browser under one key, next to the saved chapters; the shape is
// { id, kind: 'question' | 'explanation', text, answer?, author?, label?, href?, at }.
// shortcut: local only — these are not mirrored to study_state, so they do not
// follow the reader to another device. Upgrade by adding a `saves` column.
export const SAVES_KEY = 'sms-saves'
const EVENT = 'sms-saves-changed'

function read() {
  try {
    return JSON.parse(localStorage.getItem(SAVES_KEY) || '[]')
  } catch {
    return []
  }
}

function write(list) {
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(list))
  } catch {
    // Private mode or a full quota: the change lasts for this view only.
  }
  window.dispatchEvent(new Event(EVENT))
}

// Pure so the toggle is testable without a browser: newest first, one row per id.
export function toggleSaved(list, item) {
  if (!item?.id) return list
  if (list.some((row) => row.id === item.id)) return list.filter((row) => row.id !== item.id)
  // Oldest fall off past 300 so the key cannot grow without limit.
  return [{ ...item, at: Date.now() }, ...list].slice(0, 300)
}

export function useSaved() {
  const [list, setList] = useState(read)

  useEffect(() => {
    const sync = () => setList(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const has = useCallback((id) => list.some((row) => row.id === id), [list])

  const toggle = useCallback((item) => {
    write(toggleSaved(read(), item))
  }, [])

  const remove = useCallback((id) => {
    write(read().filter((row) => row.id !== id))
  }, [])

  return { list, has, toggle, remove }
}

export function savedItems() {
  return read()
}
