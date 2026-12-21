import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTheme, useContentSearch, preloadSearch } from '../lib/hooks'
import { useT } from '../lib/i18n'
import { subjectId } from '../lib/subject-name'
import BrandMark from './BrandMark'
import LanguageSwitcher from './LanguageSwitcher'
import BookCover from './ui/subject-art'

// The plan comes first: the dashboard is where every other page leads back to.
const NAV_ITEMS = [
  { to: '/dashboard', label: 'navDashboard' },
  { to: '/home', label: 'navSubjects' },
  { to: '/analysis', label: 'navAnalytics' },
  { to: '/trials', label: 'navPastPapers' },
  { to: '/community', label: 'navCommunity' },
]

const navLinkClass = ({ isActive }) =>
  `tap inline-flex h-10 items-center whitespace-nowrap rounded-lg px-3 font-print text-[18px] leading-none transition-colors ${
    isActive
      ? 'bg-highlight-yellow/70 text-graphite dark:bg-highlight-yellow/20 dark:text-paper'
      : 'text-graphite/80 hover:bg-highlight-yellow/45 hover:text-graphite dark:text-paper/65 dark:hover:bg-white/10 dark:hover:text-paper'
  }`

const MOBILE_LINK_CLASS =
  'tap btn btn-quiet'

export default function Navbar() {
  const { theme, toggle } = useTheme()
  const { t } = useT()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const progressRef = useRef(null)
  const navigate = useNavigate()
  const loc = useLocation()
  const { results, searching } = useContentSearch(q, 6)
  // The landing hero carries its own search field, so the header search would
  // be a second, competing entry point on that page only.
  const isLanding = loc.pathname === '/'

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
    <header className="site-header sticky top-0 z-40 border-b-2 border-graphite/15 bg-paper/95 text-graphite backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95 dark:text-paper print:hidden">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-doodle-blue" />
      </div>

      <div className="page-container flex h-[72px] items-center gap-6">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3"
          data-testid="brand-link"
          aria-label="Save My SPM"
        >
          <BrandMark className="h-9 w-9 transition-transform group-hover:-rotate-6" />
          <span className="font-hand text-[27px] font-bold leading-none text-graphite dark:text-paper">
            Save My SPM
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              data-testid={`nav-${to.slice(1)}`}
              className={navLinkClass}
            >
              {t(label)}
            </NavLink>
          ))}
        </nav>

        {!isLanding && (
          <div ref={wrapRef} className="relative ml-auto hidden min-w-0 max-w-sm flex-1 md:block lg:hidden xl:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite/50 dark:text-paper/40" />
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
                placeholder={t('searchPlaceholder')}
                className="field !h-10 !pl-10"
              />
            </div>
            {open && q && (
              <div
                data-testid="search-results-panel"
                className="panel-in sheet absolute right-0 mt-2 w-full min-w-80 overflow-hidden p-1.5 shadow-lift"
              >
                {searching ? (
                  <div className="px-3 py-4 small-print">
                    {t('searching')}
                  </div>
                ) : results.length === 0 ? (
                  <div className="px-3 py-4 small-print">
                    {t('noResults')}
                  </div>
                ) : (
                  results.map((r) => (
                    <button
                      key={r.subjectSlug + r.chapter.slug}
                      data-testid={`search-result-${r.chapter.slug}`}
                      onClick={() => goToResult(r)}
                      className="tap-row flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-highlight-yellow/50 dark:hover:bg-white/5"
                    >
                      <BookCover mini name={subjectId(r.subjectTitle)} className="w-8" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-print text-[16.5px] text-graphite dark:text-paper">
                          {r.chapter.title}
                        </span>
                        <span className="block truncate small-print">
                          {r.subjectTitle}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        <div className={`${isLanding ? 'ml-auto' : ''} hidden items-center gap-2 md:flex`}>
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={toggle}
            aria-label={t('toggleTheme')}
            className="tap grid h-10 w-10 place-items-center rounded-xl text-graphite/60 transition-colors hover:bg-highlight-yellow/50 hover:text-graphite dark:text-paper/55 dark:hover:bg-white/10 dark:hover:text-paper"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <Link
            to="/account"
            aria-label={t('account')}
            className="tap grid h-10 w-10 place-items-center rounded-xl text-graphite/60 transition-colors hover:bg-highlight-yellow/50 hover:text-graphite dark:text-paper/55 dark:hover:bg-white/10 dark:hover:text-paper"
          >
            <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1.5 md:hidden">
          <Link
            to="/account"
            aria-label={t('account')}
            className="tap grid h-10 w-10 place-items-center rounded-xl border-2 border-graphite/15 text-graphite dark:border-rule-dark dark:text-paper"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="tap grid h-10 w-10 place-items-center rounded-xl border-2 border-graphite/15 text-graphite dark:border-rule-dark dark:text-paper"
            data-testid="mobile-menu-toggle"
            aria-label={mobileOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-menu-in border-t-2 border-graphite/15 bg-paper dark:border-rule-dark dark:bg-paper-dark md:hidden">
          <div className="space-y-4 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite/50 dark:text-paper/40" />
              <input
                data-testid="mobile-search-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={preloadSearch}
                placeholder={t('searchPlaceholder')}
                className="field !pl-10"
              />
            </div>

            {q && searching && (
              <div className="small-print">
                {t('searching')}
              </div>
            )}
            {q && !searching && results.length === 0 && (
              <div className="small-print">
                {t('noResults')}
              </div>
            )}
            {q &&
              results.map((r) => (
                <button
                  key={r.chapter.slug}
                  onClick={() => goToResult(r)}
                  className="tap-row sheet-quiet sheet-link w-full px-3 py-2.5 text-left font-print text-[17px] text-graphite dark:text-paper"
                >
                  {r.chapter.title}
                  <span className="block small-print">
                    {r.subjectTitle}
                  </span>
                </button>
              ))}

            <div className="grid grid-cols-2 gap-2 border-t-2 border-graphite/10 pt-4 dark:border-rule-dark">
              {NAV_ITEMS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={MOBILE_LINK_CLASS}
                >
                  {t(label)}
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between border-t-2 border-graphite/10 pt-4 dark:border-rule-dark">
              <span className="small-print">
                {t('language')}
              </span>
              <LanguageSwitcher />
            </div>

            <div className="flex items-center justify-between border-t-2 border-graphite/10 pt-4 dark:border-rule-dark">
              <span className="small-print">
                {t('appearance')}
              </span>
              <button
                type="button"
                onClick={toggle}
                aria-label={t('toggleTheme')}
                className="tap grid h-9 w-9 place-items-center rounded-lg border-2 border-graphite/15 text-graphite/70 dark:border-rule-dark dark:text-paper/60"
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
