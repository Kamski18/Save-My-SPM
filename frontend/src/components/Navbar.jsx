import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  UserRound,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTheme, useContentSearch, preloadSearch } from '../lib/hooks'
import { localized, useT } from '../lib/i18n'
import { SUBJECTS, formLabel } from '../content/subjects'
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

// Notes and chapters live under /subject but belong to Subjects.
const isOn = (to, pathname) =>
  pathname === to || pathname.startsWith(`${to}/`) || (to === '/home' && pathname.startsWith('/subject/'))

// A search result in the reader's language, like the cards on the subject pages.
function resultText({ chapter, subjectSlug, subjectTitle }, lang) {
  const subject = SUBJECTS.find((item) => item.slug === subjectSlug)
  return {
    title: (lang === 'ms' && chapter.titleBm) || chapter.title,
    from: subject ? `${localized(subject.name, lang)} · ${formLabel(subject.form, lang)}` : subjectTitle,
    book: subject?.name.en || subjectTitle,
  }
}

// The menu, with one highlighter mark that slides to the page being opened.
function MainNav({ pathname }) {
  const { t, lang } = useT()
  const navRef = useRef(null)
  const markRef = useRef(null)
  const last = useRef(null)

  useLayoutEffect(() => {
    const mark = markRef.current
    // Labels change width with the language and once the font arrives.
    const place = (slide) => {
      const link = navRef.current.querySelector('[aria-current="page"]')
      const box = link?.offsetWidth ? { x: link.offsetLeft, w: link.offsetWidth } : null
      const from = last.current
      last.current = box
      mark.style.opacity = box ? '1' : '0'
      if (!box) return
      mark.style.width = `${box.w}px`
      mark.style.transform = `translateX(${box.x}px)`
      if (!slide || !from || from.x === box.x || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      mark.animate(
        [{ transform: `translateX(${from.x}px) scaleX(${from.w / box.w})` }, { transform: `translateX(${box.x}px)` }],
        { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      )
    }
    place(true)
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(() => place(false))
    observer.observe(navRef.current)
    return () => observer.disconnect()
  }, [pathname, lang])

  return (
    <nav ref={navRef} className="relative hidden items-center gap-1 lg:flex" aria-label={t('navMain')}>
      <span
        ref={markRef}
        aria-hidden="true"
        className="absolute left-0 top-0 h-full origin-left rounded-lg bg-highlight-yellow opacity-0 transition-opacity duration-200 dark:bg-highlight-yellow/20"
      />
      {NAV_ITEMS.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          data-testid={`nav-${to.slice(1)}`}
          aria-current={isOn(to, pathname) ? 'page' : undefined}
          className="tap relative inline-flex h-10 items-center whitespace-nowrap rounded-lg px-3 font-print text-[18px] leading-none text-graphite transition-colors hover:bg-highlight-yellow/45 aria-[current=page]:hover:bg-transparent dark:text-paper/75 dark:hover:bg-white/10 dark:hover:text-paper dark:aria-[current=page]:text-paper"
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  )
}

const MOBILE_LINK_CLASS =
  'tap btn btn-quiet aria-[current=page]:border-graphite aria-[current=page]:bg-highlight-yellow aria-[current=page]:text-graphite'

export default function Navbar() {
  const { theme, toggle } = useTheme()
  const { t, lang } = useT()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const menuButtonRef = useRef(null)
  const progressRef = useRef(null)
  const navigate = useNavigate()
  const loc = useLocation()
  const query = q.trim()
  const { results, searching, failed } = useContentSearch(q, 6)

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

  // Enter opens the first result; Escape puts the list, or the menu, away.
  const onSearchKey = (event) => {
    if (event.key === 'Enter' && query && !searching && results[0] && !event.nativeEvent.isComposing) goToResult(results[0])
  }
  const onKeyDown = (event) => {
    if (event.key !== 'Escape') return
    setOpen(false)
    if (!mobileOpen) return
    setMobileOpen(false)
    menuButtonRef.current?.focus({ preventScroll: true })
  }

  return (
    <header
      onKeyDown={onKeyDown}
      className="site-header sticky top-0 z-40 border-b-2 border-graphite/15 bg-paper text-graphite dark:border-rule-dark dark:bg-paper-dark dark:text-paper print:hidden"
    >
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-doodle-blue" />
      </div>

      <div className="page-container flex h-[72px] items-center gap-6">
        <Link
          to="/"
          className="group relative flex min-h-11 shrink-0 items-center gap-3"
          data-testid="brand-link"
          aria-label={`Save My SPM, ${t('betaTag')}`}
        >
          <BrandMark className="h-9 w-9 transition-transform group-hover:-rotate-6" />
          <span className="font-hand text-[27px] font-bold leading-none text-graphite dark:text-paper">
            Save My SPM
          </span>
          <span className="-ml-1 -rotate-3 rounded-md border-2 border-graphite bg-highlight-yellow px-1.5 py-1 font-print text-[14px] leading-none text-graphite max-[359px]:absolute max-[359px]:-bottom-2 max-[359px]:-left-1 max-[359px]:ml-0 max-[359px]:py-0.5">
            {t('betaTag')}
          </span>
        </Link>

        <MainNav pathname={loc.pathname} />

        <div ref={wrapRef} className="relative ml-auto hidden h-10 min-w-0 max-w-sm flex-1 md:block lg:max-xl:w-10 lg:max-xl:flex-none">
          {/* Beside the full menu on a narrow screen only the icon fits, and the
              field opens over the menu. */}
          <div
            className={`absolute right-0 top-0 w-full lg:max-xl:transition-[width] lg:max-xl:duration-200 lg:max-xl:focus-within:w-80 ${
              q ? 'lg:max-xl:w-80' : 'lg:max-xl:cursor-pointer lg:max-xl:[&:not(:focus-within)>input]:cursor-pointer lg:max-xl:[&:not(:focus-within)>input]:!pr-0 lg:max-xl:[&:not(:focus-within)>input]:text-transparent lg:max-xl:[&:not(:focus-within)>input]:placeholder:text-transparent'
            }`}
          >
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
              aria-label={t('searchPlaceholder')}
              onKeyDown={onSearchKey}
              className="field !h-10 !pl-10"
            />
          </div>
          {open && query && (
            <div
              data-testid="search-results-panel"
              className="panel-in sheet absolute right-0 top-full mt-2 w-full min-w-80 overflow-hidden p-1.5 shadow-lift"
            >
              {searching ? (
                <div className="px-3 py-4 small-print">
                  {t('searching')}
                </div>
              ) : results.length === 0 ? (
                <div className="px-3 py-4 small-print">
                  {t(failed ? 'searchFailed' : 'noResults')}
                </div>
              ) : (
                results.map((r) => (
                  <button
                    key={r.subjectSlug + r.chapter.slug}
                    data-testid={`search-result-${r.chapter.slug}`}
                    onClick={() => goToResult(r)}
                    className="tap-row flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-highlight-yellow/50 dark:hover:bg-white/5"
                  >
                    <BookCover mini name={resultText(r, lang).book} className="w-8" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-print text-[16.5px] text-graphite dark:text-paper">
                        {resultText(r, lang).title}
                      </span>
                      <span className="block truncate small-print">
                        {resultText(r, lang).from}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={toggle}
            aria-label={t('toggleTheme')}
            className="tap grid h-10 w-10 place-items-center rounded-xl text-graphite-soft transition-colors hover:bg-highlight-yellow/50 hover:text-graphite dark:text-paper/70 dark:hover:bg-white/10 dark:hover:text-paper"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <Link
            to="/account"
            aria-label={t('account')}
            className="tap grid h-10 w-10 place-items-center rounded-xl text-graphite-soft transition-colors hover:bg-highlight-yellow/50 hover:text-graphite dark:text-paper/70 dark:hover:bg-white/10 dark:hover:text-paper"
          >
            <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-1.5 max-md:ml-auto lg:hidden">
          <Link
            to="/account"
            aria-label={t('account')}
            className="tap grid h-11 w-11 place-items-center rounded-xl border-2 border-graphite/20 text-graphite dark:border-paper/20 dark:text-paper md:hidden"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="tap grid h-11 w-11 place-items-center rounded-xl border-2 border-graphite/20 text-graphite dark:border-paper/20 dark:text-paper"
            data-testid="mobile-menu-toggle"
            aria-label={mobileOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        // Over the page, not above it: the page must not jump down and up again.
        <div className="mobile-menu-in absolute inset-x-0 top-full max-h-[calc(100dvh-74px)] overflow-y-auto border-y-2 border-graphite/20 bg-paper shadow-menu dark:border-rule-dark dark:bg-paper-dark lg:hidden" data-lenis-prevent>
          <div className="space-y-4 p-4">
            <div className="relative md:hidden">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite/50 dark:text-paper/40" />
              <input
                data-testid="mobile-search-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={preloadSearch}
                onKeyDown={onSearchKey}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchPlaceholder')}
                className="field !pl-10"
              />
            </div>

            {query && searching && (
              <div className="small-print">
                {t('searching')}
              </div>
            )}
            {query && !searching && results.length === 0 && (
              <div className="small-print">
                {t(failed ? 'searchFailed' : 'noResults')}
              </div>
            )}
            {query &&
              results.map((r) => (
                <button
                  key={r.subjectSlug + r.chapter.slug}
                  onClick={() => goToResult(r)}
                  className="tap-row sheet-quiet sheet-link w-full px-3 py-2.5 text-left font-print text-[17px] text-graphite dark:text-paper"
                >
                  {resultText(r, lang).title}
                  <span className="block small-print">
                    {resultText(r, lang).from}
                  </span>
                </button>
              ))}

            <div className="grid grid-cols-2 gap-2 border-t-2 border-graphite/10 pt-4 dark:border-rule-dark md:!mt-0 md:grid-cols-5 md:border-t-0 md:pt-0">
              {NAV_ITEMS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  aria-current={isOn(to, loc.pathname) ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={MOBILE_LINK_CLASS}
                >
                  {t(label)}
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between border-t-2 border-graphite/10 pt-4 dark:border-rule-dark md:hidden">
              <span className="small-print">
                {t('language')}
              </span>
              <LanguageSwitcher />
            </div>

            <div className="flex items-center justify-between border-t-2 border-graphite/10 pt-4 dark:border-rule-dark md:hidden">
              <span className="small-print">
                {t('appearance')}
              </span>
              <button
                type="button"
                onClick={toggle}
                aria-label={t('toggleTheme')}
                className="tap grid h-11 w-11 place-items-center rounded-lg border-2 border-graphite/20 text-graphite dark:border-paper/20 dark:text-paper"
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
