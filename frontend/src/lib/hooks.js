import { useEffect, useState, useCallback } from 'react'
import { flushSync } from 'react-dom'
import { KEYS, pushStudy } from './study'
import { useLanguage as useI18nLanguage } from './i18n'

const KEY = KEYS.bookmarks

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

// Seconds since the quiz opened, frozen when `running` turns false. Challenges
// compare times, so every runner measures the attempt the same way.
// shortcut: a topic or difficulty switch mid-quiz keeps the clock running; that
// is the time spent on the set, not per-question timing.
export function useStopwatch(running = true) {
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return undefined
    setStartedAt(Date.now())
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [running])
  return Math.max(0, Math.round((now - startedAt) / 1000))
}

function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
  window.dispatchEvent(new Event('sms-bookmarks-changed'))
  // No-op while signed out; mirrors the list to the account once signed in.
  pushStudy()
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
    //
    // Phones snap too: the cross-fade blends the two snapshots to mid-grey, so
    // the logo and wordmark wash out and read as blank for the length of the
    // fade, and a full-page snapshot stutters on mobile GPUs.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const smallScreen = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    if (!document.startViewTransition || reduceMotion || smallScreen) {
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
// The interface language. The store lives in lib/i18n; this keeps the older
// `const { lang } = useLanguage()` call sites working.
export function useLanguage() {
  const [lang, setLang] = useI18nLanguage()
  return { lang, setLang }
}
