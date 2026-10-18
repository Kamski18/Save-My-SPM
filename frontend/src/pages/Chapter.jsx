import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, ListChecks, Clock, HelpCircle, Layers, Menu, X } from 'lucide-react'
import { getSubjectContent, findChapter } from '../lib/content'
import { SUBJECTS } from '../content/subjects'
import BookmarkButton from '../components/BookmarkButton'
import DownloadPdfMenu from '../components/DownloadPdfMenu'
import Timeline from '../components/Timeline'
import TopicQuiz from '../components/TopicQuiz'
import ChapterQuestions from '../components/ChapterQuestions'
import Flashcard from '../components/Flashcard'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import { printNotes } from '../lib/print'
import Markdown from '../components/Markdown'

const TABS = [
  { id: 'notes', label: { bm: 'Nota', en: 'Notes' }, icon: BookOpen },
  { id: 'key', label: { bm: 'Key Points', en: 'Key Points' }, icon: ListChecks },
  { id: 'timeline', label: { bm: 'Timeline', en: 'Timeline' }, icon: Clock },
  { id: 'quiz', label: { bm: 'Soalan', en: 'Practice' }, icon: HelpCircle },
  { id: 'flash', label: { bm: 'Flashcard', en: 'Flashcards' }, icon: Layers },
]

