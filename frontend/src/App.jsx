import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom'
import AdaptiveCursor from './components/AdaptiveCursor'
import 'lenis/dist/lenis.css'
import BetaNotice from './components/BetaNotice'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PageBoundary from './components/PageBoundary'
import StreakCelebration from './components/streak/celebration'
import { useIsAdmin } from './lib/admin'
import { useT } from './lib/i18n'
import { CLOCK_KEY } from './lib/timer'
import { changePage, watchPresses } from './lib/page-turn'
import { pageKey } from './lib/route-order'
import * as pages from './lib/route-preload'
import { arrive, enterPlace, rememberPlace, setLenis, startScrollMemory } from './lib/scroll-memory'

// Four Form 5 chapters shipped with KBSM-era placeholder slugs that matched
// nothing in the KSSM textbook. The titles and slugs are now correct, so the
// old URLs (which were live) redirect rather than 404.
const RENAMED = {
  'bab-6-pengukuhan-negara-dan-bangsa-malaysia': 'bab-6-cabaran-selepas-pembentukan-malaysia',
  'bab-7-sistem-pemerintahan-dan-pentadbiran-malaysia': 'bab-7-membina-kesejahteraan-negara',
  'bab-8-pembangunan-dan-perpaduan-untuk-kesejahteraan': 'bab-8-membina-kemakmuran-negara',
  'bab-9-malaysia-dalam-kerjasama-antarabangsa': 'bab-9-dasar-luar-malaysia',
}

// Only the owner and admins see a link to /admin. An ordinary reader who types
// the address gets the same 404 as any other unknown one, and the admin chunk is
// never downloaded for them; the database policies are what actually protect it.
function AdminRoute() {
  const { ready, isAdmin } = useIsAdmin()
  if (!ready) return null
  return isAdmin ? <pages.Admin /> : <pages.NotFound />
}

// The dashboard's timer, still in view on the other pages. Only fetched once one
// has been started.
const FloatingTimer = lazy(() => import('./components/tools/FloatingTimer'))
function timerStarted() {
  try {
    return Boolean(JSON.parse(localStorage.getItem(CLOCK_KEY) || 'null')?.endsAt)
  } catch {
    return false
  }
}

// The shape of most pages: a title, then a row of tiles. Only a first visit can
// see it, and only when the page is slow to come (the fade in waits first).
function RouteLoading() {
  return (
    <div className="late-in page-container pt-6 sm:pt-9" aria-busy="true">
      <div className="h-14 w-56 rounded-2xl bg-graphite/10 motion-safe:animate-pulse dark:bg-paper/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="sheet-quiet h-32 motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  )
}

// Lenis owns the scroll loop; GSAP's ticker advances it once per frame and
// ScrollTrigger re-reads the position from the same loop. Keeping both on one
// clock is what stops pinned/revealed content from lagging behind the page.
//
// Both libraries used to be imported at the top of this file, which put ~50 KB
// of animation code ahead of every page's first paint. Nothing needs them until
// the reader touches the page, so they load after mount instead; if that import
// ever fails the site simply keeps native scrolling.
function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let disposed = false
    let stop = () => {}

    Promise.all([import('lenis'), import('./lib/gsap')])
      .then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
        if (disposed) return

        const lenis = new Lenis({
          autoRaf: false,
          smoothWheel: true,
          lerp: 0.095,
          wheelMultiplier: 0.9,
          respectReducedMotion: true,
          stopInertiaOnNavigate: true,
        })
        setLenis(lenis)
        const update = (time) => lenis.raf(time * 1000)
        const onScroll = () => ScrollTrigger.update()

        lenis.on('scroll', onScroll)
        gsap.ticker.add(update)
        gsap.ticker.lagSmoothing(0)

        stop = () => {
          setLenis(null)
          lenis.off('scroll', onScroll)
          gsap.ticker.remove(update)
          gsap.ticker.lagSmoothing(500, 33)
          lenis.destroy()
        }
      })
      .catch(() => {})

    return () => {
      disposed = true
      stop()
    }
  }, [])

  return null
}

// What the browser tab and history call each page. A chapter, subject or paper
// uses its own heading, which arrives with its content.
const TAB_NAMES = {
  '/home': 'navSubjects',
  '/bookmarks': 'navSaved',
  '/trials': 'navPastPapers',
  '/dashboard': 'navDashboard',
  '/analysis': 'navAnalytics',
  '/community': 'navCommunity',
}
const HOME_TITLE = document.title

function useTabTitle(pathname, mainRef) {
  const { t, lang } = useT()
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '')
    const name = (text) => (document.title = `${text} · Save My SPM`)
    if (!path) document.title = HOME_TITLE
    else if (TAB_NAMES[path]) name(t(TAB_NAMES[path]))
    else {
      const read = () => {
        const text = mainRef.current?.querySelector('h1')?.textContent.trim()
        if (text) name(text)
        return Boolean(text)
      }
      if (read()) return undefined
      const observer = new MutationObserver(() => read() && observer.disconnect())
      observer.observe(mainRef.current, { childList: true, subtree: true })
      return () => observer.disconnect()
    }
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, lang])
}

