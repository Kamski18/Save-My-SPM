import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  FileText,
  HelpCircle,
  Layers,
  RotateCw,
  Search,
} from 'lucide-react'
import CountUp from '../components/ui/count-up'
import Reveal from '../components/ui/reveal'
import SectionLabel from '../components/ui/section-label'
import ContentLanguageBadge from '../components/ui/content-language-badge'
import SubjectCard from '../components/SubjectCard'
import BookmarkButton from '../components/BookmarkButton'
import { SUBJECTS, FORMS, formLabel } from '../content/subjects'
import { CATALOG } from 'virtual:content-catalog'
import { useBookmarks, useContentSearch, preloadSearch } from '../lib/hooks'
import { gsap, ScrollTrigger } from '../lib/gsap'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const activeSubjects = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug])

const subjectRows = activeSubjects.map((subject) => {
  const catalog = CATALOG[subject.slug] || {}
  return {
    subject,
    chapters: catalog.chapters || [],
    chapterCount: catalog.chapterCount || 0,
    questions: catalog.questionCount || 0,
    flashcards: catalog.flashcardCount || 0,
    language: catalog.language || 'en',
  }
})

// One catalogue card per subject, not per form. Subjects taught in both forms
// are grouped by their subject code; clicking the card opens the form picker.
// Subjects with a single active form keep the direct link.
const formOrder = (id) => FORMS.findIndex((form) => form.id === id)

const subjectGroups = (() => {
  const byCode = new Map()
  for (const row of subjectRows) {
    if (!byCode.has(row.subject.code)) byCode.set(row.subject.code, [])
    byCode.get(row.subject.code).push(row)
  }

  return [...byCode.entries()].map(([code, rows]) => {
    const forms = [...rows].sort(
      (a, b) => formOrder(a.subject.form) - formOrder(b.subject.form),
    )
    const chapterCount = forms.reduce((total, row) => total + row.chapterCount, 0)
    const language = forms.some((row) => row.language === 'bm') ? 'bm' : forms[0].language
    const multiple = forms.length > 1
    const formNames = {
      en: forms.map((row) => formLabel(row.subject.form, 'en')).join(' and '),
      bm: forms.map((row) => formLabel(row.subject.form, 'bm')).join(' dan '),
    }
    // The Form 5 entry supplies the card's identity (slug, test id);
    // `form: null` keeps the meta line from naming a single form.
    const subject = multiple
      ? {
          ...forms[forms.length - 1].subject,
          form: null,
          blurb: {
            en: `${chapterCount} chapters across ${formNames.en}, with practice questions and flashcards.`,
            bm: `${chapterCount} bab merentas ${formNames.bm}, dengan soalan latihan dan flashcard.`,
          },
        }
      : forms[0].subject

    return {
      code,
      subject,
      forms,
      chapterCount,
      language,
      multiple,
    }
  })
})()

const totals = Object.values(CATALOG).reduce(
  (acc, subject) => ({
    chapters: acc.chapters + (subject.chapterCount || 0),
    questions: acc.questions + (subject.questionCount || 0),
    flashcards: acc.flashcards + (subject.flashcardCount || 0),
  }),
  { chapters: 0, questions: 0, flashcards: 0 },
)

const previewSubject = SUBJECTS.find((subject) => subject.slug === 'sejarah')
const previewChapter = CATALOG.sejarah?.chapters?.[0]
const previewTopic = { title: 'Konsep Kedaulatan' }
const previewQuestion = {
  q: 'Kedaulatan berasal daripada perkataan Yunani supernuus atau superanus yang bermaksud agung atau tertinggi. Apakah yang boleh disimpulkan tentang maksud kedaulatan?',
  choices: [
    'Kuasa tertinggi sesebuah negara yang bebas daripada kuasa luar',
    'Pengiktirafan semata-mata daripada Pertubuhan Bangsa-Bangsa Bersatu',
    'Hak sesebuah negara campur tangan dalam urusan negara lain',
    'Kebebasan sesebuah negara daripada membayar cukai kepada negara jiran',
  ],
  answer: 0,
}
const previewFlashcard = {
  front: 'Apakah definisi kedaulatan?',
  back: 'Kekuasaan tertinggi dan kewibawaan sesebuah negara yang bebas serta mempunyai hak untuk melaksanakan pemerintahan dan pentadbiran negara.',
}

// A real excerpt from the Sejarah notes, used to show what the reading
// surface actually looks like. No invented sample content.
const NOTE_EXCERPT =
  'Kedaulatan ialah kekuasaan tertinggi dan kewibawaan sesebuah negara yang bebas serta mempunyai hak untuk melaksanakan pemerintahan dan pentadbiran negara.'

