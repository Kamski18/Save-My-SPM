import { memo, startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  Bookmark,
  Check,
  HelpCircle,
  Layers,
  Menu,
  MessageCircleQuestion,
  X,
} from 'lucide-react'
import { hydrateChapterNotes, loadChapter, loadTopicNotes } from '../lib/content'
import { CATALOG } from 'virtual:content-catalog'
import { SUBJECTS, formLabel } from '../content/subjects'
import { useDialog } from '../components/trials/use-dialog'
import BookmarkButton from '../components/BookmarkButton'
import DownloadPdfMenu from '../components/DownloadPdfMenu'
import NoteActions from '../components/NoteActions'
import PlanButton from '../components/PlanButton'
import PageHeader, { BackLink, PageMessage } from '../components/ui/page-header'
import ProgressRing from '../components/ui/progress-ring'
import { positionIn, scrollToPosition, useAnnotations } from '../lib/annotations'
import { chapterProgress, secondsToRead, setTopicRead, useNoteProgress } from '../lib/note-progress'
import { crossFade } from '../lib/page-turn'
import { DEALT } from '../lib/dealt'
import { ChapterQuestions, Flashcard, Markdown, guessLoad, loadPart } from '../lib/route-preload'
import { holdPlace } from '../lib/scroll-memory'
import { rememberChapter } from '../lib/study-loop'
import { percentOf } from '../components/ui/progress-bar'
import { printNotes } from '../lib/print'
import useCalloutReveal from '../lib/useCalloutReveal'
import { useT, localized } from '../lib/i18n'
import { subjectVars } from '../lib/subject-looks'
import '../notes-notebook.css'

// Chapters that wear the notebook look (notes-notebook.css) while the owner is
// deciding on it. To give it to every chapter, make this return true.
const notebookLook = (subject, chapter) => subject === 'physics' && chapter === 'chapter-2-pressure'

// Practice, flashcards and the Markdown renderer are only needed once the
// Notes tab has content. Keeping them out of the initial Chapter chunk lets the
// header (the LCP element on notes pages) paint much sooner.
const PRELOAD = {
  quiz: () => guessLoad(ChapterQuestions.preload),
  flash: () => guessLoad(Flashcard.preload),
}

const TABS = [
  { id: 'notes', label: 'chapter_notes', icon: BookOpen },
  { id: 'quiz', label: 'chapter_practice', icon: HelpCircle },
  { id: 'flash', label: 'chapter_flash', icon: Layers },
]

// The note language picks the heading language too, so a BM body never sits
// under an English title. Chapters without a BM title stay English.
const titleIn = (item, lang) =>
  lang === 'bm' && item?.titleBm ? item.titleBm : item?.title

// The open tab is written on the history entry, so a reload in the middle of a
// quiz comes back to the quiz. A link to the page starts a new entry without it.
const keptTab = () => window.history.state?.chapterTab
const keepTab = (tab) => window.history.replaceState({ ...window.history.state, chapterTab: tab }, '')

const twoFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

function ChapterLoading({ error, onRetry }) {
  const { t } = useT()
  if (error) {
    return (
      <div className="sheet panel-in panel-inset">
        <p className="text-sm text-graphite-soft dark:text-paper/65">{t('chapter_loadError')}</p>
        <button
          type="button"
          onClick={onRetry}
          className="tap mt-4 btn btn-primary"
        >
          {t('chapter_retry')}
        </button>
      </div>
    )
  }

  return (
    <div
      className="sheet panel-in panel-inset min-h-screen"
      aria-busy="true"
    >
      <p className="small-print">
        {t('chapter_loading')}
      </p>
      <div className="mt-5 space-y-3" aria-hidden="true">
        <div className="h-7 w-2/3 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
        <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
        <div className="h-3 w-11/12 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
        <div className="h-3 w-4/5 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
        <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
      </div>
    </div>
  )
}

function NoteBodyLoading() {
  return (
    <div className="min-h-screen space-y-3" aria-busy="true">
      <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
      <div className="h-3 w-11/12 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
      <div className="h-3 w-4/5 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
    </div>
  )
}

// Something on the page that did not arrive. It tries again by itself when the
// connection comes back.
function PartError({ onRetry }) {
  const { t } = useT()
  useEffect(() => {
    window.addEventListener('online', onRetry)
    return () => window.removeEventListener('online', onRetry)
  }, [onRetry])
  return (
    <div className="flex flex-wrap items-center gap-4">
      <p role="status" className="text-[16px] text-graphite-soft dark:text-paper/75">{t('chapter_partError')}</p>
      <button type="button" onClick={onRetry} className="tap btn btn-quiet">
        {t('chapter_retry')}
      </button>
    </div>
  )
}

