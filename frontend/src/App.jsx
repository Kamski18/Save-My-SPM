import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AdaptiveCursor from './components/AdaptiveCursor'
import 'lenis/dist/lenis.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import StreakCelebration from './components/streak/celebration'
import { useIsAdmin } from './lib/admin'

// Each page is its own chunk. The landing route preloads its chunk in the
// generated HTML, so it still starts immediately without inflating the bundle
// that chapter visitors download.
const Landing = lazy(() => import('./pages/Landing'))
const Home = lazy(() => import('./pages/Home'))
const Subject = lazy(() => import('./pages/Subject'))
const Chapter = lazy(() => import('./pages/Chapter'))
const Bookmarks = lazy(() => import('./pages/Bookmarks'))
const Trials = lazy(() => import('./pages/Trials'))
const Trial = lazy(() => import('./pages/Trial'))
const TrialPaper = lazy(() => import('./pages/TrialPaper'))
const TopicalTopic = lazy(() => import('./pages/TopicalTopic'))
const Account = lazy(() => import('./pages/Account'))
const Analysis = lazy(() => import('./pages/Analysis'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Challenges = lazy(() => import('./pages/Challenges'))
const Community = lazy(() => import('./pages/Community'))
const NotFound = lazy(() => import('./pages/NotFound'))
// Only fetched once the database says this session may moderate.
const Admin = lazy(() => import('./pages/Admin'))

// Four Form 5 chapters shipped with KBSM-era placeholder slugs that matched
// nothing in the KSSM textbook. The titles and slugs are now correct, so the
// old URLs (which were live) redirect rather than 404.
const RENAMED = {
  'bab-6-pengukuhan-negara-dan-bangsa-malaysia': 'bab-6-cabaran-selepas-pembentukan-malaysia',
  'bab-7-sistem-pemerintahan-dan-pentadbiran-malaysia': 'bab-7-membina-kesejahteraan-negara',
  'bab-8-pembangunan-dan-perpaduan-untuk-kesejahteraan': 'bab-8-membina-kemakmuran-negara',
  'bab-9-malaysia-dalam-kerjasama-antarabangsa': 'bab-9-dasar-luar-malaysia',
}

// No link points at /admin and no page mentions it. An ordinary reader who types
// the address gets the same 404 as any other unknown one, and the admin chunk is
// never downloaded for them; the database policies are what actually protect it.
function AdminRoute() {
  const { ready, isAdmin } = useIsAdmin()
  if (!ready) return null
  return isAdmin ? <Admin /> : <NotFound />
}

// The shape of most pages: a title, then a row of tiles.
function RouteLoading() {
  return (
    <div className="page-container pt-6 sm:pt-9" aria-busy="true">
      <div className="h-14 w-56 rounded-2xl bg-graphite/10 motion-safe:animate-pulse dark:bg-paper/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="sheet-quiet h-32 motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  )
}

// BrowserRouter keeps its own history but does not reset the window scroll
// position. Without this, opening a chapter from a button near the footer
// drops the reader at the same offset on the new page — usually its footer.
function ScrollToTop() {
  const { pathname, search, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView()
        return
      }
    }

    // `html { scroll-behavior: smooth }` also applies to programmatic scrolls,
    // which makes every route change animate slowly from the old offset. Turn
    // it off for this one jump, then restore it for in-page anchors.
    const root = document.documentElement
    const previous = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
    root.style.scrollBehavior = previous
  }, [pathname, search, hash])

  return null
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
        const update = (time) => lenis.raf(time * 1000)
        const onScroll = () => ScrollTrigger.update()

        lenis.on('scroll', onScroll)
        gsap.ticker.add(update)
        gsap.ticker.lagSmoothing(0)

        stop = () => {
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

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <AdaptiveCursor />
      <SmoothScroll />
      <ScrollToTop />
      <Navbar />
      <main className="app-main flex-1">
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/home" element={<Home />} />
            <Route path="/subject/:subjectSlug" element={<Subject />} />
            <Route path="/subject/:subjectSlug/:chapterSlug" element={<Chapter />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/trials" element={<Trials />} />
            <Route path="/trials/:trialId" element={<Trial />} />
            <Route path="/trials/topical/:topicId" element={<TopicalTopic />} />
            <Route path="/trials/:trialId/paper/:paperId" element={<TrialPaper />} />
            <Route path="/account" element={<Account />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* The page was called Tools; old links and bookmarks still work. */}
            <Route path="/tools" element={<Navigate to="/dashboard" replace />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/community" element={<Community />} />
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
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <StreakCelebration />
    </div>
  )
}