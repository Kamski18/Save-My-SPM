import { createElement, lazy, useState } from 'react'
import { matchPath } from 'react-router-dom'
import { getLanguage } from './i18n'

// Every page is its own chunk. `page` keeps the loaded component beside the lazy
// one, so a page that was fetched early renders at once. React.lazy alone always
// suspends for a moment the first time, which is a flash of the loading screen.
const failures = new Set()

export function page(load) {
  let Loaded = null
  let pending = null
  const preload = () => {
    pending ||= load().then(
      (module) => {
        Loaded = module.default
        return module
      },
      (error) => {
        // Let the next try fetch it again.
        pending = null
        failures.add(() => {
          Lazy = lazy(preload)
        })
        throw error
      },
    )
    return pending
  }
  let Lazy = lazy(preload)
  function Page(props) {
    // Chosen once per mount: swapping the type later would remount the page.
    const [Component] = useState(() => Loaded || Lazy)
    return createElement(Component, props)
  }
  Page.preload = preload
  Page.isLoaded = () => Boolean(Loaded)
  return Page
}

// A lazy component keeps its first failure for good. They are replaced only when
// asked: a page that is waiting would otherwise start again by itself for ever.
export function retryFailedPages() {
  failures.forEach((renew) => renew())
  failures.clear()
}

export const Landing = page(() => import('../pages/Landing'))
export const Home = page(() => import('../pages/Home'))
export const Subject = page(() => import('../pages/Subject'))
export const Chapter = page(() => import('../pages/Chapter'))
export const Bookmarks = page(() => import('../pages/Bookmarks'))
export const Trials = page(() => import('../pages/Trials'))
export const Trial = page(() => import('../pages/Trial'))
export const TrialPaper = page(() => import('../pages/TrialPaper'))
export const TopicalTopic = page(() => import('../pages/TopicalTopic'))
export const Account = page(() => import('../pages/Account'))
export const Analysis = page(() => import('../pages/Analysis'))
export const Redo = page(() => import('../pages/Redo'))
export const Dashboard = page(() => import('../pages/Dashboard'))
export const Challenges = page(() => import('../pages/Challenges'))
export const Community = page(() => import('../pages/Community'))
export const NotFound = page(() => import('../pages/NotFound'))
// Only fetched once the database says this session may moderate, so it is left
// out of PAGES below.
export const Admin = page(() => import('../pages/Admin'))

// The renderer for notes, loaded the same way so a chapter can arrive written.
export const Markdown = page(() => import('../components/Markdown'))

// What the other tabs of a chapter need.
export const ChapterQuestions = page(() => import('../components/ChapterQuestions'))
export const Flashcard = page(() => import('../components/Flashcard'))

const PAGES = [
  ['/', Landing],
  ['/home', Home],
  ['/subject/:subjectSlug', Subject],
  ['/subject/:subjectSlug/:chapterSlug', Chapter],
  ['/bookmarks', Bookmarks],
  ['/trials', Trials],
  ['/trials/:trialId', Trial],
  ['/trials/topical/:topicId', TopicalTopic],
  ['/trials/:trialId/paper/:paperId', TrialPaper],
  ['/account', Account],
  ['/dashboard', Dashboard],
  ['/tools', Dashboard],
  ['/analysis', Analysis],
  ['/analysis/redo', Redo],
  ['/challenges', Challenges],
  ['/community', Community],
]

// A chapter's own text, and the renderer for it, so the page does not arrive
// empty. Imported on demand: the list of note files is not small.
async function chapterText({ subjectSlug, chapterSlug }) {
  const [content] = await Promise.all([import('./content'), Markdown.preload()])
  const chapter = await content.loadChapter(subjectSlug, chapterSlug)
  if (chapter?.topics?.length) await content.loadTopicNotes(chapter.topics[0], getLanguage() === 'ms' ? 'bm' : 'en')
}

// Longest a page change waits for text once the page itself is here.
const TEXT_WAIT = 400

// Fetch whatever `pathname` needs. Safe to call often: imports are cached.
// Resolves when the page can be drawn, also after a failed load, which the
// router and the chunk recovery in main.jsx then report.
export function preloadPage(pathname) {
  for (const [path, Page] of PAGES) {
    const match = matchPath(path, pathname)
    if (!match) continue
    const waits = [Page.preload()]
    if (Page === Chapter) {
      waits.push(
        Promise.race([chapterText(match.params), new Promise((resolve) => setTimeout(resolve, TEXT_WAIT))]),
      )
    }
    return Promise.allSettled(waits)
  }
  return NotFound.preload().catch(() => {})
}

// Pages being fetched only because a link might be pressed. If one of those
// fails nobody has lost anything yet, so main.jsx leaves the page alone.
let guesses = 0
export const isGuessing = () => guesses > 0

// Runs `load` as one of those. Never rejects.
export function guessLoad(load) {
  guesses += 1
  return Promise.resolve(load())
    .catch(() => {})
    .finally(() => {
      guesses -= 1
    })
}

const guess = (pathname) => guessLoad(() => preloadPage(pathname))

// For a part of a page that shows its own "Try again". Without a connection,
// reloading would only swap what is already on the screen for an error page.
export function loadPart(load) {
  if (navigator.onLine) return load()
  const loading = load()
  guessLoad(() => loading)
  return loading
}

// Every link on the site warms its page: at once on touch or keyboard focus, and
// after a short rest of the pointer, so sweeping across a grid fetches nothing.
export function preloadOnIntent() {
  let timer = 0
  const pathOf = (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!link || link.target === '_blank' || link.origin !== window.location.origin) return ''
    return link.pathname === window.location.pathname ? '' : link.pathname
  }
  const now = (event) => {
    const path = pathOf(event)
    if (path) guess(path)
  }
  const soon = (event) => {
    clearTimeout(timer)
    const path = event.pointerType === 'touch' ? '' : pathOf(event)
    if (path) timer = setTimeout(() => guess(path), 70)
  }
  const options = { passive: true, capture: true }
  document.addEventListener('pointerdown', now, options)
  document.addEventListener('focusin', now, options)
  document.addEventListener('pointerover', soon, options)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('pointerdown', now, options)
    document.removeEventListener('focusin', now, options)
    document.removeEventListener('pointerover', soon, options)
  }
}