// The page on screen. The address changes the moment a link is pressed, but the
// page being read stays put until the next one can be drawn, and then the two
// change over in one step (see lib/page-turn.js).
function Stage() {
  const { t } = useT()
  const location = useLocation()
  const navigationType = useNavigationType()
  const [shown, setShown] = useState(location)
  const [title, setTitle] = useState('')
  const latest = useRef(location)
  const mainRef = useRef(null)
  const swiped = useRef(false)
  const timer = useRef(false)
  timer.current ||= timerStarted()

  // A filter, a tab or an anchor on the same page needs no change of page.
  const samePage = pageKey(shown) === pageKey(location)
  const view = samePage ? location : shown
  useTabTitle(view.pathname, mainRef)

  useLayoutEffect(() => {
    const stopScroll = startScrollMemory(location)
    const stopPresses = watchPresses()
    const stopPreload = pages.preloadOnIntent()
    // iOS slides the pages itself when Back is a swipe. Animating too is a stutter.
    const onPop = (event) => {
      swiped.current = Boolean(event.hasUAVisualTransition)
    }
    window.addEventListener('popstate', onPop, true)
    return () => {
      stopScroll()
      stopPresses()
      stopPreload()
      window.removeEventListener('popstate', onPop, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useLayoutEffect(() => {
    latest.current = location
    if (shown === location) return undefined
    const back = navigationType === 'POP'
    const instant = back && swiped.current
    swiped.current = false

    if (samePage) {
      setShown(location)
      // A filter keeps its place. An anchor pressed in the page has already been
      // followed by the browser.
      if (navigationType === 'PUSH') arrive(location)
      else if (back && !location.hash) arrive(location, { restore: true })
      else enterPlace(location)
      return undefined
    }

    let live = true
    const root = document.documentElement
    const slow = setTimeout(() => (root.dataset.waiting = ''), 160)
    const done = () => {
      live = false
      clearTimeout(slow)
      delete root.dataset.waiting
    }
    pages.preloadPage(location.pathname).then(() => {
      if (!live) return
      done()
      changePage({
        from: shown,
        to: location,
        instant,
        commit() {
          // Another link was pressed while this one was getting ready.
          if (latest.current !== location) return
          rememberPlace()
          flushSync(() => setShown(location))
          arrive(location, { restore: back })
          // Keyboard and screen reader users start at the top of the new page,
          // unless the page has already put them somewhere, such as a form.
          if (!mainRef.current.contains(document.activeElement)) mainRef.current.focus({ preventScroll: true })
          setTitle(mainRef.current.querySelector('h1')?.textContent || '')
        },
      })
    })
    return done
    // Only a new address starts a change of page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  return (
    <>
      <main ref={mainRef} tabIndex={-1} className="app-main flex-1 outline-none">
        <PageBoundary key={pageKey(view)} loading={<RouteLoading />}>
          <Suspense fallback={<RouteLoading />}>
            <Routes location={view}>
              <Route path="/" element={<pages.Landing />} />
              <Route path="/home" element={<pages.Home />} />
              <Route path="/subject/:subjectSlug" element={<pages.Subject />} />
              <Route path="/subject/:subjectSlug/:chapterSlug" element={<pages.Chapter />} />
              <Route path="/bookmarks" element={<pages.Bookmarks />} />
              <Route path="/trials" element={<pages.Trials />} />
              <Route path="/trials/:trialId" element={<pages.Trial />} />
              <Route path="/trials/topical/:topicId" element={<pages.TopicalTopic />} />
              <Route path="/trials/:trialId/paper/:paperId" element={<pages.TrialPaper />} />
              <Route path="/account" element={<pages.Account />} />
              <Route path="/dashboard" element={<pages.Dashboard />} />
              {/* The page was called Tools; old links and bookmarks still work. */}
              <Route path="/tools" element={<Navigate to="/dashboard" replace />} />
              <Route path="/analysis" element={<pages.Analysis />} />
              <Route path="/analysis/redo" element={<pages.Redo />} />
              <Route path="/challenges" element={<pages.Challenges />} />
              <Route path="/community" element={<pages.Community />} />
              <Route path="/admin" element={<AdminRoute />} />
              {Object.entries(RENAMED).map(([from, to]) => (
                <Route
                  key={from}
                  // Keep the redirect case-sensitive so an old slug can never
                  // match its own new, differently-cased slug and loop forever.
                  caseSensitive
                  path={`/subject/sejarah/${from}`}
                  element={<Navigate to={`/subject/sejarah/${to}`} replace />}
                />
              ))}
              <Route path="*" element={<pages.NotFound />} />
            </Routes>
          </Suspense>
        </PageBoundary>
      </main>
      {timer.current && (
        <Suspense fallback={null}>
          <FloatingTimer pathname={view.pathname} />
        </Suspense>
      )}
      <p className="sr-only" role="status">
        {title && t('routeOpened', { title })}
      </p>
    </>
  )
}

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <AdaptiveCursor />
      <SmoothScroll />
      <BetaNotice />
      <Navbar />
      <Stage />
      <Footer />
      <StreakCelebration />
    </div>
  )
}