// The code of a tab may still be on its way, or have failed to come.
function TabCode({ part, children }) {
  const [state, setState] = useState(() => (part.isLoaded() ? 'ready' : 'loading'))
  const load = useCallback(() => {
    setState('loading')
    loadPart(part.preload).then(
      () => setState('ready'),
      () => setState('failed'),
    )
  }, [part])
  useEffect(() => {
    if (!part.isLoaded()) load()
  }, [part, load])
  if (state === 'ready') return children
  if (state === 'loading') return <TabLoading />
  return (
    <div className="sheet panel-inset">
      <PartError onRetry={load} />
    </div>
  )
}

function TabLoading() {
  return (
    <div className="mt-6 space-y-3" aria-busy="true">
      <div className="sheet h-20 w-full motion-safe:animate-pulse" />
      <div className="sheet h-20 w-full motion-safe:animate-pulse" />
      <div className="sheet h-20 w-5/6 motion-safe:animate-pulse" />
    </div>
  )
}

// A topic counts as read once the reader has spent some time in it and reached
// its end. The button does the same by hand, and can undo it.
function TopicRead({ articleRef, length, read, onChange }) {
  const { t } = useT()
  const endRef = useRef(null)
  const settled = useRef(read)

  useEffect(() => {
    if (settled.current || !('IntersectionObserver' in window)) return undefined
    let inView = false
    let reachedEnd = false
    let seconds = 0
    const needed = secondsToRead(length)
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === endRef.current) reachedEnd = reachedEnd || entry.isIntersecting
        else inView = entry.isIntersecting
      }
    })
    observer.observe(articleRef.current)
    observer.observe(endRef.current)
    const timer = setInterval(() => {
      if (settled.current || !inView || document.hidden) return
      seconds += 1
      if (!reachedEnd || seconds < needed) return
      settled.current = true
      onChange(true)
    }, 1000)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [articleRef, length, onChange])

  return (
    <div ref={endRef} className="mt-6 flex justify-end print:hidden" data-no-anchor>
      <button
        type="button"
        aria-pressed={read}
        data-testid="topic-read"
        onClick={() => {
          // A topic the reader unticks stays unticked for this visit.
          settled.current = true
          onChange(!read)
        }}
        className={`tap btn btn-quiet ${read ? '!border-graphite !bg-highlight-green !text-graphite' : ''}`}
      >
        <Check className={`h-4 w-4 ${read ? '' : 'opacity-40'}`} strokeWidth={3} aria-hidden="true" />
        {read ? t('progress_read') : t('progress_markRead')}
      </button>
    </div>
  )
}

function ChapterRing({ progress, id }) {
  return (
    <ProgressRing size={48} percent={percentOf(progress.done, progress.total)}>
      <span className="text-2xl text-graphite dark:text-paper">{id}</span>
    </ProgressRing>
  )
}

