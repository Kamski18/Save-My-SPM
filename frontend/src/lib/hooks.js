import { useEffect, useState, useCallback } from 'react'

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

  return { list, isBookmarked, toggle }
}

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  const apply = useCallback((t) => {
    const root = document.documentElement
    if (t === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('sms-theme', t)
    setTheme(t)
  }, [])

  const toggle = useCallback(() => apply(theme === 'dark' ? 'light' : 'dark'), [theme, apply])

  return { theme, toggle, setTheme: apply }
}

export function useLanguage() {
  const [lang, setLangState] = useState(() => localStorage.getItem('sms-lang') || 'bm')
  const setLang = useCallback((l) => {
    localStorage.setItem('sms-lang', l)
    setLangState(l)
    window.dispatchEvent(new Event('sms-lang-changed'))
  }, [])
  useEffect(() => {
    const sync = () => setLangState(localStorage.getItem('sms-lang') || 'bm')
    window.addEventListener('sms-lang-changed', sync)
    return () => window.removeEventListener('sms-lang-changed', sync)
  }, [])
  return { lang, setLang }
}
