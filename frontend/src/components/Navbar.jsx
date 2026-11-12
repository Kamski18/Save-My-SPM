import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  BookMarked,
  House,
  ScrollText,
  ArrowUpRight,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTheme, useContentSearch, preloadSearch } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function Navbar() {
  const { theme, toggle } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const progressRef = useRef(null)
  const navigate = useNavigate()
  const loc = useLocation()
  const { results, searching } = useContentSearch(q, 6)

  useEffect(() => {
    setMobileOpen(false)
    setOpen(false)
  }, [loc.pathname])

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  // Thin reading-progress rule at the foot of the navbar. This is written
  // straight to the element so scrolling never re-renders the header.
  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return undefined

    let frame = 0

    // Reading documentElement.scrollHeight forces the browser to lay the page
    // out again. Doing that on every scroll frame is what made the long
    // chapters stutter — a chemistry chapter with hundreds of KaTeX formulas
    // (~38k nodes) paid for a full document layout per frame. Measure it only
    // when the page can have changed size instead.
    let max = 0
    const measure = () => {
      max = document.documentElement.scrollHeight - window.innerHeight
    }

    const update = () => {
      frame = 0
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.transform = `scaleX(${value})`
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const onResize = () => {
      measure()
      onScroll()
    }

    measure()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    // Note bodies hydrate lazily, so the page keeps growing after mount.
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize)
    if (observer) observer.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (observer) observer.disconnect()
    }
  }, [loc.pathname])

  const goToResult = (result) => {
    navigate(`/subject/${result.subjectSlug}/${result.chapter.slug}`)
    setOpen(false)
    setQ('')
    setMobileOpen(false)
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-rule bg-paper/95 text-graphite backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95 dark:text-paper print:hidden">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-school dark:bg-school-light" />
      </div>

      <div className="page-container flex h-16 items-center gap-3">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5"
          data-testid="brand-link"
          aria-label="Save My SPM"
        >
          <span className="grid h-9 w-9 place-items-center border border-graphite bg-graphite font-serif text-lg leading-none text-paper transition-colors group-hover:border-school group-hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite">
            S
          </span>
          <span className="min-w-0 leading-none">
            <span className="block font-serif text-[17px] font-semibold tracking-[-0.02em] text-graphite dark:text-paper">
              Save My SPM
            </span>
            <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/45 sm:block">
              {t('en', 'brandTag')}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <NavLink
            to="/home"
            data-testid="nav-home"
            className={({ isActive }) =>
              `tap inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[12px] font-semibold transition-colors ${
                isActive
                  ? 'border-school text-graphite dark:border-school-light dark:text-paper'
                  : 'border-transparent text-graphite-muted hover:border-rule hover:text-graphite dark:text-paper/55 dark:hover:border-rule-dark dark:hover:text-paper'
              }`
            }
          >
            <House className="h-3.5 w-3.5" aria-hidden="true" />
            {t('en', 'home')}
          </NavLink>
          <NavLink
            to="/trials"
            data-testid="nav-trials"
            className={({ isActive }) =>
              `tap inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[12px] font-semibold transition-colors ${
                isActive
                  ? 'border-school text-graphite dark:border-school-light dark:text-paper'
                  : 'border-transparent text-graphite-muted hover:border-rule hover:text-graphite dark:text-paper/55 dark:hover:border-rule-dark dark:hover:text-paper'
              }`
            }
          >
            <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
            Trials
          </NavLink>
          <NavLink
            to="/bookmarks"
            data-testid="nav-bookmarks"
            className={({ isActive }) =>
              `tap inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[12px] font-semibold transition-colors ${
                isActive
                  ? 'border-school text-graphite dark:border-school-light dark:text-paper'
                  : 'border-transparent text-graphite-muted hover:border-rule hover:text-graphite dark:text-paper/55 dark:hover:border-rule-dark dark:hover:text-paper'
              }`
            }
          >
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            {t('en', 'bookmarksTitle')}
          </NavLink>
        </nav>

        <div ref={wrapRef} className="relative ml-auto hidden max-w-md flex-1 md:block lg:ml-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-graphite-muted dark:text-paper/40" />
            <input
              data-testid="search-input"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setOpen(true)
              }}
              onFocus={() => {
                setOpen(true)
                preloadSearch()
              }}
              placeholder={t('en', 'searchPlaceholder')}
              className="h-9 w-full border border-rule bg-surface-light pl-9 pr-3 text-[13px] text-graphite outline-none focus-visible:outline-none transition-colors placeholder:text-graphite-muted/75 hover:border-graphite-muted/50 focus:border-school focus:ring-1 focus:ring-school/20 dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:placeholder:text-paper/40 dark:hover:border-paper/25 dark:focus:border-school-light dark:focus:ring-school-light/20"
            />
          </div>
          {open && q && (
            <div
              data-testid="search-results-panel"
              className="panel-in absolute left-0 right-0 mt-2 overflow-hidden border border-rule bg-surface-light p-1 shadow-menu dark:border-rule-dark dark:bg-surface-dark"
            >
              {searching ? (
                <div className="px-3 py-5 text-sm text-graphite-muted dark:text-paper/50">
                  {t('en', 'searching')}
                </div>
              ) : results.length === 0 ? (
                <div className="px-3 py-5 text-sm text-graphite-muted dark:text-paper/50">
                  {t('en', 'noResults')}
                </div>
              ) : (
                results.map((r) => (
                  <button
                    key={r.subjectSlug + r.chapter.slug}
                    data-testid={`search-result-${r.chapter.slug}`}
                    onClick={() => goToResult(r)}
                    className="tap-row flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-paper-warm dark:hover:bg-white/5"
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-school-50 font-serif text-[12px] font-semibold text-school dark:bg-school-light/10 dark:text-school-light">
                      {String(r.chapter.id).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-graphite dark:text-paper">
                        {r.chapter.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-graphite-muted dark:text-paper/50">
                        {r.subjectTitle}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-graphite-muted dark:text-paper/40" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          <button
            data-testid="theme-toggle"
            onClick={toggle}
            aria-label="Toggle theme"
            className="tap grid h-9 w-9 place-items-center border border-transparent text-graphite-muted transition-colors hover:border-rule hover:bg-surface-light hover:text-graphite dark:text-paper/55 dark:hover:border-rule-dark dark:hover:bg-white/[0.04] dark:hover:text-paper"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="tap ml-auto grid h-9 w-9 place-items-center border border-rule bg-surface-light text-graphite dark:border-rule-dark dark:bg-surface-dark dark:text-paper md:hidden"
          data-testid="mobile-menu-toggle"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-menu-in border-t border-rule bg-paper dark:border-rule-dark dark:bg-paper-dark md:hidden">
          <div className="space-y-4 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted dark:text-paper/40" />
              <input
                data-testid="mobile-search-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={preloadSearch}
                placeholder={t('en', 'searchPlaceholder')}
                className="h-11 w-full border border-rule bg-surface-light pl-9 pr-4 text-sm text-graphite outline-none focus-visible:outline-none placeholder:text-graphite-muted/75 focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:placeholder:text-paper/40 dark:focus:border-school-light"
              />
            </div>

            {q && searching && (
              <div className="text-sm text-graphite-muted dark:text-paper/45">
                {t('en', 'searching')}
              </div>
            )}
            {q && !searching && results.length === 0 && (
              <div className="text-sm text-graphite-muted dark:text-paper/45">
                {t('en', 'noResults')}
              </div>
            )}
            {q &&
              results.map((r) => (
                <button
                  key={r.chapter.slug}
                  onClick={() => goToResult(r)}
                  className="tap-row w-full border border-rule px-3 py-2.5 text-left text-sm text-graphite-soft transition-colors hover:bg-surface-light dark:border-rule-dark dark:text-paper/75 dark:hover:bg-white/5"
                >
                  <span className="font-medium text-graphite dark:text-paper">{r.chapter.title}</span>
                  <span className="mt-0.5 block text-[11px] text-graphite-muted dark:text-paper/40">
                    {r.subjectTitle}
                  </span>
                </button>
              ))}

            <div className="grid grid-cols-3 gap-2 border-t border-rule pt-4 dark:border-rule-dark">
              <Link
                to="/home"
                onClick={() => setMobileOpen(false)}
                className="tap inline-flex h-10 items-center justify-center border border-rule bg-surface-light text-[12px] font-semibold text-graphite dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
              >
                {t('en', 'home')}
              </Link>
              <Link
                to="/trials"
                onClick={() => setMobileOpen(false)}
                className="tap inline-flex h-10 items-center justify-center border border-rule bg-surface-light text-[12px] font-semibold text-graphite dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
              >
                Trials
              </Link>
              <Link
                to="/bookmarks"
                onClick={() => setMobileOpen(false)}
                className="tap inline-flex h-10 items-center justify-center border border-rule bg-surface-light text-[12px] font-semibold text-graphite dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
              >
                {t('en', 'bookmarksTitle')}
              </Link>
            </div>

            <div className="flex items-center justify-between border-t border-rule pt-4 dark:border-rule-dark">
              <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
                Appearance
              </span>
              <button
                type="button"
                onClick={toggle}
                aria-label="Toggle theme"
                className="tap grid h-9 w-9 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/60"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
