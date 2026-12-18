import { useCallback, useSyncExternalStore } from 'react'
import en from '../locales/en.js'
import ms from '../locales/ms.js'

// Interface languages. To add one: write src/locales/<code>.js with the same
// keys as en.js (anything missing falls back to English), import it above, add
// it to DICTIONARIES and add a row here. The switcher, the saved choice and the
// <html lang> attribute all read from this list.
//
// Subject content (notes, questions) has its own language and is not switched
// by this; a chapter with Malay notes only opens on them by default when the
// interface is in Malay.
export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en', dateLocale: 'en-GB' },
  { code: 'ms', label: 'Bahasa Melayu', short: 'BM', htmlLang: 'ms', dateLocale: 'ms-MY' },
]

const DICTIONARIES = { en, ms }

export const DEFAULT_LANGUAGE = 'en'
const STORAGE_KEY = 'sms-lang'

export function isLanguage(code) {
  return LANGUAGES.some((language) => language.code === code)
}

// Fill {name} placeholders from vars. Unknown placeholders are left as written.
function fill(text, vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] === undefined || vars[name] === null ? match : String(vars[name]),
  )
}

// Look a key up in the language, then in English, then fall back to the key
// itself so a missing string is visible rather than blank.
export function translate(lang, key, vars) {
  const dictionary = DICTIONARIES[lang] || DICTIONARIES[DEFAULT_LANGUAGE]
  const text = dictionary[key] ?? DICTIONARIES[DEFAULT_LANGUAGE][key] ?? key
  return fill(text, vars)
}

// Older call sites pass the language first: t('en', 'notes').
export const t = translate

// Pick singular or plural key by count: plural(lang, n, 'chapter', 'chapters').
export function plural(lang, count, one, other, vars) {
  return translate(lang, count === 1 ? one : other, { n: count, ...vars })
}

/* ---------- current language store ---------- */

function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(saved)) return saved
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const preferred = typeof navigator === 'undefined' ? [] : navigator.languages || [navigator.language]
  for (const tag of preferred) {
    const base = String(tag || '').toLowerCase().split('-')[0]
    if (base === 'ms' || base === 'zsm') return 'ms'
    if (isLanguage(base)) return base
  }
  return DEFAULT_LANGUAGE
}

let current = typeof window === 'undefined' ? DEFAULT_LANGUAGE : initialLanguage()
const listeners = new Set()

function applyDocumentLanguage(lang) {
  if (typeof document === 'undefined') return
  const language = LANGUAGES.find((item) => item.code === lang)
  document.documentElement.lang = language ? language.htmlLang : lang
}

applyDocumentLanguage(current)

export function getLanguage() {
  return current
}

export function setLanguage(lang) {
  if (!isLanguage(lang) || lang === current) return
  current = lang
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Still switch for this visit.
  }
  applyDocumentLanguage(lang)
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Another tab changed the language: follow it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && isLanguage(event.newValue) && event.newValue !== current) {
      current = event.newValue
      applyDocumentLanguage(current)
      listeners.forEach((listener) => listener())
    }
  })
}

export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, getLanguage, () => DEFAULT_LANGUAGE)
  return [lang, setLanguage]
}

// const { t, lang } = useT();  t('notes'), t('chaptersCount', { n: 3 })
export function useT() {
  const [lang] = useLanguage()
  const bound = useCallback((key, vars) => translate(lang, key, vars), [lang])
  return { t: bound, lang }
}

// Locale for dates and numbers, e.g. toLocaleDateString(dateLocale(lang), ...).
export function dateLocale(lang) {
  return LANGUAGES.find((item) => item.code === lang)?.dateLocale || 'en-GB'
}

/* ---------- bilingual content fields ---------- */

// Subject data stores Malay under `bm` (e.g. name: { bm, en }). The interface
// code for Malay is the standard `ms`, so map between the two here.
export function contentKey(lang) {
  return lang === 'ms' ? 'bm' : lang
}

// Pick the field for the language from { en, bm, ... }, falling back to
// English, then Malay. Plain strings pass through unchanged.
export function localized(value, lang) {
  if (!value || typeof value !== 'object') return value
  return value[contentKey(lang)] ?? value.en ?? value.bm ?? ''
}
