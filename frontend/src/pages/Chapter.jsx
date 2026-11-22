import { lazy, memo, startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Clock3,
  HelpCircle,
  Layers,
  Menu,
  X,
} from 'lucide-react'
import { hydrateChapterNotes, loadChapter, loadTopicNotes } from '../lib/content'
import { CATALOG } from 'virtual:content-catalog'
import { SUBJECTS } from '../content/subjects'
import BookmarkButton from '../components/BookmarkButton'
import DownloadPdfMenu from '../components/DownloadPdfMenu'
import NoteActions from '../components/NoteActions'
import SectionLabel from '../components/ui/section-label'
import { Doodle } from '../components/ui/doodles'
import StatChip from '../components/ui/stat-chip'
import ContentLanguageBadge from '../components/ui/content-language-badge'
import { positionIn, scrollToPosition, useAnnotations } from '../lib/annotations'
import { printNotes } from '../lib/print'
import useCalloutReveal from '../lib/useCalloutReveal'

// Practice, flashcards and the Markdown renderer are only needed once the
// Notes tab has content. Keeping them out of the initial Chapter chunk lets the
// header (the LCP element on notes pages) paint much sooner.
const TopicQuiz = lazy(() => import('../components/TopicQuiz'))
const ChapterQuestions = lazy(() => import('../components/ChapterQuestions'))
const Flashcard = lazy(() => import('../components/Flashcard'))
const Markdown = lazy(() => import('../components/Markdown'))


const preloadQuiz = () =>
  Promise.all([
    import('../components/TopicQuiz'),
    import('../components/ChapterQuestions'),
  ]).catch(() => {})
const preloadFlashcards = () => import('../components/Flashcard').catch(() => {})

const TABS = [
  { id: 'notes', label: 'Notes', icon: BookOpen },
  { id: 'quiz', label: 'Practice', icon: HelpCircle },
  { id: 'flash', label: 'Flashcards', icon: Layers },
]

// The note language picks the heading language too, so a BM body never sits
// under an English title. Chapters without a BM title stay English.
const titleIn = (item, lang) =>
  lang === 'bm' && item?.titleBm ? item.titleBm : item?.title



const COPY = {
  notes: 'Notes',
  notesLanguage: 'Notes language',
  notesLanguageEn: 'English notes',
  notesLanguageBm: 'Bahasa Melayu notes',
  practice: 'Practice',
  practiceTitle: 'Test yourself.',
  practiceHelp: 'Pick an answer. The explanation appears after that.',
  practiceHelpOpen: 'Reveal each answer when you are ready. The questions are shuffled every visit.',
  practiceCta: 'Practice questions',
  flash: 'Flashcards',
  flashTitle: 'Review the key terms and ideas.',
  flashHelp: 'Flip a card to see the answer.',
  flashCta: 'Review flashcards',
  allSubjects: 'All subjects',
  allChapters: 'All chapters',
  chapter: 'Chapter',
  topic: 'Topic',
  topics: 'topics',
  questions: 'questions',
  flashcards: 'flashcards',
  readTime: 'min read',
  prev: 'Previous',
  next: 'Next',
  loading: 'Loading notes…',
  loadError: 'Could not load these notes.',
  retry: 'Try again',
  chooseTab: 'Choose chapter view',
  closeTopics: 'Close topic list',
  studyTools: 'Study tools',
  inThisChapter: 'In this chapter',
  chapterSummary: 'Chapter summary',
  continue: 'Continue reading',
}

function ChapterLoading({ error, onRetry }) {
  if (error) {
    return (
      <div className="panel-in border border-rule bg-surface-light panel-inset shadow-card dark:border-rule-dark dark:bg-surface-dark">
        <p className="text-sm text-graphite-soft dark:text-paper/65">{COPY.loadError}</p>
        <button
          type="button"
          onClick={onRetry}
          className="tap mt-4 h-10 border border-graphite bg-graphite px-4 text-[11px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          {COPY.retry}
        </button>
      </div>
    )
  }

  return (
    <div
      className="panel-in border border-rule bg-surface-light panel-inset shadow-card dark:border-rule-dark dark:bg-surface-dark"
      aria-busy="true"
    >
      <p className="text-[12px] font-print text-graphite-muted dark:text-paper/45">
        {COPY.loading}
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
    <div className="space-y-3" aria-busy="true">
      <div className="h-3 w-full rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
      <div className="h-3 w-11/12 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
      <div className="h-3 w-4/5 rounded bg-rule motion-safe:animate-pulse dark:bg-rule-dark" />
    </div>
  )
}

