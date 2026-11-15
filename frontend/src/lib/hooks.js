import { useEffect, useState, useCallback } from 'react'
import { flushSync } from 'react-dom'

const KEY = 'sms-bookmarks'

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
  window.dispatchEvent(new Event('sms-bookmarks-changed'))
}

function makeId(subjectSlug, chapterSlug) {
  return `${subjectSlug}/${chapterSlug}`
}

export function useBookmarks() {
  const [list, setList] = useState(read)

  useEffect(() => {
    const sync = () => setList(read())
    window.addEventListener('sms-bookmarks-changed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('sms-bookmarks-changed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const isBookmarked = useCallback(
    (subjectSlug, chapterSlug) => list.includes(makeId(subjectSlug, chapterSlug)),
    [list],
  )

  const toggle = useCallback((subjectSlug, chapterSlug) => {
    const id = makeId(subjectSlug, chapterSlug)
    const cur = read()
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    write(next)
  }, [])

  const add = useCallback((subjectSlug, chapterSlug) => {
    const id = makeId(subjectSlug, chapterSlug)
    const cur = read()
    if (!cur.includes(id)) write([...cur, id])
  }, [])

  return { list, isBookmarked, toggle, add }
}

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  const apply = useCallback((t) => {
    const root = document.documentElement
    const commit = () => {
      if (t === 'dark') root.classList.add('dark')
      else root.classList.remove('dark')
      localStorage.setItem('sms-theme', t)
      setTheme(t)
    }

    // Cross-fade the page instead of snapping every colour at once. The class
    // flip (and the icon swap) has to land inside the update callback, so the
    // new snapshot already shows the new theme; flushSync forces React to
    // render before the browser captures it. Browsers without the API, and
    // users who asked for less motion, just get the instant switch.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduceMotion) {
      commit()
      return
    }
    document.startViewTransition(() => flushSync(commit))
  }, [])

  const toggle = useCallback(() => apply(theme === 'dark' ? 'light' : 'dark'), [theme, apply])

  return { theme, toggle, setTheme: apply }
}

// Search lives in its own chunk. Focus preloads it, typing debounces the query,
// so keystrokes never block on parsing the search index.
let searchModulePromise

export function preloadSearch() {
  if (!searchModulePromise) searchModulePromise = import('./search')
  return searchModulePromise
}

export function useContentSearch(query, limit = 6) {
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setResults([])
      setSearching(false)
      return undefined
    }

    let live = true
    setSearching(true)
    const timer = setTimeout(() => {
      preloadSearch()
        .then((mod) => {
          if (!live) return
          setResults(mod.searchAll(q).slice(0, limit))
        })
        .catch(() => {
          if (live) setResults([])
        })
        .finally(() => {
          if (live) setSearching(false)
        })
    }, 120)

    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [query, limit])

  return { results, searching }
}

// The interface is English-only. Content language is a property of each
// subject (Sejarah is BM; Physics and Chemistry are English), not a UI switch.
// Keeping the hook's return shape avoids threading a new prop through every
// copy call, while making the single interface language explicit.
export function useLanguage() {
  return { lang: 'en' }
}
