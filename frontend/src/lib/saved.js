import { useCallback, useEffect, useState } from 'react'

// Saved questions and explanations: { id, kind, text, answer?, author?, label?, href?, at }.
// shortcut: device-local, not mirrored to study_state; upgrade with a `saves` column.
export const SAVES_KEY = 'sms-saves'
const EVENT = 'sms-saves-changed'

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVES_KEY) || '[]')
    return Array.isArray(value) ? value.filter((item) => item?.id) : []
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

// Pure so a test can exercise it without a browser.
export function toggleSaved(list, item) {
  if (!item?.id) return list
  if (list.some((row) => row.id === item.id)) return list.filter((row) => row.id !== item.id)
  // Keeps the key bounded.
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