function TabLoading() {
  return (
    <div className="mt-6 space-y-3" aria-busy="true">
      <div className="h-20 w-full rounded border border-rule bg-surface-light motion-safe:animate-pulse dark:border-rule-dark dark:bg-surface-dark" />
      <div className="h-20 w-full rounded border border-rule bg-surface-light motion-safe:animate-pulse dark:border-rule-dark dark:bg-surface-dark" />
      <div className="h-20 w-5/6 rounded border border-rule bg-surface-light motion-safe:animate-pulse dark:border-rule-dark dark:bg-surface-dark" />
    </div>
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
}) {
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
    if (!show || source !== null) return undefined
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
  }, [show, source, topic, lang])

  return (
    <article
      ref={ref}
      id={`topic-${topic.id}`}
      data-topic-id={String(topic.id)}
      data-testid={`topic-${topic.id}`}
      className="topic-card group scroll-mt-36 border-b border-rule py-8 first:pt-0 last:border-b-0 dark:border-rule-dark"
    >
      {/* On paper the label and the title must not be split: the label is an
          inline-flex box, which cannot carry its own break hint, so the pair
          is grouped here instead. */}
      <div className="topic-head">
        <SectionLabel>
          {copy.topic} {String(topic.id).padStart(2, '0')}
        </SectionLabel>
        <h2 className="mt-2 max-w-3xl text-balance font-serif text-[1.65rem] leading-[1.15] tracking-[-0.025em] text-graphite dark:text-paper md:text-[1.9rem]">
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
                className="prose-spm max-w-none text-[15px] leading-7 text-graphite-soft dark:text-paper"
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
          </div>
        ) : notesError ? (
          <p className="mt-6 text-sm text-graphite-soft dark:text-paper/60">
            {copy.loadError}
          </p>
        ) : (
          <div
            className="mt-6 space-y-3"
            style={{
              minHeight: `${Math.min(2200, Math.max(180, Math.round((topic.notes?.length || 0) * 0.45)))}px`,
            }}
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
  const catalog = CATALOG[subjectSlug]
  const catalogChapter = catalog?.chapters.find((item) => item.slug === chapterSlug)
  const meta = SUBJECTS.find((item) => item.slug === subjectSlug)
  const copy = COPY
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
  const [noteLang, setNoteLang] = useState('en')
  // The topic the reader is currently looking at, so the Practice tab can open
  // on it. Kept in sync by the IntersectionObserver below.
  const [activeTopicId, setActiveTopicId] = useState(null)
  // Reading positions saved from the hold menu, and the highlights saved on
  // this chapter's notes. Both live in localStorage (see lib/annotations).
  const { positions } = useAnnotations()
  const position = positionIn(positions, subjectSlug, chapterSlug)

  const selectTab = useCallback((nextTab, { scroll = true } = {}) => {
    setTab(nextTab)
    setMountedTabs((current) =>
      current[nextTab] ? current : { ...current, [nextTab]: true },
    )
    if (!scroll) return
    // Switching tabs deep inside a long chapter would otherwise leave the
    // reader at the same absolute offset — usually the bottom of the new panel.
    // Measure the content shell, not the sticky bar: a stuck bar reports its
    // viewport position, which makes the target follow the current scroll.
    const content = document.getElementById('chapter-content')
    const bar = document.getElementById('chapter-tabs')
    if (content) {
      const barHeight = bar?.offsetHeight || 0
      const top = Math.max(
        0,
        content.getBoundingClientRect().top + window.scrollY - 64 - barHeight,
      )
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' })
    }
  }, [])

  useEffect(() => {
    setTab('notes')
    setMountedTabs({ notes: true })
    setRenderAll(false)
    setActiveTopicId(null)
    setDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [subjectSlug, chapterSlug])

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

  // Mobile topic drawer: close on Escape and stop the page behind it from
  // scrolling while the sheet is open.
  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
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
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (!visible.length) return
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        setActiveTopicId(visible[0].target.getAttribute('data-topic-id'))
      },
      { rootMargin: '0px 0px -70% 0px', threshold: 0 },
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
    selectTab('notes', { scroll: false })
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    await printNotes(mode)
  }

  const onTabKeyDown = useCallback(
    (event, index) => {
      let next = index
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (index + 1) % TABS.length
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (index - 1 + TABS.length) % TABS.length
      } else if (event.key === 'Home') {
        next = 0
      } else if (event.key === 'End') {
        next = TABS.length - 1
      } else {
        return
      }
      event.preventDefault()
      const nextTab = TABS[next]
      selectTab(nextTab.id)
      requestAnimationFrame(() => document.getElementById(`tab-${nextTab.id}`)?.focus())
    },
    [selectTab],
  )

  // Topic links should work from any tab. Showing the Notes panel first keeps
  // the anchor in the document before the browser tries to scroll to it.
  const jumpToTopic = useCallback(
    (event, topicId) => {
      setDrawerOpen(false)
      if (tab === 'notes') return
      event.preventDefault()
      selectTab('notes')
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth'
      requestAnimationFrame(() => {
        const node = document.getElementById(`topic-${topicId}`)
        if (!node) return
        node.scrollIntoView({ behavior, block: 'start' })
        window.history.replaceState(null, '', `#topic-${topicId}`)
      })
    },
    [selectTab, tab],
  )

  if (!catalog || !catalogChapter || !meta) {
    return (
      <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
        <div className="page-container-narrow page-pad">
          <SectionLabel>404</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl leading-tight tracking-[-0.03em] text-graphite dark:text-paper">
            Chapter not found.
          </h1>
          <Link
            to="/home"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-school dark:text-school-light"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to notes
          </Link>
        </div>
      </div>
    )
  }

  const view = chapter || catalogChapter
  const topics = chapter?.topics || []
  const hasBmNotes = topics.some((topic) => Boolean(topic.notesFileBm))
  const topicCount = chapter?.topics?.length ?? view.topicCount ?? 0
  const questionCount =
    chapter?.questions?.length || catalogChapter.topicQuizCount || view.questionCount || 0
  const flashcardCount = chapter?.flashcards?.length ?? view.flashcardCount ?? 0
  const subjectName = meta.name.en || meta.name.bm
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
              className={`tap-row grid grid-cols-[1.5rem_1fr] gap-2 border-l-2 px-2.5 py-2 text-[13px] leading-snug transition-colors ${
                active
                  ? 'border-school bg-school-50 font-semibold text-school dark:border-school-light dark:bg-school-light/10 dark:text-school-light'
                  : 'border-transparent text-graphite-soft hover:border-rule hover:bg-surface-light hover:text-graphite dark:text-paper/55 dark:hover:border-rule-dark dark:hover:bg-white/5 dark:hover:text-paper'
              }`}
            >
              <span className="pt-0.5 text-[10px] font-semibold tabular-nums opacity-60">
                {String(topic.id).padStart(2, '0')}
              </span>
              <span>{titleIn(topic, noteLang)}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="page-in">
      <header className="relative overflow-hidden border-b border-rule bg-surface-light text-graphite dark:border-navy-line dark:bg-navy dark:text-paper print:hidden">
        <div className="page-container relative page-pad-hero">
          <Doodle
            shape="star"
            animation="twinkle"
            className="right-[3%] top-4 hidden h-6 w-6 text-doodle-orange lg:block"
          />
          <Doodle
            shape="squiggle"
            animation="sway"
            delay={0.7}
            className="bottom-6 left-[46%] hidden h-4 w-20 text-doodle-red lg:block"
          />
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] font-print text-graphite-muted dark:text-white/40"
          >
            <Link to="/home" className="transition-colors hover:text-graphite dark:hover:text-white">
              {copy.allSubjects}
            </Link>
            <span aria-hidden>/</span>
            <Link
              to={`/subject/${subjectSlug}`}
              className="transition-colors hover:text-graphite dark:hover:text-white"
            >
              {subjectName}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-graphite dark:text-white/65">
              {copy.chapter} {String(view.id).padStart(2, '0')}
            </span>
          </nav>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <SectionLabel light>
                  {copy.chapter} {String(view.id).padStart(2, '0')} · {meta.code}
                </SectionLabel>
                {catalog.language === 'bm' ? (
                  <ContentLanguageBadge tone="dark" showLabel={false} />
                ) : null}
                <span className="text-[11px] font-print text-graphite-muted dark:text-white/35">
                  KSSM
                </span>
              </div>

              <h1 className="mt-3 text-balance font-serif text-[2.4rem] leading-[1.02] tracking-[-0.035em] text-graphite dark:text-white sm:text-4xl lg:text-5xl">
                {titleIn(view, noteLang)}
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-graphite-soft dark:text-white/60">
                {view.blurb}
              </p>

              <div
                className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-rule pt-4 dark:border-white/10"
                aria-label={copy.chapterSummary}
              >
                <StatChip tone="dark" icon={BookOpen} value={topicCount} label={copy.topics} />
                <StatChip tone="dark" icon={HelpCircle} value={questionCount} label={copy.questions} />
                <StatChip tone="dark" icon={Layers} value={flashcardCount} label={copy.flashcards} />
                {readingMinutes > 0 && (
                  <StatChip tone="dark" icon={Clock3} value={readingMinutes} label={copy.readTime} />
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
              {position && (
                <button
                  type="button"
                  onClick={() => {
                    selectTab('notes', { scroll: false })
                    scrollToPosition(position)
                  }}
                  data-testid="continue-reading"
                  className="tap inline-flex h-10 items-center gap-2 border border-school/40 bg-school-50 px-3 text-[11px] font-semibold text-school transition-colors hover:border-school hover:bg-school hover:text-white dark:border-school-light/45 dark:bg-school-light/10 dark:text-school-light dark:hover:bg-school-light dark:hover:text-graphite"
                >
                  <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="max-w-[10rem] truncate">
                    {copy.continue} · {positionTitle}
                  </span>
                </button>
              )}
              <DownloadPdfMenu tone="dark" onSelect={handleDownloadPdf} />
              <BookmarkButton tone="dark" subjectSlug={subjectSlug} chapterSlug={catalogChapter.slug} />
            </div>
          </div>
        </div>
      </header>

      <div
        id="chapter-tabs"
        className="sticky top-16 z-30 border-b border-rule bg-paper/95 backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95 print:hidden"
      >
        <div className="page-container flex items-center gap-3">
          <div
            className="grid w-full max-w-xl grid-cols-3 gap-1 py-1.5 sm:gap-2"
            role="tablist"
            aria-label={copy.chooseTab}
          >
            {TABS.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              const count =
                item.id === 'notes'
                  ? topicCount
                  : item.id === 'quiz'
                    ? questionCount
                    : flashcardCount
              const preloadTab =
                item.id === 'quiz'
                  ? preloadQuiz
                  : item.id === 'flash'
                    ? preloadFlashcards
                    : undefined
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
                  onKeyDown={(event) =>
                    onTabKeyDown(event, TABS.findIndex((tabItem) => tabItem.id === item.id))
                  }
                  className={`tap-row inline-flex h-9 items-center justify-center gap-1.5 border-b-2 px-1.5 text-[11px] font-semibold transition-colors sm:h-10 sm:gap-2 sm:px-3 sm:text-[12px] ${
                    active
                      ? 'border-school text-graphite dark:border-school-light dark:text-paper'
                      : 'border-transparent text-graphite-muted hover:border-rule hover:text-graphite dark:text-paper/50 dark:hover:border-rule-dark dark:hover:text-paper'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {count > 0 && (
                    <span
                      className={`hidden text-[10px] font-semibold tabular-nums sm:inline ${
                        active ? 'text-school dark:text-school-light' : 'text-graphite-muted/80 dark:text-paper/35'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {hasBmNotes && (
            <div
              aria-label={copy.notesLanguage}
              role="group"
              className="ml-auto flex shrink-0 items-center gap-0.5 border border-rule p-0.5 dark:border-rule-dark print:hidden"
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
                    className={`tap-row h-7 px-2 text-[12px] font-print transition-colors ${
                      active
                        ? 'bg-graphite text-paper dark:bg-paper dark:text-graphite'
                        : 'text-graphite-soft hover:text-graphite dark:text-paper/55 dark:hover:text-paper'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div
        id="chapter-content"
        className="page-container page-pad print:px-0 print:pt-0"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_250px] print:block">
          <aside className="hidden lg:block print:hidden">
            <div className="sticky top-32 border-t border-rule pt-3 dark:border-rule-dark">
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="text-[12px] font-print text-graphite-muted dark:text-paper/45">
                  {copy.inThisChapter}
                </div>
                <span className="text-[10px] font-semibold tabular-nums text-graphite-muted dark:text-paper/35">
                  {String(topics.length).padStart(2, '0')}
                </span>
              </div>
              <div className="mt-2">{toc}</div>
            </div>
          </aside>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="tap inline-flex h-10 items-center gap-2 self-start border border-rule bg-surface-light px-3 text-[11px] font-semibold text-graphite-soft dark:border-rule-dark dark:bg-surface-dark dark:text-paper/65 lg:hidden print:hidden"
            data-testid="open-toc"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            {copy.inThisChapter}
          </button>

          <main className="min-w-0 print:block">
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
                    role="tabpanel"
                    aria-labelledby="tab-notes"
                    tabIndex={0}
                    hidden={tab !== 'notes'}
                    data-active={tab === 'notes'}
                    className="chapter-panel border border-rule bg-surface-light panel-inset shadow-card dark:border-rule-dark dark:bg-surface-dark print:border-0 print:p-0 print:shadow-none"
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

                    <div className="mb-5 flex items-center justify-between gap-4 border-b border-rule pb-3 dark:border-rule-dark print:hidden">
                      <div className="flex items-center gap-2 text-[12px] font-print text-graphite-muted dark:text-paper/45">
                        <BookOpen className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
                        {copy.notes} · {topicCount} {copy.topics}
                      </div>
                      {readingMinutes > 0 && (
                        <div className="flex items-center gap-1.5 text-[12px] font-print text-graphite-muted dark:text-paper/40">
                          <Clock3 className="h-3 w-3" aria-hidden="true" />
                          {readingMinutes} {copy.readTime}
                        </div>
                      )}
                    </div>

                    {topics.map((topic, index) => (
                      <TopicNotes
                        key={`${chapter.slug}-${topic.id}`}
                        topic={topic}
                        copy={copy}
                        subjectSlug={subjectSlug}
                        chapterSlug={chapterSlug}
                        lang={noteLang}
                        force={renderAll}
                        priority={
                          index === 0 ||
                          (typeof window !== 'undefined' &&
                            window.location.hash === `#topic-${topic.id}`)
                        }
                      />
                    ))}
                  </div>
                )}

                {mountedTabs.quiz && (
                  <div
                    id="panel-quiz"
                    role="tabpanel"
                    aria-labelledby="tab-quiz"
                    tabIndex={0}
                    hidden={tab !== 'quiz'}
                    data-active={tab === 'quiz'}
                    className="chapter-panel"
                  >
                    <div className="mb-5 border-b border-rule pb-4 dark:border-rule-dark">
                      <SectionLabel>{copy.practice}</SectionLabel>
                      <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
                        {copy.practiceTitle}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-7 text-graphite-soft dark:text-paper/55">
                        {chapter.questions?.some((question) => question.choices?.length)
                          ? copy.practiceHelp
                          : copy.practiceHelpOpen}
                      </p>
                    </div>
                    <Suspense fallback={<TabLoading />}>
                      {chapter.questions?.length ? (
                        <ChapterQuestions
                          questions={chapter.questions}
                          lang={noteLang}
                          shuffleOrder={
                            subjectSlug === 'chemistry' || subjectSlug === 'chemistry-t4'
                          }
                          setMeta={{ subject: subjectSlug, chapter: chapterSlug, title: chapter.title }}
                        />
                      ) : (
                        <TopicQuiz
                          topics={topics}
                          activeTopicId={activeTopicId}
                          setMeta={{ subject: subjectSlug, chapter: chapterSlug, title: chapter.title }}
                        />
                      )}
                    </Suspense>
                  </div>
                )}

                {mountedTabs.flash && (
                  <div
                    id="panel-flash"
                    role="tabpanel"
                    aria-labelledby="tab-flash"
                    tabIndex={0}
                    hidden={tab !== 'flash'}
                    data-active={tab === 'flash'}
                    className="chapter-panel"
                  >
                    <div className="mb-5 border-b border-rule pb-4 dark:border-rule-dark">
                      <SectionLabel>{copy.flash}</SectionLabel>
                      <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
                        {copy.flashTitle}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-7 text-graphite-soft dark:text-paper/55">
                        {copy.flashHelp}
                      </p>
                    </div>
                    <Suspense fallback={<TabLoading />}>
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
                    </Suspense>
                  </div>
                )}
              </>
            )}

            <nav className="mt-10 grid border-t border-rule dark:border-rule-dark sm:grid-cols-2 print:hidden">
              {prev ? (
                <Link
                  to={`/subject/${subjectSlug}/${prev.slug}`}
                  data-testid="nav-prev-chapter"
                  className="tap-row group flex items-center gap-3 py-4 pr-4 transition-colors hover:bg-surface-light/70 dark:hover:bg-white/[0.025]"
                >
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-school transition-transform group-hover:-translate-x-0.5 dark:text-school-light"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-print text-graphite-muted dark:text-paper/40">
                      {copy.prev}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-semibold text-graphite dark:text-paper">
                      {titleIn(prev, noteLang)}
                    </span>
                  </span>
                </Link>
              ) : (
                <span />
              )}

              {next ? (
                <Link
                  to={`/subject/${subjectSlug}/${next.slug}`}
                  data-testid="nav-next-chapter"
                  className="tap-row group flex items-center justify-end gap-3 border-t border-rule py-4 text-right transition-colors hover:bg-surface-light/70 dark:border-rule-dark dark:hover:bg-white/[0.025] sm:border-l sm:border-t-0 sm:pl-6"
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-print text-graphite-muted dark:text-paper/40">
                      {copy.next}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-semibold text-graphite dark:text-paper">
                      {titleIn(next, noteLang)}
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-school transition-transform group-hover:translate-x-0.5 dark:text-school-light"
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          </main>

          <aside className="hidden xl:block print:hidden">
            <div className="sticky top-32 space-y-6">
              <div className="border-t border-rule pt-3 dark:border-rule-dark">
                <div className="text-[12px] font-print text-graphite-muted dark:text-paper/45">
                  {copy.studyTools}
                </div>
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => selectTab('quiz')}
                    className="tap-row flex w-full items-center justify-between gap-2 border-b border-rule py-2.5 text-left text-[12px] font-semibold text-graphite transition-colors hover:text-school dark:border-rule-dark dark:text-paper dark:hover:text-school-light"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
                      {copy.practiceCta}
                    </span>
                    <span className="text-[10px] tabular-nums text-graphite-muted dark:text-paper/40">
                      {questionCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('flash')}
                    className="tap-row flex w-full items-center justify-between gap-2 border-b border-rule py-2.5 text-left text-[12px] font-semibold text-graphite transition-colors hover:text-school dark:border-rule-dark dark:text-paper dark:hover:text-school-light"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
                      {copy.flashCta}
                    </span>
                    <span className="text-[10px] tabular-nums text-graphite-muted dark:text-paper/40">
                      {flashcardCount}
                    </span>
                  </button>
                </div>
              </div>

              <div className="border-t border-rule pt-3 dark:border-rule-dark">
                <div className="text-[12px] font-print text-graphite-muted dark:text-paper/45">
                  {subjectName}
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-graphite-soft dark:text-paper/50">
                  {meta.blurb?.en || meta.blurb?.bm}
                </p>
                <Link
                  to={`/subject/${subjectSlug}`}
                  className="tap mt-3 inline-flex items-center gap-1.5 border-b border-graphite/30 pb-0.5 text-[11px] font-semibold text-graphite-soft transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/60 dark:hover:border-school-light dark:hover:text-school-light"
                >
                  {copy.allChapters}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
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
            aria-label={copy.closeTopics}
            className="drawer-backdrop absolute inset-0 bg-graphite/45"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            data-lenis-prevent
            className="drawer-panel absolute right-0 top-0 h-full w-80 max-w-[85%] overflow-auto border-l border-rule bg-paper p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] dark:border-rule-dark dark:bg-paper-dark"
          >
            <div className="flex items-center justify-between border-b border-rule pb-4 dark:border-rule-dark">
              <div className="font-serif text-lg text-graphite dark:text-paper">
                {copy.inThisChapter}
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={copy.closeTopics}
                className="tap grid h-8 w-8 place-items-center border border-rule text-graphite-soft dark:border-rule-dark dark:text-paper/65"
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