// A topic's number, ticked and green once it has been read.
function TopicMark({ id, read, large = false }) {
  const { t } = useT()
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border-2 font-hand font-bold leading-none tabular-nums ${
        large ? `h-11 w-11 ${String(id).length > 3 ? 'text-lg' : 'text-2xl'}` : `h-8 w-8 ${String(id).length > 2 ? 'text-[15px]' : 'text-lg'}`
      } ${
        read
          ? 'border-graphite bg-highlight-green text-graphite dark:border-paper/30'
          : 'border-graphite/30 text-graphite dark:border-paper/30 dark:text-paper'
      }`}
    >
      {read ? <Check className={large ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={3} aria-label={t('progress_read')} /> : id}
    </span>
  )
}

const TopicNotes = memo(function TopicNotes({
  topic,
  copy,
  force,
  priority,
  lang = 'en',
  subjectSlug,
  chapterSlug,
  read = false,
  topicTotal = 0,
}) {
  const onRead = useCallback(
    (value) => setTopicRead(subjectSlug, chapterSlug, topic.id, value, topicTotal),
    [subjectSlug, chapterSlug, topic.id, topicTotal],
  )
  const ref = useRef(null)
  const bodyRef = useRef(null)
  // Animates the \info{} / \definition{} boxes inside this topic when they scroll
  // into view. It watches for boxes that render late (lazy Markdown), so it needs
  // no dependencies on the note text.
  useCalloutReveal(ref)
  const [ready, setReady] = useState(Boolean(priority))
  const [notes, setNotes] = useState(null)
  const [notesError, setNotesError] = useState(false)
  const show = ready || force
  const retry = useCallback(() => setNotesError(false), [])
  // `topic.notes` (English) and `topic.notesBm` are filled by the loader (or by
  // PDF hydration), so reading the active language's field as a fallback avoids
  // a second state update when the chapter is re-rendered with hydrated topics.
  const source =
    notes ??
    (lang === 'bm'
      ? typeof topic.notesBm === 'string'
        ? topic.notesBm
        : null
      : typeof topic.notes === 'string'
        ? topic.notes
        : null)

  // Parse a topic's Markdown only when it is about to enter the viewport. A
  // chapter with five long topics otherwise does all the parsing in one go and
  // blocks the main thread on a phone.
  useEffect(() => {
    if (show) return undefined
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) {
      setReady(true)
      return undefined
    }
    // Topics above the viewport must not count as visible: on a restored deep
    // scroll position that would parse every earlier topic at once.
    const rect = node.getBoundingClientRect()
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.top < window.innerHeight + 200 &&
      rect.bottom > -200
    ) {
      setReady(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setReady(true)
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [show])

  // Switching language (or a hydrated chapter cloning its topics) must drop
  // the held text, otherwise `notes ?? cached` would keep showing the previous
  // language's body and the load effect below would never fire.
  useEffect(() => {
    setNotes(null)
    setNotesError(false)
  }, [topic, lang])

  useEffect(() => {
    if (!show || source !== null || notesError) return undefined
    let live = true
    loadTopicNotes(topic, lang)
      .then((text) => {
        // The body is below the fold. Rendering it as a transition lets React
        // keep header/tab interactions responsive while a long note (and its
        // formulas) is parsed.
        if (live) startTransition(() => setNotes(text))
      })
      .catch(() => {
        if (live) setNotesError(true)
      })
    return () => {
      live = false
    }
  }, [show, source, notesError, topic, lang])

  return (
    <article
      ref={ref}
      id={`topic-${topic.id}`}
      data-topic-id={String(topic.id)}
      data-testid={`topic-${topic.id}`}
      className="topic-card group scroll-mt-[4.5rem] border-b border-rule py-8 first:pt-0 last:border-b-0 dark:border-rule-dark"
    >
      {/* On paper the label and the title must not be split: the label is an
          inline-flex box, which cannot carry its own break hint, so the pair
          is grouped here instead. */}
      <div className="topic-head flex items-start gap-3">
        <span className="pt-0.5 print:hidden">
          <TopicMark large id={topic.id} read={read} />
        </span>
        <h2 className="min-w-0 max-w-3xl text-balance font-serif text-[2rem] leading-[1.1] text-graphite dark:text-paper md:text-[2.25rem]">
          {titleIn(topic, lang)}
        </h2>
      </div>
      {show ? (
        source !== null ? (
          <div className="note-body-in mt-5" ref={bodyRef}>
            <Suspense fallback={<NoteBodyLoading />}>
              {/* Keyed by language so a switch remounts the body instead of
                  diffing a tree that has reader <mark>s inside it. */}
              <Markdown
                key={lang}
                className="prose-spm max-w-none text-[16.5px] leading-7 text-graphite-soft dark:text-paper"
              >
                {source}
              </Markdown>
            </Suspense>
            <NoteActions
              rootRef={bodyRef}
              subjectSlug={subjectSlug}
              chapterSlug={chapterSlug}
              topic={topic}
              source={source}
            />
            <TopicRead articleRef={ref} length={source.length} read={read} onChange={onRead} />
          </div>
        ) : notesError ? (
          <div className="mt-6">
            <PartError onRetry={retry} />
          </div>
        ) : (
          <div
            // A screen tall, so nothing under it is seen jumping down when it opens.
            className="mt-6 min-h-screen space-y-3"
            aria-busy="true"
          >
            <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
            <div className="h-3 w-11/12 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
            <div className="h-3 w-4/5 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
          </div>
        )
      ) : (
        // Reserve roughly the height the note will need. Without this every
        // heading is near the viewport, so all topics would parse immediately.
        <div
          className="mt-6 space-y-3"
          style={{
            minHeight: `${Math.min(2200, Math.max(180, Math.round((topic.notes?.length || 0) * 0.45)))}px`,
          }}
          aria-hidden="true"
        >
          <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
          <div className="h-3 w-11/12 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
          <div className="h-3 w-4/5 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
        </div>
      )}
    </article>
  )
})

export default function Chapter() {
  const { subjectSlug, chapterSlug } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const startTab = searchParams.get('tab') === 'quiz' ? 'quiz' : 'notes'
  const { t, lang } = useT()
  const catalog = CATALOG[subjectSlug]
  const catalogChapter = catalog?.chapters?.find((item) => item.slug === chapterSlug)
  const meta = SUBJECTS.find((item) => item.slug === subjectSlug)
  // Page strings, read as copy.title etc.; each one comes from the locale file.
  const copy = useMemo(
    () => new Proxy({}, { get: (_, key) => (typeof key === 'string' ? t(`chapter_${key}`) : undefined) }),
    [t],
  )
  const [chapter, setChapter] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [tab, setTab] = useState('notes')
  // Tabs are mounted on first visit and then kept. Leaving the Notes tab used
  // to unmount every parsed topic; returning re-created all of them and parsed
  // the whole chapter again in one blocking pass.
  const [mountedTabs, setMountedTabs] = useState({ notes: true })
  const [renderAll, setRenderAll] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  // DLP subjects carry a Malay mirror of every note body. The switch is
  // chapter-level, not a site-wide toggle: it only appears on chapters that
  // actually have the parallel files.
  // When the site is in Malay, chapters with Malay notes open on them; topics
  // without a Malay file still fall back to English. Changing the site language
  // moves the notes with it, and the switch can still override it per chapter.
  const preferredNoteLang = lang === 'ms' ? 'bm' : 'en'
  const [noteLang, setNoteLang] = useState(preferredNoteLang)
  useEffect(() => {
    setNoteLang(preferredNoteLang)
  }, [preferredNoteLang])
  // The topic the reader is currently looking at, so the Practice tab can open
  // on it. Kept in sync by the IntersectionObserver below.
  const [activeTopicId, setActiveTopicId] = useState(null)
  // Reading positions saved from the hold menu, and the highlights saved on
  // this chapter's notes. Both live in localStorage (see lib/annotations).
  const { positions } = useAnnotations()
  const noteProgress = useNoteProgress()
  const position = positionIn(positions, subjectSlug, chapterSlug)

  // Where each tab was left, so coming back to the notes is coming back to the
  // line being read.
  const tabPlaces = useRef({})
  const [slide, setSlide] = useState('')

  const showTab = useCallback((nextTab) => {
    keepTab(nextTab)
    setTab(nextTab)
    setMountedTabs((current) => (current[nextTab] ? current : { ...current, [nextTab]: true }))
  }, [])

  // `place` scrolls somewhere particular in the new tab.
  const selectTab = useCallback(
    async (nextTab, place = null) => {
      if (nextTab === tab) return place?.()
      tabPlaces.current[tab] = window.scrollY
      // A tab opened for the first time has its code to fetch. A short wait here
      // beats swapping to grey boxes and again to the questions.
      await Promise.race([PRELOAD[nextTab]?.(), new Promise((resolve) => setTimeout(resolve, 300))])
      const order = TABS.map((item) => item.id)
      return crossFade(() => {
        flushSync(() => {
          setSlide(order.indexOf(nextTab) > order.indexOf(tab) ? 'next' : 'back')
          showTab(nextTab)
        })
        if (place) return place()
        // Measure the content shell, not the sticky bar: a stuck bar reports its
        // viewport position, which makes the target follow the current scroll.
        const content = document.getElementById('chapter-content')
        const bar = document.getElementById('chapter-tabs')
        const top = content.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 72
        // Above the tabs nothing moves. Past them, the tab opens where it was
        // left, or at its start.
        if (tabPlaces.current[tab] > top) {
          window.scrollTo({ top: Math.max(top, tabPlaces.current[nextTab] || 0), behavior: 'instant' })
        }
        return undefined
      })
    },
    [tab, showTab],
  )

  // A chapter without questions or flashcards has no tab for them.
  const questionCount = catalogChapter ? catalogChapter.questionCount || catalogChapter.topicQuizCount : 0
  const flashcardCount = catalogChapter?.flashcardCount || 0
  const tabs = useMemo(
    () => TABS.filter((item) => item.id === 'notes' || (item.id === 'quiz' ? questionCount : flashcardCount) > 0),
    [questionCount, flashcardCount],
  )

  // The dashboard's "Practise" links open straight on the questions.
  useEffect(() => {
    setSlide('')
    tabPlaces.current = {}
    const openTab = [keptTab(), startTab].find((id) => tabs.some((item) => item.id === id)) || 'notes'
    setTab(openTab)
    setMountedTabs({ notes: true, [openTab]: true })
    setRenderAll(false)
    setActiveTopicId(null)
    setDrawerOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectSlug, chapterSlug, startTab])

  // So the dashboard can offer to pick up here next time.
  useEffect(() => {
    if (catalogChapter) rememberChapter({ subject: subjectSlug, chapter: chapterSlug, title: catalogChapter.title })
  }, [subjectSlug, chapterSlug, catalogChapter])

  // Fetched once the page is quiet, so the tabs open at once and still open after
  // the connection drops.
  useEffect(() => {
    if (!chapter) return undefined
    const timer = setTimeout(() => tabs.forEach((item) => PRELOAD[item.id]?.()), 2500)
    return () => clearTimeout(timer)
  }, [chapter, tabs])

  // The header renders from the tiny catalog immediately; only the note body
  // waits for the chapter chunk.
  useEffect(() => {
    if (!catalogChapter) return undefined
    let live = true
    setChapter(null)
    setLoadError(false)
    loadChapter(subjectSlug, chapterSlug)
      .then((data) => {
        if (!live) return
        if (data) setChapter(data)
        else setLoadError(true)
      })
      .catch(() => {
        if (live) setLoadError(true)
      })
    return () => {
      live = false
    }
  }, [subjectSlug, chapterSlug, catalogChapter, reloadKey])

  // The page behind the mobile topic drawer must not scroll while it is open.
  const drawerRef = useDialog(drawerOpen, () => setDrawerOpen(false))
  useEffect(() => {
    if (!drawerOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [drawerOpen])

  // Give the outline a sensible active item as soon as the notes arrive. The
  // observer below only fires after a scroll, so without this the first topic
  // would look unselected on a freshly opened chapter.
  useEffect(() => {
    if (activeTopicId == null && chapter?.topics?.length) {
      setActiveTopicId(String(chapter.topics[0].id))
    }
  }, [chapter, activeTopicId])

  // Which topic section is in view while reading the notes. Runs only while the
  // Notes tab is visible; the last value is kept when switching to Practice.
  useEffect(() => {
    if (tab !== 'notes' || !chapter) return
    const elements = (chapter.topics || [])
      .map((topic) => document.getElementById(`topic-${topic.id}`))
      .filter(Boolean)
    if (!elements.length) return
    const inStrip = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inStrip.add(entry.target)
          else inStrip.delete(entry.target)
        }
        const first = elements.find((element) => inStrip.has(element))
        if (first) setActiveTopicId(first.getAttribute('data-topic-id'))
      },
      // A strip just below the sticky bars, where a linked topic starts.
      { rootMargin: `-160px 0px -${Math.max(0, window.innerHeight - 260)}px 0px`, threshold: 0 },
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [tab, chapter])

  const { prev, next } = useMemo(() => {
    if (!catalog || !catalogChapter) return {}
    const index = catalog.chapters.findIndex((item) => item.slug === catalogChapter.slug)
    return {
      prev: index > 0 ? catalog.chapters[index - 1] : null,
      next: index < catalog.chapters.length - 1 ? catalog.chapters[index + 1] : null,
    }
  }, [catalog, catalogChapter])

  const readingMinutes = catalogChapter?.readingMinutes || 0

  // Exports the Notes tab. If the reader is on another tab we switch first and
  // wait for React to flush — two frames is enough for the notes to be in the
  // DOM before we start measuring and printing it. `mode` picks the palette:
  // 'light' for paper, 'dark' for reading on screen.
  async function handleDownloadPdf(mode = 'light') {
    if (!chapter) return
    // Printing needs every topic body mounted, including ones below the fold
    // that lazy Markdown has not loaded yet. Hydrate through the same per-file
    // cache first so the DOM has real note bodies, then let React commit them.
    await hydrateChapterNotes(chapter, noteLang)
    setChapter((current) =>
      current
        ? { ...current, topics: current.topics.map((topic) => ({ ...topic })) }
        : current,
    )
    setRenderAll(true)
    showTab('notes')
    await twoFrames()
    // Notes with a chart fetch their own renderer first; until it is here they
    // are grey bars, and that is what used to be printed.
    const giveUp = performance.now() + 10000
    while (document.querySelector('#panel-notes [aria-busy="true"]') && performance.now() < giveUp) await twoFrames()
    await printNotes(mode)
  }

  // The browser's own Print, from Ctrl+P or its menu, wants every topic on the
  // page too. From the keyboard there is time to fetch them first. The menu gives
  // none, so on a computer the texts are fetched ahead, once the page is quiet.
  const printRef = useRef(null)
  printRef.current = handleDownloadPdf
  useEffect(() => {
    if (!chapter || tab !== 'notes') return undefined
    const onKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'p') return
      event.preventDefault()
      if (!event.repeat) printRef.current('light')
    }
    const onBeforePrint = () =>
      flushSync(() => {
        setChapter((current) => (current ? { ...current, topics: current.topics.map((topic) => ({ ...topic })) } : current))
        setRenderAll(true)
      })
    const canPrint = window.matchMedia('(hover: hover)').matches && !navigator.connection?.saveData
    const timer = canPrint ? setTimeout(() => guessLoad(() => hydrateChapterNotes(chapter, noteLang)), 4000) : 0
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('beforeprint', onBeforePrint)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('beforeprint', onBeforePrint)
    }
  }, [chapter, tab, noteLang])

  const onTabKeyDown = useCallback(
    (event, index) => {
      let next = index
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (index + 1) % tabs.length
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (index - 1 + tabs.length) % tabs.length
      } else if (event.key === 'Home') {
        next = 0
      } else if (event.key === 'End') {
        next = tabs.length - 1
      } else {
        return
      }
      event.preventDefault()
      const nextTab = tabs[next]
      selectTab(nextTab.id)
      requestAnimationFrame(() => document.getElementById(`tab-${nextTab.id}`)?.focus())
    },
    [selectTab, tabs],
  )

  // Topic links should work from any tab, so the Notes panel is shown first. The
  // jump goes through the router, which holds the topic in place while the notes
  // above it load; the browser's own jump ended up pages away from it.
  const jumpToTopic = useCallback(
    (event, topicId) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      setDrawerOpen(false)
      const hash = `#topic-${topicId}`
      selectTab('notes', () => {
        // Pressed again, it goes back to the topic without another step for Back.
        if (window.location.hash === hash) return holdPlace({ hash: hash.slice(1) })
        return navigate({ search: window.location.search, hash })
      })
    },
    [selectTab, navigate],
  )

  if (!catalog || !catalogChapter || !meta) {
    return (
      <PageMessage
        title={t('chapterNotFound')}
        actions={
          <Link to="/home" className="tap btn btn-primary">
            {t('allSubjects')}
          </Link>
        }
      />
    )
  }

  const view = chapter || catalogChapter
  const topics = chapter?.topics || []
  const hasBmNotes = topics.some((topic) => Boolean(topic.notesFileBm))
  const readTopics = new Set(noteProgress[`${subjectSlug}/${chapterSlug}`]?.topics || [])
  const progress = chapterProgress(noteProgress, subjectSlug, catalogChapter)
  const topicCount = chapter?.topics?.length ?? view.topicCount ?? 0
  const subjectName = localized(meta.name, lang)
  const positionTitle =
    titleIn(
      topics.find((topic) => String(topic.id) === String(position?.topic)),
      noteLang,
    ) || position?.title

  const toc = (
    <ul className="space-y-0">
      {topics.map((topic) => {
        const active = String(topic.id) === String(activeTopicId)
        return (
          <li key={topic.id}>
            <a
              href={`#topic-${topic.id}`}
              onClick={(event) => jumpToTopic(event, topic.id)}
              aria-current={active ? 'location' : undefined}
              className={`tap-row flex items-center gap-2.5 rounded-xl px-2 py-1.5 font-print text-[16px] leading-5 transition-colors ${
                active
                  ? 'bg-highlight-yellow/60 text-graphite dark:bg-highlight-yellow/15 dark:text-paper'
                  : 'text-graphite-soft hover:bg-highlight-yellow/25 hover:text-graphite dark:text-paper/65 dark:hover:bg-white/5 dark:hover:text-paper'
              }`}
            >
              <TopicMark id={topic.id} read={readTopics.has(String(topic.id))} />
              <span className="min-w-0">{titleIn(topic, noteLang)}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="page-in">
      <div className="print:hidden">
        <PageHeader
          subject={meta.name.en}
          title={titleIn(view, noteLang)}
          back={
            <BackLink to={`/subject/${subjectSlug}`} testId="back-subject">
              {subjectName}, {formLabel(meta.form, lang)}
            </BackLink>
          }
          aside={
            <ProgressRing className="max-sm:!h-[84px] max-sm:!w-[84px]" morph="ring" size={104} stroke={11} percent={percentOf(progress.done, progress.total)} label={t('progress_topics', progress)}>
              <span className="grid justify-items-center">
                <span className="text-[1.6rem] sm:text-[2rem]">
                  {progress.done}/{progress.total}
                </span>
                <span className="font-print text-[13px] font-normal sm:text-[15px]">{copy.topics}</span>
              </span>
            </ProgressRing>
          }
        >
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {position && (
              <button
                type="button"
                onClick={() => {
                  showTab('notes')
                  scrollToPosition(position)
                }}
                data-testid="continue-reading"
                title={positionTitle}
                className="tap btn btn-primary"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                {copy.continue}
              </button>
            )}
            <PlanButton to={`/subject/${subjectSlug}/${chapterSlug}`} title={titleIn(view, noteLang)} subject={meta.name.en} />
            <BookmarkButton subjectSlug={subjectSlug} chapterSlug={catalogChapter.slug} />
            <DownloadPdfMenu onSelect={handleDownloadPdf} />
            {readingMinutes > 0 && (
              <span className="small-print">
                {readingMinutes} {copy.readTime}
              </span>
            )}
          </div>
        </PageHeader>
      </div>

      {(tabs.length > 1 || hasBmNotes) && (
        <div
          id="chapter-tabs"
          className="sticky top-[72px] z-30 border-b-2 border-graphite/15 bg-paper dark:border-paper/15 dark:bg-paper-dark print:hidden"
        >
          <div className="page-container flex items-center justify-between gap-3 py-2">
            {tabs.length > 1 && (
              <div
                className="seg max-sm:flex-1 max-sm:[&>button]:flex-1 max-sm:[&>button]:px-1.5"
                role="tablist"
                aria-label={copy.chooseTab}
              >
                {tabs.map((item, index) => {
                  const Icon = item.icon
                  const active = tab === item.id
                  const count =
                    item.id === 'notes'
                      ? topicCount
                      : item.id === 'quiz'
                        ? questionCount
                        : flashcardCount
                  const preloadTab = PRELOAD[item.id]
                  return (
                    <button
                      key={item.id}
                      id={`tab-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`panel-${item.id}`}
                      tabIndex={active ? 0 : -1}
                      data-testid={`tab-${item.id}`}
                      onClick={() => selectTab(item.id)}
                      onPointerEnter={preloadTab}
                      onFocus={preloadTab}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                      className="tap"
                    >
                      <Icon className="h-4 w-4 shrink-0 max-[400px]:hidden" aria-hidden="true" />
                      <span className="whitespace-nowrap">{t(item.label)}</span>
                      {count > 0 && <span className="hidden text-[15px] tabular-nums sm:inline">{count}</span>}
                    </button>
                  )
                })}
              </div>
            )}

            {hasBmNotes && (
              <div
                aria-label={copy.notesLanguage}
                role="group"
                className="seg shrink-0 print:hidden"
              >
                {[
                  { id: 'en', label: 'EN', title: copy.notesLanguageEn },
                  { id: 'bm', label: 'BM', title: copy.notesLanguageBm },
                ].map((option) => {
                  const active = noteLang === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      title={option.title}
                      onClick={() => setNoteLang(option.id)}
                      className="tap"
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div
        id="chapter-content"
        className="page-container page-pad print:px-0 print:pt-0"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 print:block">
          <aside className="hidden lg:block print:hidden">
            <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto" data-lenis-prevent>
              <h2 className="sr-only">{copy.inThisChapter}</h2>
              {toc}
            </div>
          </aside>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            // One topic has nothing to jump to.
            className={`tap self-start lg:hidden print:hidden btn btn-quiet ${topicCount > 1 ? '' : 'hidden'}`}
            data-testid="open-toc"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            {copy.inThisChapter}
          </button>

          <div className="chapter-panels min-w-0 max-w-4xl print:block">
            {!chapter ? (
              <ChapterLoading
                error={loadError}
                onRetry={() => setReloadKey((value) => value + 1)}
              />
            ) : (
              <>
                {mountedTabs.notes && (
                  <div
                    id="panel-notes"
                    role={tabs.length > 1 ? 'tabpanel' : undefined}
                    aria-labelledby={tabs.length > 1 ? 'tab-notes' : undefined}
                    tabIndex={0}
                    hidden={tab !== 'notes'}
                    data-enter={(tab === 'notes' && slide) || undefined}
                    style={subjectVars(meta.name.en)}
                    className={`sheet chapter-panel panel-inset print:border-0 print:p-0 print:shadow-none ${notebookLook(subjectSlug, chapterSlug) ? 'notes-nb' : ''}`}
                  >
                    <div className="print-only mb-6">
                      <div className="print-meta text-xs font-print text-graphite-muted">
                        Save My SPM · {subjectName} · {copy.chapter}{' '}
                        {String(view.id).padStart(2, '0')}
                      </div>
                      <h1 className="print-title mt-2 font-serif text-3xl font-semibold text-graphite">
                        {titleIn(view, noteLang)}
                      </h1>
                      {view.blurb && (
                        <p className="print-blurb mt-2 text-sm text-graphite-soft">{view.blurb}</p>
                      )}
                    </div>

                    {/* The count and reading time already sit in the chapter header,
                        so the notes body starts on the first topic instead of
                        repeating them above every chapter. */}
                    <div className="[&>article:first-child]:pt-0">
                      {topics.map((topic, index) => (
                        <TopicNotes
                          key={`${chapter.slug}-${topic.id}`}
                          topic={topic}
                          copy={copy}
                          subjectSlug={subjectSlug}
                          chapterSlug={chapterSlug}
                          lang={noteLang}
                          read={readTopics.has(String(topic.id))}
                          topicTotal={topics.length}
                          force={renderAll}
                          priority={
                            index === 0 ||
                            (typeof window !== 'undefined' &&
                              window.location.hash === `#topic-${topic.id}`)
                          }
                        />
                      ))}
                    </div>

                    {/* The end of the notes leads on to the questions. */}
                    {questionCount > 0 ? (
                      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-graphite/30 p-4 dark:border-paper/25 print:hidden">
                        <p className="font-hand text-[1.45rem] font-bold leading-7 text-graphite dark:text-paper">
                          {t('loop_practiseLead')}
                        </p>
                        <button
                          type="button"
                          data-testid="practise-chapter"
                          onClick={() => selectTab('quiz')}
                          className="tap btn btn-primary"
                        >
                          <HelpCircle className="h-4 w-4" aria-hidden="true" />
                          {t('loop_practiseChapter')}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-graphite/30 p-4 dark:border-paper/25 print:hidden">
                        <p className="font-hand text-[1.45rem] font-bold leading-7 text-graphite dark:text-paper">
                          {copy.notClear}
                        </p>
                        <Link
                          to={`/community?ask=${encodeURIComponent(titleIn(view, noteLang))}&subject=${encodeURIComponent(meta.name.en)}&ref=${encodeURIComponent(`/subject/${subjectSlug}/${chapterSlug}`)}`}
                          data-testid="ask-chapter"
                          className="tap btn btn-quiet"
                        >
                          <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                          {t('flow_askCommunity')}
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {mountedTabs.quiz && (
                  <div
                    id="panel-quiz"
                    role="tabpanel"
                    aria-labelledby="tab-quiz"
                    tabIndex={0}
                    hidden={tab !== 'quiz'}
                    data-enter={(tab === 'quiz' && slide) || undefined}
                    className="chapter-panel"
                  >
                    <h2 className="sr-only">{copy.practice}</h2>
                    <TabCode part={ChapterQuestions}>
                      <ChapterQuestions
                        key={chapter.slug}
                        questions={chapter.questions}
                        topics={topics}
                        lang={noteLang}
                        shuffleOrder={DEALT.includes(subjectSlug)}
                        setMeta={{ subject: subjectSlug, chapter: chapterSlug, title: chapter.title }}
                      />
                    </TabCode>
                  </div>
                )}

                {mountedTabs.flash && (
                  <div
                    id="panel-flash"
                    role="tabpanel"
                    aria-labelledby="tab-flash"
                    tabIndex={0}
                    hidden={tab !== 'flash'}
                    data-enter={(tab === 'flash' && slide) || undefined}
                    className="chapter-panel"
                  >
                    <h2 className="sr-only">{copy.flash}</h2>
                    <TabCode part={Flashcard}>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(chapter.flashcards || []).map((flashcard, index) => (
                          <Flashcard
                            key={`${chapter.slug}-${noteLang}-fc-${index}`}
                            index={index}
                            front={
                              noteLang === 'bm' && flashcard.frontBm
                                ? flashcard.frontBm
                                : flashcard.front
                            }
                            back={
                              noteLang === 'bm' && flashcard.backBm
                                ? flashcard.backBm
                                : flashcard.back
                            }
                          />
                        ))}
                      </div>
                    </TabCode>
                  </div>
                )}
              </>
            )}

            <nav
              // "Next question" shortens the card, so the second click of a double
              // click on it lands here and used to leave the chapter mid-quiz.
              onClickCapture={(event) => event.detail > 1 && event.preventDefault()}
              className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 print:hidden"
            >
              {[
                { chapter: prev, label: copy.prev, testId: 'nav-prev-chapter' },
                { chapter: next, label: copy.next, testId: 'nav-next-chapter' },
              ].map(({ chapter: near, label, testId }) =>
                near ? (
                  <Link
                    key={testId}
                    to={`/subject/${subjectSlug}/${near.slug}`}
                    data-testid={testId}
                    className="tap-row sheet sheet-link flex items-center gap-3.5 p-3.5"
                  >
                    <ChapterRing progress={chapterProgress(noteProgress, subjectSlug, near)} id={near.id} />
                    <span className="min-w-0">
                      <span className="block small-print">{label}</span>
                      <span className="line-clamp-2 break-words pb-0.5 font-print text-[18px] leading-6 text-graphite dark:text-paper">
                        {titleIn(near, noteLang)}
                      </span>
                    </span>
                  </Link>
                ) : (
                  <span key={testId} className="max-sm:hidden" />
                ),
              )}
            </nav>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.inThisChapter}
          className="fixed inset-0 z-50 lg:hidden print:hidden"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="drawer-backdrop absolute inset-0 bg-graphite/45"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            ref={drawerRef}
            data-lenis-prevent
            className="drawer-panel absolute right-0 top-0 h-full w-80 max-w-[85%] overflow-auto border-l-2 border-graphite bg-paper p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] dark:border-paper/30 dark:bg-paper-dark"
          >
            <div className="flex items-center justify-between">
              <div className="title-card">
                {copy.inThisChapter}
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={copy.closeTopics}
                className="tap btn btn-sm btn-quiet w-10 !px-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3">{toc}</div>
          </aside>
        </div>
      )}
    </div>
  )
}
