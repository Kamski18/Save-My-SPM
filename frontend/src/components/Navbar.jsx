import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Search, Sun, Moon, Github, Menu, X, BookMarked } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTheme, useLanguage } from '../lib/hooks'
import { searchAll } from '../lib/content'
import { t } from '../lib/i18n'

export default function Navbar() {
  const { theme, toggle } = useTheme()
  const { lang, setLang } = useLanguage()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const navigate = useNavigate()
  const loc = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setOpen(false)
  }, [loc.pathname])

  useEffect(() => {
    setResults(searchAll(q).slice(0, 6))
  }, [q])

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <header className="print:hidden sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-bgapp-dark/80 border-b border-ink-200 dark:border-ink-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group" data-testid="brand-link">
          <div className="w-9 h-9 rounded-xl bg-primary-700 grid place-items-center text-white font-serif font-bold text-lg shadow-soft group-hover:scale-105 transition-transform">
            S
          </div>
          <div className="leading-tight">
            <div className="font-serif font-semibold text-ink-900 dark:text-ink-50 tracking-tight">
              Save My SPM
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
              Free · KSSM
            </div>
          </div>
        </Link>

        {/* Search */}
        <div ref={wrapRef} className="relative flex-1 max-w-xl mx-auto hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              data-testid="search-input"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full h-10 pl-9 pr-4 rounded-full bg-ink-100/70 dark:bg-ink-800/60 border border-transparent focus:border-accent focus:bg-white dark:focus:bg-ink-900 text-sm transition-all outline-none"
            />
          </div>
          {open && q && (
            <div
              data-testid="search-results-panel"
              className="absolute mt-2 left-0 right-0 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 shadow-lift overflow-hidden animate-fade-in"
            >
              {results.length === 0 ? (
                <div className="px-4 py-6 text-sm text-ink-500">{t(lang, 'noResults')}</div>
              ) : (
                results.map((r) => (
                  <button
                    key={r.subjectSlug + r.chapter.slug}
                    data-testid={`search-result-${r.chapter.slug}`}
                    onClick={() => {
                      navigate(`/subject/${r.subjectSlug}/${r.chapter.slug}`)
                      setOpen(false)
                      setQ('')
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-ink-50 dark:hover:bg-ink-800/60 transition-colors flex items-start gap-3 border-b last:border-b-0 border-ink-100 dark:border-ink-800"
                  >
                    <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-md bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200 text-xs font-bold shrink-0">
                      {r.chapter.id}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink-900 dark:text-ink-100 truncate">
                        {r.chapter.title}
                      </span>
                      <span className="block text-xs text-ink-500 truncate">{r.subjectTitle}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <NavLink
            to="/bookmarks"
            data-testid="nav-bookmarks"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-700 text-white'
                  : 'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800'
              }`
            }
          >
            <BookMarked className="w-4 h-4" />
            <span className="hidden lg:inline">{t(lang, 'bookmarksTitle')}</span>
          </NavLink>

          {/* Lang toggle */}
          <div
            className="inline-flex items-center bg-ink-100 dark:bg-ink-800 rounded-full p-0.5 text-xs font-semibold"
            data-testid="language-toggle"
          >
            <button
              onClick={() => setLang('bm')}
              data-testid="lang-bm"
              className={`px-3 h-8 rounded-full transition-all ${
                lang === 'bm'
                  ? 'bg-white dark:bg-ink-950 text-primary-700 dark:text-white shadow-soft'
                  : 'text-ink-500'
              }`}
            >
              BM
            </button>
            <button
              onClick={() => setLang('en')}
              data-testid="lang-en"
              className={`px-3 h-8 rounded-full transition-all ${
                lang === 'en'
                  ? 'bg-white dark:bg-ink-950 text-primary-700 dark:text-white shadow-soft'
                  : 'text-ink-500'
              }`}
            >
              EN
            </button>
          </div>

          <button
            data-testid="theme-toggle"
            onClick={toggle}
            aria-label="Toggle theme"
            className="w-9 h-9 grid place-items-center rounded-full text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href="https://github.com/Kamski18"
            target="_blank"
            rel="noreferrer"
            data-testid="nav-github"
            className="w-9 h-9 grid place-items-center rounded-full text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
            aria-label="GitHub"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden ml-auto w-10 h-10 grid place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800"
          data-testid="mobile-menu-toggle"
          aria-label="Open menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-ink-200 dark:border-ink-800 bg-white dark:bg-bgapp-dark">
          <div className="px-4 py-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                data-testid="mobile-search-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t(lang, 'searchPlaceholder')}
                className="w-full h-11 pl-9 pr-4 rounded-full bg-ink-100 dark:bg-ink-800 text-sm outline-none"
              />
            </div>
            {q &&
              results.map((r) => (
                <button
                  key={r.chapter.slug}
                  onClick={() => navigate(`/subject/${r.subjectSlug}/${r.chapter.slug}`)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 text-sm"
                >
                  <span className="font-medium">{r.chapter.title}</span>
                </button>
              ))}
            <div className="flex items-center justify-between pt-2 border-t border-ink-200 dark:border-ink-800">
              <Link
                to="/bookmarks"
                className="text-sm font-medium text-primary-700 dark:text-primary-200"
              >
                {t(lang, 'bookmarksTitle')}
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLang(lang === 'bm' ? 'en' : 'bm')}
                  className="px-3 h-9 rounded-full bg-ink-100 dark:bg-ink-800 text-xs font-bold"
                >
                  {lang.toUpperCase()}
                </button>
                <button
                  onClick={toggle}
                  className="w-9 h-9 grid place-items-center rounded-full bg-ink-100 dark:bg-ink-800"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