export default function Chapter() {
  const { subjectSlug, chapterSlug } = useParams()
  const subject = getSubjectContent(subjectSlug)
  const meta = SUBJECTS.find((s) => s.slug === subjectSlug)
  const chapter = findChapter(subjectSlug, chapterSlug)
  const { lang } = useLanguage()
  const [tab, setTab] = useState('notes')
  const [drawerOpen, setDrawerOpen] = useState(false)
  // The topic the reader is currently looking at, so the Practice tab can open
  // on it. Kept in sync by the IntersectionObserver below.
  const [activeTopicId, setActiveTopicId] = useState(null)

  useEffect(() => {
    setTab('notes')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [chapterSlug])

  // Which topic section is in view while reading the notes. Runs only while the
  // Notes tab is mounted; the last value is kept when switching to Practice.
  useEffect(() => {
    if (tab !== 'notes' || !chapter) return
    const els = (chapter.topics || [])
      .map((tp) => document.getElementById(`topic-${tp.id}`))
      .filter(Boolean)
    if (!els.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (!visible.length) return
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        setActiveTopicId(visible[0].target.getAttribute('data-topic-id'))
      },
      { rootMargin: '0px 0px -70% 0px', threshold: 0 },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [tab, chapter, chapterSlug])

  const { prev, next } = useMemo(() => {
    if (!subject || !chapter) return {}
    const i = subject.chapters.findIndex((c) => c.slug === chapter.slug)
    return {
      prev: i > 0 ? subject.chapters[i - 1] : null,
      next: i < subject.chapters.length - 1 ? subject.chapters[i + 1] : null,
    }
  }, [subject, chapter])

  // Exports the Nota tab. If the reader is on another tab we switch first and
  // wait for React to flush — two frames is enough for the notes to be in the
  // DOM before we start measuring and printing it. `mode` picks the palette:
  // 'light' for paper, 'dark' for reading on screen.
  async function handleDownloadPdf(mode = 'light') {
    if (tab !== 'notes') {
      setTab('notes')
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    }
    await printNotes(mode)
  }

  if (!subject || !chapter) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">Chapter not found</h1>
        <Link to="/" className="mt-4 inline-flex text-accent">
          ← Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
      {/* Breadcrumb */}
      <div className="print:hidden text-xs text-ink-500 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-accent">
          Home
        </Link>
        <span>/</span>
        <Link to={`/subject/${subjectSlug}`} className="hover:text-accent">
          {meta?.name[lang] || meta?.name.bm}
        </Link>
        <span>/</span>
        <span className="text-ink-700 dark:text-ink-300 truncate">Bab {chapter.id}</span>
      </div>

      {/* Header */}
      <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
        <div className="max-w-3xl">
          <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
            Bab {String(chapter.id).padStart(2, '0')} · {meta?.code}
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-ink-900 dark:text-white">
            {chapter.title}
          </h1>
          <p className="mt-3 text-base md:text-lg text-ink-600 dark:text-white leading-relaxed">
            {chapter.blurb}
          </p>
          <div className="print-only mt-3 text-xs text-ink-500">
            Save My SPM · Bab {String(chapter.id).padStart(2, '0')} · {chapter.title}
          </div>
        </div>
        <div className="print:hidden flex items-center gap-2 shrink-0">
          <DownloadPdfMenu onSelect={handleDownloadPdf} />
          <BookmarkButton subjectSlug={subjectSlug} chapterSlug={chapter.slug} />
        </div>
      </div>

      {/* Tabs */}
      <div className="print:hidden mt-8 flex gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {TABS.map((ttab) => {
          const Ic = ttab.icon
          const active = tab === ttab.id
          return (
            <button
              key={ttab.id}
              data-testid={`tab-${ttab.id}`}
              onClick={() => setTab(ttab.id)}
              className={`shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold transition-all border ${active
                  ? 'bg-primary-700 text-white border-primary-700 shadow-soft'
                  : 'bg-white dark:bg-surface-dark text-ink-700 dark:text-ink-200 border-ink-200 dark:border-ink-800 hover:border-accent/60'
                }`}
            >
              <Ic className="w-4 h-4" />
              {ttab.label[lang] || ttab.label.bm}
            </button>
          )
        })}
      </div>

      {/* Layout: sidebar + content */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 print:block">
        {/* Sidebar */}
        <aside className="print:hidden hidden lg:block">
          <div className="sticky top-24 rounded-2xl bg-white dark:bg-surface-dark border border-ink-200 dark:border-ink-800 p-4">
            <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mb-3">
              {t(lang, 'inThisChapter')}
            </div>
            <ul className="space-y-1.5 text-sm">
              {(chapter.topics || []).map((tp) => (
                <li key={tp.id}>
                  <a
                    href={`#topic-${tp.id}`}
                    className="block px-3 py-2 rounded-lg text-ink-700 dark:text-ink-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-200 transition-colors leading-snug"
                  >
                    <span className="font-bold mr-1.5 text-accent">{tp.id}</span>
                    {tp.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Mobile drawer trigger */}
        <button
          onClick={() => setDrawerOpen(true)}
          className="print:hidden lg:hidden inline-flex items-center gap-2 self-start px-3 h-9 rounded-full bg-ink-100 dark:bg-ink-800 text-sm font-semibold"
          data-testid="open-toc"
        >
          <Menu className="w-4 h-4" /> {t(lang, 'inThisChapter')}
        </button>

        {/* Content */}
        <main className="min-w-0">
          {tab === 'notes' && (
            <div className="space-y-8">
              {chapter.topics?.map((tp) => (
                <article
                  key={tp.id}
                  id={`topic-${tp.id}`}
                  data-topic-id={String(tp.id)}
                  data-testid={`topic-${tp.id}`}
                  className="topic-card rounded-2xl bg-white dark:bg-surface-dark p-6 md:p-8"
                >
                  <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                    Topik {tp.id}
                  </div>
                  <h2 className="mt-1 font-serif text-2xl md:text-3xl font-semibold tracking-tight text-ink-900 dark:text-white">
                    {tp.title}
                  </h2>
                  <Markdown className="mt-4 text-ink-700 dark:text-ink-300">
                    {tp.notes}
                  </Markdown>
                </article>
              ))}
            </div>
          )}

          {tab === 'key' && (
            <div className="rounded-2xl border-l-4 border-accent bg-accent/5 dark:bg-accent/10 p-6 md:p-8">
              <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                {t(lang, 'keyPoints')}
              </div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink-900 dark:text-ink-50">
                {lang === 'bm' ? 'Perkara penting' : 'Must-remember'}
              </h2>
              <ul className="mt-5 space-y-3">
                {(chapter.keyPoints || []).map((kp, i) => (
                  <li key={`${chapter.slug}-kp-${i}`} className="flex items-start gap-3 text-ink-800 dark:text-ink-100">
                    <span className="mt-1 inline-grid place-items-center w-6 h-6 rounded-full bg-primary-700 text-white text-xs font-bold shrink-0">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{kp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'timeline' && (
            <div className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-6 md:p-8">
              <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                {t(lang, 'timeline')}
              </div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink-900 dark:text-ink-50">
                {lang === 'bm' ? 'Susunan kronologi' : 'Chronology'}
              </h2>
              <div className="mt-6">
                <Timeline items={chapter.timeline || []} />
              </div>
            </div>
          )}

          {tab === 'quiz' &&
            (chapter.questions?.length ? (
              <ChapterQuestions questions={chapter.questions} />
            ) : (
              <TopicQuiz topics={chapter.topics || []} activeTopicId={activeTopicId} />
            ))}

          {tab === 'flash' && (
            <div>
              <div className="text-sm text-ink-500 mb-4">{t(lang, 'flashHelp')}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(chapter.flashcards || []).map((f, i) => (
                  <Flashcard key={`${chapter.slug}-fc-${i}`} index={i} front={f.front} back={f.back} />
                ))}
              </div>
            </div>
          )}

          {/* Prev / Next */}
          <div className="print:hidden mt-12 flex items-center justify-between gap-3">
            {prev ? (
              <Link
                to={`/subject/${subjectSlug}/${prev.slug}`}
                data-testid="nav-prev-chapter"
                className="group inline-flex items-center gap-3 rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark px-4 py-3 hover:border-accent/60 hover:-translate-y-0.5 transition-all max-w-[48%]"
              >
                <ArrowLeft className="w-4 h-4 text-accent group-hover:-translate-x-0.5 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                    {t(lang, 'prev')}
                  </div>
                  <div className="text-sm font-semibold truncate text-ink-900 dark:text-ink-100">
                    {prev.title}
                  </div>
                </div>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={`/subject/${subjectSlug}/${next.slug}`}
                data-testid="nav-next-chapter"
                className="group ml-auto inline-flex items-center gap-3 rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark px-4 py-3 hover:border-accent/60 hover:-translate-y-0.5 transition-all max-w-[48%] text-right"
              >
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                    {t(lang, 'next')}
                  </div>
                  <div className="text-sm font-semibold truncate text-ink-900 dark:text-ink-100">
                    {next.title}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-accent group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </main>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="print:hidden lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white dark:bg-bgapp-dark p-5 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="font-serif text-lg font-semibold">
                {t(lang, 'inThisChapter')}
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 grid place-items-center rounded-full bg-ink-100 dark:bg-ink-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-1">
              {(chapter.topics || []).map((tp) => (
                <li key={tp.id}>
                  <a
                    href={`#topic-${tp.id}`}
                    onClick={() => setDrawerOpen(false)}
                    className="block px-3 py-2.5 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 text-sm"
                  >
                    <span className="text-accent font-bold mr-1.5">{tp.id}</span>
                    {tp.title}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  )
}