const LETTERS = ['A', 'B', 'C', 'D']

const COPY = {
  hero: {
    kicker: 'Revision notes · KSSM',
    titleLead: 'Every SPM note,',
    titleAccent: 'chapter by chapter.',
    lead: 'Read the notes, answer practice questions and revise with flashcards.',
    searchPlaceholder: 'Search chapters, topics or keywords…',
    searchEmpty: 'Search for a chapter, topic or keyword.',
    searchNoResults: 'No matches.',
    cta: 'Browse all subjects',
    secondary: 'Start with History',
    stats: {
      subjects: 'subjects',
      chapters: 'chapters',
      questions: 'questions',
      flashcards: 'flashcards',
    },
  },
  preview: {
    label: 'Chapter preview',
    notes: 'Notes',
    practice: 'Practice',
    flashcards: 'Flashcards',
    open: 'Open chapter',
    definition: 'Definition',
    question: 'Practice question',
    cardQuestion: 'Question',
    answer: 'Answer',
    flip: 'Click to flip',
    saved: 'Saved in this browser',
    export: 'Download PDF',
  },
  catalogue: {
    eyebrow: 'Subject index',
    title: 'Choose a subject.',
    lead: `${subjectGroups.length} subjects, ${totals.chapters} chapters. Pick a subject to choose your form.`,
    all: 'All subjects',
    chooseForm: 'Choose a form',
  },
  inside: {
    eyebrow: 'Inside each chapter',
    title: 'One place to read, practise and review.',
    lead: 'The preview below comes straight from the Form 5 History notes.',
    hint: 'Click a tab to see an example',
    hintTouch: 'Tap or swipe to see an example',
    items: [
      {
        title: 'Short notes',
        body: 'Definitions and key facts, topic by topic.',
        icon: BookOpen,
      },
      {
        title: 'Practice questions',
        body: 'Questions with answers and explanations.',
        icon: HelpCircle,
      },
      {
        title: 'Flashcards',
        body: 'Cards for the terms and concepts worth memorising.',
        icon: Layers,
      },
      {
        title: 'Save & export',
        body: 'Keep a chapter or print the notes to PDF.',
        icon: FileText,
      },
    ],
    chapter: 'Chapter',
    noteLabel: 'Notes',
    practiceLabel: 'Practice question',
    flashLabel: 'Flashcard',
    saveLabel: 'Save chapter',
    saveHint: 'Saved in this browser. No account needed.',
    pdfLabel: 'Notes PDF',
    pdfHint: 'Open the chapter to choose a light or dark PDF theme.',
    openChapter: 'Open chapter',
  },
  closing: {
    eyebrow: 'Start revising',
    title: 'Start with one chapter.',
    lead: 'Pick a subject, then open the chapter you most need to revise.',
    primary: 'Open notes',
  },
}

function HeroSearch() {
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const { results, searching } = useContentSearch(query, 6)

  // The panel covers the hero buttons below it, so a click anywhere else has to
  // put it away again.
  useEffect(() => {
    if (!searchOpen) return undefined
    const onPointerDown = (event) => {
      if (!formRef.current?.contains(event.target)) setSearchOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [searchOpen])

  const submit = (event) => {
    event.preventDefault()
    if (results[0]) {
      navigate(`/subject/${results[0].subjectSlug}/${results[0].chapter.slug}`)
    } else {
      navigate('/home')
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="relative mt-7 max-w-2xl">
      <div className="flex h-12 items-center border border-rule bg-surface-light pl-4 pr-1.5 transition-colors focus-within:border-school focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-school dark:border-rule-dark dark:bg-surface-dark dark:focus-within:border-school-light dark:focus-within:outline-school-light">
        <Search className="h-4 w-4 shrink-0 text-graphite-muted dark:text-paper/40" aria-hidden="true" />
        <input
          data-testid="landing-hero-search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setSearchOpen(true)
          }}
          onFocus={() => {
            setSearchOpen(true)
            preloadSearch()
          }}
          placeholder={COPY.hero.searchPlaceholder}
          aria-label={COPY.hero.searchPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-graphite outline-none placeholder:text-graphite-muted/75 focus-visible:!outline-none dark:text-paper dark:placeholder:text-paper/40"
        />
        <button
          type="submit"
          className="tap inline-flex h-9 shrink-0 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </div>

      {/* Three rows plus the panel padding: the hero has no room for more, and a
          height that stops on a row boundary never cuts a result in half. */}
      {searchOpen && query.trim() && (
        <div className="panel-in absolute left-0 right-0 top-full z-20 mt-2 max-h-[182px] overflow-y-auto border border-rule bg-surface-light p-1 text-graphite shadow-menu dark:border-rule-dark dark:bg-surface-dark dark:text-paper">
          {searching ? (
            <div className="px-3 py-4 text-sm text-graphite-muted dark:text-paper/50">
              Searching…
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-4 text-sm text-graphite-muted dark:text-paper/50">
              {COPY.hero.searchNoResults}
            </div>
          ) : (
            results.map((result) => (
              <button
                key={result.subjectSlug + result.chapter.slug}
                type="button"
                onClick={() =>
                  navigate(`/subject/${result.subjectSlug}/${result.chapter.slug}`)
                }
                className="tap-row flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-paper-warm dark:hover:bg-white/5"
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-school-50 font-serif text-[12px] font-semibold text-school dark:bg-school-light/10 dark:text-school-light">
                  {String(result.chapter.id).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-graphite dark:text-paper">
                    {result.chapter.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-graphite-muted dark:text-paper/50">
                    {result.subjectTitle}
                  </span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-graphite-muted dark:text-paper/40" />
              </button>
            ))
          )}
        </div>
      )}
    </form>
  )
}

function PreviewFlashcard({
  label,
  minHeight = 'min-h-[220px]',
  padding = 'p-4',
  titleClass = 'text-lg',
  iconClass = 'h-3.5 w-3.5',
}) {
  const [flipped, setFlipped] = useState(false)
  const flipLabel = COPY.preview.flip

  return (
    <button
      type="button"
      onClick={() => setFlipped((value) => !value)}
      aria-pressed={flipped}
      aria-label={flipped ? flipLabel : `${flipLabel}: ${previewFlashcard.front}`}
      className={`flip-card tap-card block w-full text-left ${flipped ? 'flipped' : ''}`}
    >
      <div className={`flip-card-inner ${minHeight}`}>
        <div
          className={`flip-face flex flex-col justify-between border border-rule bg-paper ${padding} text-graphite transition-colors hover:border-school/40 dark:border-rule-dark dark:bg-white/[0.04] dark:text-paper`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
              {label}
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className={`${iconClass}`} aria-hidden="true" />
            </span>
          </div>
          <div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-school dark:text-school-light">
              {COPY.preview.cardQuestion}
            </div>
            <p className={`mt-2 font-serif leading-snug ${titleClass}`}>{previewFlashcard.front}</p>
          </div>
          <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            {flipLabel}
          </div>
        </div>

        {/* Back face: same beige surface as the front, so the flip keeps the
            light-mode paper tone instead of switching to a second colour. */}
        <div
          className={`flip-face flip-back flex flex-col justify-between border border-rule bg-paper ${padding} text-graphite transition-colors hover:border-school/40 dark:border-rule-dark dark:bg-white/[0.04] dark:text-paper`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
              {label}
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className={`${iconClass}`} aria-hidden="true" />
            </span>
          </div>
          <div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-school dark:text-school-light">
              {COPY.preview.answer}
            </div>
            <p className={`mt-2 font-serif leading-snug ${titleClass}`}>{previewFlashcard.back}</p>
          </div>
          <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            {flipLabel}
          </div>
        </div>
      </div>
    </button>
  )
}

function HeroPreview() {
  const [tab, setTab] = useState('notes')
  const tabListRef = useRef(null)
  const [indicator, setIndicator] = useState(null)
  const chapterPath = `/subject/sejarah/${previewChapter?.slug || ''}`

  // Follow the active label with one underline instead of toggling a border
  // on each button. Measured after layout so the first paint is already placed.
  useLayoutEffect(() => {
    const list = tabListRef.current
    if (!list) return undefined

    let live = true
    const place = () => {
      if (!live) return
      const active = list.querySelector('[data-active="true"]')
      if (!active) return
      const listRect = list.getBoundingClientRect()
      const rect = active.getBoundingClientRect()
      setIndicator({ left: rect.left - listRect.left, width: rect.width })
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(list)
    document.fonts?.ready.then(place).catch(() => {})
    return () => {
      live = false
      observer.disconnect()
    }
  }, [tab])

  return (
    <div
      data-hero-preview
      className="relative mx-auto w-full max-w-[430px] lg:mx-0"
    >
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -right-3 h-full w-full border border-rule bg-paper-warm dark:border-rule-dark dark:bg-white/[0.025]"
      />
      <div className="relative overflow-hidden border border-rule bg-surface-light text-graphite shadow-card dark:border-rule-dark dark:bg-surface-dark dark:text-paper">
        <div className="flex items-start justify-between gap-3 border-b border-rule px-4 py-4 dark:border-rule-dark">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-4xl leading-none text-school dark:text-school-light">
              {String(previewChapter?.id || 1).padStart(2, '0')}
            </span>
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/50">
                {COPY.preview.label}
              </div>
              <div className="mt-1 text-[11px] font-semibold text-graphite dark:text-paper">
                {previewSubject?.name.en || 'History'} · {formLabel(previewSubject?.form, 'en')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ContentLanguageBadge showLabel={false} />
            <Bookmark className="h-4 w-4 text-graphite-muted dark:text-paper/40" aria-hidden="true" />
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div ref={tabListRef} className="relative">
            <div className="flex border-b border-rule dark:border-rule-dark">
              {[
                ['notes', COPY.preview.notes],
                ['practice', COPY.preview.practice],
                ['flash', COPY.preview.flashcards],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  data-active={tab === id}
                  className={`tap px-3 pb-2 pt-1 text-[11px] font-semibold transition-colors ${
                    tab === id
                      ? 'text-graphite dark:text-paper'
                      : 'text-graphite-muted hover:text-graphite dark:text-paper/45 dark:hover:text-paper'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {indicator && (
              <span
                aria-hidden="true"
                className="preview-tab-indicator bg-school dark:bg-school-light"
                style={{
                  width: indicator.width,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
            )}
          </div>

          <div className="preview-stack mt-4">
            <div className="preview-panel" data-active={tab === 'notes'}>
              <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                {COPY.preview.notes} · {previewTopic.title}
              </div>
              <h3 className="mt-2 font-serif text-[1.55rem] leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
                {previewChapter?.title || 'Kedaulatan Negara'}
              </h3>
              <p className="mt-3 text-[13px] leading-6 text-graphite-soft dark:text-paper/65">
                {NOTE_EXCERPT}
              </p>
              <div className="mt-4 border-l-2 border-school bg-school-50 p-3 dark:border-school-light dark:bg-school-light/[0.06]">
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                  {COPY.preview.definition}
                </div>
                <p className="mt-1 text-[12px] font-medium leading-6 text-graphite dark:text-paper/80">
                  Negara berdaulat mempunyai pemerintahan, sempadan, perundangan dan rakyat.
                </p>
              </div>
            </div>

            <div className="preview-panel" data-active={tab === 'practice'}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                  {COPY.preview.question}
                </span>
                <span className="text-[10px] font-semibold tabular-nums text-graphite-muted dark:text-paper/45">
                  01 / {String(previewChapter?.questionCount || 0).padStart(2, '0')}
                </span>
              </div>
              <p className="mt-2 text-[13px] font-medium leading-snug text-graphite dark:text-paper">
                {previewQuestion.q}
              </p>
              <div className="mt-3 space-y-1.5">
                {previewQuestion.choices.map((choice, index) => {
                  const correct = index === previewQuestion.answer
                  return (
                    <div
                      key={choice}
                      className={`flex items-start gap-2 border px-2.5 py-2 text-[11px] leading-snug ${
                        correct
                          ? 'border-emerald-600/30 bg-emerald-50 text-graphite dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-paper'
                          : 'border-rule text-graphite-soft dark:border-rule-dark dark:text-paper/55'
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center text-[9px] font-bold ${
                          correct
                            ? 'bg-emerald-600 text-white'
                            : 'bg-paper-warm text-graphite-muted dark:bg-white/5 dark:text-paper/45'
                        }`}
                      >
                        {correct ? <Check className="h-3 w-3" /> : LETTERS[index]}
                      </span>
                      <span className="pt-0.5">{choice}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="preview-panel" data-active={tab === 'flash'}>
              <PreviewFlashcard label={COPY.preview.flashcards} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 dark:border-rule-dark">
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/45">
              {previewChapter?.topicCount || 0} topics · {previewChapter?.questionCount || 0} questions
            </span>
            <Link
              to={chapterPath}
              className="tap inline-flex h-8 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[10px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              {COPY.preview.open}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section
      data-landing-hero
      className="relative overflow-hidden border-b border-rule bg-paper text-graphite dark:border-rule-dark dark:bg-paper-dark dark:text-paper"
    >
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 opacity-60 dark:opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[45%] hidden w-px bg-rule/70 dark:bg-rule-dark/70 lg:block"
      />

      <div className="page-container relative page-pad-hero">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-center lg:gap-16">
          <div>
            <div
              data-hero-kicker
              className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite-muted dark:text-paper/50"
            >
              <span
                data-hero-rule
                className="h-px w-8 bg-school dark:bg-school-light"
                aria-hidden="true"
              />
              {COPY.hero.kicker}
            </div>

            <h1 className="mt-6 max-w-3xl text-balance font-serif text-[3.4rem] leading-[0.92] tracking-[-0.045em] text-graphite dark:text-paper sm:text-6xl lg:text-[5.1rem]">
              <span className="hero-line-mask">
                <span data-hero-line className="block">
                  {COPY.hero.titleLead}
                </span>
              </span>
              <span className="hero-line-mask mt-1">
                <span
                  data-hero-line
                  className="block text-school dark:text-school-light"
                >
                  {COPY.hero.titleAccent}
                </span>
              </span>
            </h1>
            <p
              data-hero-fade
              className="mt-6 max-w-xl text-[15px] leading-7 text-graphite-soft dark:text-paper/60"
            >
              {COPY.hero.lead}
            </p>

            {/* Positioned so the results panel escapes the stacking contexts
                created by the GSAP fades on the later hero rows. */}
            <div data-hero-fade className="relative z-30">
              <HeroSearch />
            </div>

            <div
              data-hero-fade
              className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              <Link
                to="/home"
                data-testid="landing-hero-cta"
                className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
              >
                {COPY.hero.cta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to={`/subject/sejarah/${previewChapter?.slug || ''}`}
                className="tap inline-flex items-center gap-1.5 border-b border-graphite/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite-soft transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/65 dark:hover:border-school-light dark:hover:text-school-light"
              >
                {COPY.hero.secondary}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <dl
              data-hero-stats
              className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-5 dark:border-rule-dark sm:grid-cols-4"
            >
              {[
                [COPY.hero.stats.subjects, subjectGroups.length],
                [COPY.hero.stats.chapters, totals.chapters],
                [COPY.hero.stats.questions, totals.questions],
                [COPY.hero.stats.flashcards, totals.flashcards],
              ].map(([label, value]) => (
                <div key={label} data-hero-stat>
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
                    {label}
                  </dt>
                  <dd className="mt-1 font-serif text-3xl leading-none tracking-[-0.02em] text-graphite dark:text-paper">
                    <CountUp value={value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <HeroPreview />
        </div>
      </div>
    </section>
  )
}

function SubjectFormChoice({ group }) {
  return (
    <div
      id={`subject-forms-${group.code.toLowerCase()}`}
      data-testid={`subject-forms-${group.code.toLowerCase()}`}
      className="panel-in border-t border-rule px-2 pb-4 pt-4 dark:border-rule-dark"
    >
      <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
        {COPY.catalogue.chooseForm}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {group.forms.map((row) => (
          <Link
            key={row.subject.slug}
            to={`/subject/${row.subject.slug}`}
            data-testid={`subject-form-${row.subject.slug}`}
            className="tap-row group/form flex min-w-0 items-center justify-between gap-2 border border-rule bg-surface-light px-3 py-2.5 transition-colors hover:border-school hover:bg-school-50 dark:border-rule-dark dark:bg-white/[0.03] dark:hover:border-school-light/50 dark:hover:bg-white/[0.06]"
          >
            <span className="min-w-0">
              <span className="block font-serif text-[1.05rem] leading-tight text-graphite dark:text-paper">
                {formLabel(row.subject.form, 'en')}
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/45">
                {row.chapterCount} {row.chapterCount === 1 ? 'chapter' : 'chapters'}
              </span>
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 text-school transition-transform group-hover/form:translate-x-0.5 dark:text-school-light"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  )
}

function Catalogue() {
  const [openCode, setOpenCode] = useState(null)

  return (
    <section
      aria-labelledby="catalogue-heading"
      className="border-y border-rule bg-paper-warm/55 dark:border-rule-dark dark:bg-paper-dark"
    >
      <div className="page-container page-pad">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <SectionLabel>{COPY.catalogue.eyebrow}</SectionLabel>
            <h2
              id="catalogue-heading"
              className="mt-3 font-serif text-3xl leading-[1.02] tracking-[-0.025em] text-graphite dark:text-paper sm:text-4xl"
            >
              {COPY.catalogue.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-graphite-soft dark:text-paper/60">
              {COPY.catalogue.lead}
            </p>
          </div>
          <Link
            to="/home"
            className="tap inline-flex w-fit items-center gap-1.5 border-b border-graphite/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite-soft transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/65 dark:hover:border-school-light dark:hover:text-school-light"
          >
            {COPY.catalogue.all}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-x-10 border-b border-rule dark:border-rule-dark sm:grid-cols-2 xl:grid-cols-3">
          {subjectGroups.map((group, index) => {
            const open = openCode === group.code
            return (
              <Reveal key={group.code} delay={Math.min(index * 45, 180)} className="h-full">
                {/* Column flex, not a stacked block: the card's own h-full must
                    stop at the picker instead of resolving to the whole cell
                    and pushing the picker over the next row. */}
                <div className="flex h-full flex-col">
                  <div className="min-h-0 flex-1">
                    <SubjectCard
                      subject={group.subject}
                      index={index}
                      chapterCount={group.chapterCount}
                      language={group.language}
                      formCount={group.multiple ? group.forms.length : 0}
                      expanded={open}
                      onSelect={
                        group.multiple
                          ? () => setOpenCode(open ? null : group.code)
                          : null
                      }
                    />
                  </div>
                  {group.multiple && open ? <SubjectFormChoice group={group} /> : null}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function InsidePreview({ active, copy }) {
  const { isBookmarked } = useBookmarks()
  const chapterPath = `/subject/sejarah/${previewChapter?.slug || ''}`
  const saved = previewChapter ? isBookmarked('sejarah', previewChapter.slug) : false

  return (
    <div
      id="inside-panel"
      role="tabpanel"
      aria-labelledby={`inside-tab-${active}`}
    >
      <div className="min-h-[360px] border border-rule bg-surface-light p-5 shadow-card dark:border-rule-dark dark:bg-surface-dark sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4 dark:border-rule-dark">
          <div className="flex items-center gap-3">
            <span className="font-serif text-3xl leading-none text-school dark:text-school-light">
              {String(previewChapter?.id || 1).padStart(2, '0')}
            </span>
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
                History · {copy.chapter} {String(previewChapter?.id || 1).padStart(2, '0')}
              </div>
              <div className="mt-0.5 font-serif text-[1.05rem] text-graphite dark:text-paper">
                {previewChapter?.title}
              </div>
            </div>
          </div>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/45">
            {formLabel(previewSubject?.form, 'en')}
          </span>
        </div>

        <div key={active} className="swap-in">
          {active === 0 && (
            <div className="mt-5">
              <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                {copy.noteLabel} · {previewTopic.title}
              </div>
              <p className="mt-2 max-w-2xl text-[15px] leading-7 text-graphite-soft dark:text-paper/70">
                {NOTE_EXCERPT}
              </p>
              <div className="mt-4 border-l-2 border-school bg-school-50 p-4 dark:border-school-light dark:bg-school-light/[0.06]">
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                  {COPY.preview.definition}
                </div>
                <p className="mt-1 text-sm font-medium leading-6 text-graphite dark:text-paper/85">
                  Negara berdaulat mempunyai pemerintahan, sempadan, perundangan dan rakyat.
                </p>
              </div>
              <p className="mt-4 text-sm leading-7 text-graphite-soft dark:text-paper/65">
                Kedaulatan terbahagi kepada beberapa jenis: kedaulatan tradisional, moden,
                undang-undang, politik dan antarabangsa. Setiap jenis menekankan cara kuasa
                tertinggi itu diiktiraf dan dilaksanakan.
              </p>
            </div>
          )}

          {active === 1 && (
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
                  {copy.practiceLabel}
                </span>
                <span className="text-[10px] font-semibold tabular-nums text-graphite-muted dark:text-paper/45">
                  01 / {String(previewChapter?.questionCount || 0).padStart(2, '0')}
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-base font-medium leading-snug text-graphite dark:text-paper">
                {previewQuestion.q}
              </p>
              <div className="mt-4 space-y-2">
                {previewQuestion.choices.map((choice, index) => {
                  const correct = index === previewQuestion.answer
                  return (
                    <div
                      key={choice}
                      className={`flex items-start gap-2.5 border px-3 py-2.5 text-[13px] leading-relaxed ${
                        correct
                          ? 'border-emerald-600/30 bg-emerald-50 text-graphite dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-paper'
                          : 'border-rule text-graphite-soft dark:border-rule-dark dark:text-paper/60'
                      }`}
                    >
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center text-[10px] font-bold ${
                          correct
                            ? 'bg-emerald-600 text-white'
                            : 'bg-paper-warm text-graphite-muted dark:bg-white/5 dark:text-paper/45'
                        }`}
                      >
                        {correct ? <Check className="h-3.5 w-3.5" /> : LETTERS[index]}
                      </span>
                      <span>{choice}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {active === 2 && (
            <div className="mt-5">
              <PreviewFlashcard
                label={`${copy.flashLabel} · 01`}
                minHeight="min-h-[250px]"
                padding="p-5"
                titleClass="text-xl"
                iconClass="h-4 w-4"
              />
            </div>
          )}

          {active === 3 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="border-t border-rule pt-4 dark:border-rule-dark">
                <Bookmark className="h-4 w-4 text-school dark:text-school-light" aria-hidden="true" />
                <div className="mt-3 font-serif text-lg text-graphite dark:text-paper">
                  {copy.saveLabel}
                </div>
                <p className="mt-1 text-xs leading-6 text-graphite-soft dark:text-paper/55">
                  {saved ? COPY.preview.saved : copy.saveHint}
                </p>
                <div className="mt-3">
                  {previewChapter && (
                    <BookmarkButton subjectSlug="sejarah" chapterSlug={previewChapter.slug} size="sm" />
                  )}
                </div>
              </div>
              <div className="border-t border-rule pt-4 dark:border-rule-dark">
                <FileText className="h-4 w-4 text-school dark:text-school-light" aria-hidden="true" />
                <div className="mt-3 font-serif text-lg text-graphite dark:text-paper">
                  {copy.pdfLabel}
                </div>
                <p className="mt-1 text-xs leading-6 text-graphite-soft dark:text-paper/55">
                  {copy.pdfHint}
                </p>
                <Link
                  to={chapterPath}
                  className="tap mt-3 inline-flex items-center gap-1.5 border-b border-graphite/30 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-soft transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/65"
                >
                  {copy.openChapter}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

        </div>
        <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 dark:border-rule-dark">
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
            {previewChapter?.topicCount || 0} topics · {previewChapter?.flashcardCount || 0} flashcards
          </span>
          <Link
            to={chapterPath}
            className="tap inline-flex h-8 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[10px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
          >
            {copy.openChapter}
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function InsideChapter() {
  const [active, setActive] = useState(0)
  const swipe = useRef({ x: 0, y: 0, active: false, horizontal: false })
  const suppressClick = useRef(false)
  const copy = COPY.inside
  const last = copy.items.length - 1

  const select = (index) => setActive(index)

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse') return
    suppressClick.current = false
    swipe.current = {
      x: event.clientX,
      y: event.clientY,
      active: true,
      horizontal: false,
    }
  }

  const onPointerMove = (event) => {
    const state = swipe.current
    if (!state.active) return
    const dx = event.clientX - state.x
    const dy = event.clientY - state.y
    if (!state.horizontal && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      state.horizontal = true
      suppressClick.current = true
    }
  }

  const onPointerUp = (event) => {
    const state = swipe.current
    if (!state.active) return
    state.active = false
    if (!state.horizontal) return
    const dx = event.clientX - state.x
    if (Math.abs(dx) < 44) return
    setActive((current) => {
      if (dx < 0) return current === last ? 0 : current + 1
      return current === 0 ? last : current - 1
    })
  }

  const onPointerCancel = () => {
    swipe.current.active = false
  }

  const onClickCapture = (event) => {
    if (!suppressClick.current) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  const onKeyDown = (event) => {
    let next = active
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = active === last ? 0 : active + 1
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = active === 0 ? last : active - 1
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = last
    } else {
      return
    }
    event.preventDefault()
    setActive(next)
    document.getElementById(`inside-tab-${next}`)?.focus()
  }

  return (
    <section
      aria-labelledby="inside-heading"
      className="border-b border-rule bg-paper dark:border-rule-dark dark:bg-paper-dark"
    >
      <div className="page-container page-pad">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionLabel>{copy.eyebrow}</SectionLabel>
            <h2
              id="inside-heading"
              className="mt-3 max-w-2xl font-serif text-3xl leading-[1.03] tracking-[-0.025em] text-graphite dark:text-paper sm:text-4xl lg:text-[2.8rem]"
            >
              {copy.title}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-graphite-soft dark:text-paper/60">
              {copy.lead}
            </p>
          </Reveal>
          <Reveal className="lg:col-span-5 lg:text-right" delay={70} variant="right">
            <span className="inline-flex items-center gap-2 border-b border-rule pb-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:border-rule-dark dark:text-paper/50">
              <span className="h-px w-5 bg-school dark:bg-school-light" aria-hidden="true" />
              <span className="lg:hidden">{copy.hintTouch}</span>
              <span className="hidden lg:inline">{copy.hint}</span>
            </span>
          </Reveal>
        </div>

        <Reveal className="mt-7 grid gap-6 lg:grid-cols-12 lg:gap-10" delay={60} variant="scale">
          <div className="min-w-0 lg:col-span-4">
            <div
              role="tablist"
              aria-label={copy.eyebrow}
              onKeyDown={onKeyDown}
              className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 lg:block lg:overflow-visible lg:pb-0"
            >
              {copy.items.map((item, index) => {
                const Icon = item.icon
                const selected = active === index
                return (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    id={`inside-tab-${index}`}
                    aria-selected={selected}
                    aria-controls="inside-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(index)}
                    className={`tap-row group flex min-w-[200px] shrink-0 snap-start items-start gap-3 border-l-2 px-3 py-3 text-left transition-colors lg:w-full lg:min-w-0 ${
                      selected
                        ? 'border-school bg-surface-light dark:border-school-light dark:bg-surface-dark'
                        : 'border-transparent hover:border-rule hover:bg-surface-light/60 dark:hover:border-rule-dark dark:hover:bg-white/[0.02]'
                    }`}
                  >
                    <span className="w-6 font-serif text-xl leading-none text-school dark:text-school-light">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-graphite-muted dark:text-paper/45" aria-hidden="true" />
                        <span className="block text-[13px] font-semibold text-graphite dark:text-paper">
                          {item.title}
                        </span>
                      </span>
                      <span className="mt-1 hidden text-xs leading-5 text-graphite-soft dark:text-paper/50 lg:block">
                        {item.body}
                      </span>
                    </span>
                    <ArrowRight
                      className={`mt-1 hidden h-3.5 w-3.5 shrink-0 text-school transition-opacity dark:text-school-light lg:block ${
                        selected ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <div
            data-testid="inside-swipe"
            className="swipe-panel min-w-0 lg:col-span-8"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onClickCapture={onClickCapture}
          >
            <InsidePreview active={active} copy={copy} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ClosingCTA() {
  return (
    <section className="bg-paper-warm/55 text-graphite dark:bg-navy dark:text-paper">
      <div className="page-container page-pad">
        <div className="border-y border-rule py-8 dark:border-white/10">
          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-school dark:text-school-light">
            <span className="h-px w-8 bg-school dark:bg-school-light" aria-hidden="true" />
            {COPY.closing.eyebrow}
          </div>
          <h2 className="mt-3 font-serif text-4xl leading-[0.96] tracking-[-0.035em] text-graphite dark:text-white sm:text-5xl">
            {COPY.closing.title}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-graphite-soft dark:text-white/55">{COPY.closing.lead}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/home"
              className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              {COPY.closing.primary}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const pageRef = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Respect the OS setting instead of shipping a second, invisible set of
      // animations. The page is fully readable with no motion at all.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = pageRef.current?.querySelector('[data-landing-hero]')
        if (!hero) return

        const lines = gsap.utils.toArray('[data-hero-line]', hero)
        const fadeItems = gsap.utils.toArray('[data-hero-fade]', hero)
        const stats = gsap.utils.toArray('[data-hero-stat]', hero)
        const preview = hero.querySelector('[data-hero-preview]')

        // A fixed offset is used instead of yPercent: the line masks need the
        // copy fully out of frame at every heading size, including the mobile
        // breakpoint where the line box is much shorter.
        gsap.set(lines, { y: 120 })
        gsap.set(fadeItems, { autoAlpha: 0, y: 14 })
        gsap.set(stats, { autoAlpha: 0, y: 10 })
        if (preview) {
          gsap.set(preview, { autoAlpha: 0, scale: 0.985, rotation: 0.8 })
        }

        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })

        intro
          .to(lines, { y: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform' }, 0.05)
          .fromTo(
            '[data-hero-rule]',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.7, transformOrigin: 'left' },
            0.08,
          )
          .fromTo(
            '[data-hero-kicker]',
            { autoAlpha: 0, y: 8 },
            { autoAlpha: 1, y: 0, duration: 0.5 },
            0.16,
          )
          .to(
            fadeItems,
            { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.08 },
            0.34,
          )
          .to(stats, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.05 }, 0.52)

        if (preview) {
          intro.to(
            preview,
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.8 },
            0.3,
          )
        }
      })

      // The preview drifts a few pixels as the hero leaves. Transform-only and
      // desktop-only, so phones keep their native-feeling scroll.
      mm.add(
        '(prefers-reduced-motion: no-preference) and (min-width: 1024px)',
        () => {
          const hero = pageRef.current?.querySelector('[data-landing-hero]')
          const preview = hero?.querySelector('[data-hero-preview]')
          if (!hero || !preview) return

          gsap.to(preview, {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          })
        },
      )

      return () => mm.revert()
    },
    { scope: pageRef },
  )

  return (
    <div ref={pageRef} className="page-in overflow-x-clip bg-paper dark:bg-paper-dark">
      <Hero />
      <Catalogue />
      <InsideChapter />
      <ClosingCTA />
    </div>
  )
}
