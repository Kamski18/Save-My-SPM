import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  Calculator,
  Download,
  FileText,
  HelpCircle,
  Layers,
  Sparkles,
  Timer,
} from 'lucide-react'
import { SUBJECTS } from '../content/subjects'
import { useT, localized } from '../lib/i18n'
import { Doodle } from '../components/ui/doodles'
import TodoList from '../components/TodoList'
import Bookshelf from '../components/bookshelf/Bookshelf'
import Reveal from '../components/ui/reveal'
import Parallax from '../components/ui/parallax'
import CountUp from '../components/ui/count-up'
import ScrollProgress from '../components/ui/scroll-progress'
import SplitWords from '../components/ui/split-words'
import { CATALOG } from 'virtual:content-catalog'

// The landing page is the notebook cover: one oversized page of paper, a marker
// headline and a real to-do list pinned to it. Everything below the fold is the
// same paper with the real catalogue on it, so the marketing page and the study
// app are the same product rather than two designs.

const activeSubjects = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug])

const subjectGroups = (() => {
  // By name, not code: Science is SAI in Form 4 and SCI in Form 5.
  const byName = new Map()
  for (const subject of activeSubjects) {
    if (!byName.has(subject.name.en)) byName.set(subject.name.en, [])
    byName.get(subject.name.en).push(subject)
  }
  return [...byName.values()].map((rows) => {
    const chapters = rows.reduce((total, row) => total + (CATALOG[row.slug]?.chapterCount || 0), 0)
    const ordered = [...rows].sort((a, b) => a.form - b.form)
    return { subject: ordered[ordered.length - 1], rows: ordered, chapters }
  })
})()

const totals = Object.values(CATALOG).reduce(
  (acc, subject) => ({
    chapters: acc.chapters + (subject.chapterCount || 0),
    questions: acc.questions + (subject.questionCount || 0),
    flashcards: acc.flashcards + (subject.flashcardCount || 0),
    subjects: acc.subjects + 1,
  }),
  { chapters: 0, questions: 0, flashcards: 0, subjects: 0 },
)


/* A doodle that drifts with the scroll. Doodle paints itself as an absolutely
   positioned shape, so the wrapper owns the placement and the drawing fills it.
   Animation happens on a composited transform, never on layout. */
function DriftDoodle({ speed = 40, className = '', ...doodle }) {
  return (
    <Parallax speed={speed} aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      <Doodle {...doodle} className="inset-0" />
    </Parallax>
  )
}

/* Small marker doodles. They are drawn as strokes only so they sit on the page
   like something sketched in the margin rather than an icon from a set. */
function Sparkle({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.5c.6 3 1.9 4.3 4.9 4.9-3 .6-4.3 1.9-4.9 4.9-.6-3-1.9-4.3-4.9-4.9 3-.6 4.3-1.9 4.9-4.9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M17.5 15.5c.3 1.4.9 2 2.3 2.3-1.4.3-2 .9-2.3 2.3-.3-1.4-.9-2-2.3-2.3 1.4-.3 2-.9 2.3-2.3Z" fill="currentColor" />
    </svg>
  )
}

function StarDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.8l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2-5.5-3-5.5 3 1.2-6.2L3.1 9.3l6.2-.8L12 2.8Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BookDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 8.5c8-3 14-3 28 2 14-5 20-5 28-2v32c-8-3-14-3-28 2-14-5-20-5-28-2v-32Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M32 10.5v32" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function RocketDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 64 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4c8 8 12 19 12 31 0 6-1 11-3 15H23c-2-4-3-9-3-15C20 23 24 12 32 4Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="28" r="6" stroke="currentColor" strokeWidth="2.4" />
      <path d="M20 42l-8 12 12-3M44 42l8 12-12-3" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M27 56c1 6 3 11 5 14 2-3 4-8 5-14" stroke="var(--doodle-flame, #F59E42)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function CurvedArrow({ className = '' }) {
  return (
    <svg viewBox="0 0 80 60" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 6c26 2 46 18 56 44"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M47 42l13 9 4-15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ToDoCard() {
  const { t } = useT()
  return (
    <div className="relative mx-auto w-full max-w-[480px] px-6 sm:px-2">
      {/* Book propped on the top-left corner, the way it sits on a real desk. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-5 -top-14 h-14 w-20 doodle-sway sm:-left-9"
      >
        <BookDoodle className="h-full w-full -rotate-12 text-doodle-blue" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 top-24 h-7 w-7 doodle-twinkle sm:-right-5"
        style={{ animationDelay: '1.4s' }}
      >
        <StarDoodle className="h-full w-full rotate-12 text-doodle-orange" />
      </span>

      <div className="relative -rotate-1 rounded-[20px] border-2 border-graphite bg-[#FFFDF3] shadow-deep">
        {/* The red margin rule, drawn the full height of the page. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[46px] w-px bg-[#F7A8A8]/80 sm:left-[58px]"
        />

        {/* Spiral binding: a column of rings that straddles the page edge. */}
        <div
          aria-hidden="true"
          className="absolute -left-3 inset-y-5 flex w-6 flex-col items-center justify-around"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className="h-3.5 w-3.5 rounded-full border-2 border-graphite bg-paper"
            />
          ))}
        </div>

        <div className="relative pl-[62px] pr-3 pt-7 sm:pl-[76px] sm:pr-5">
          <p className="font-doodle text-[23px] leading-none text-doodle-red">
            {t('landing_todoTitle')}
          </p>

          {/* Each row owns its rule, so the handwriting sits on the line exactly
              like it would on paper. Ticking, adding and removing are real. */}
          <TodoList />

          <p className="pt-4 text-right font-doodle text-[19px] leading-none text-doodle-blue">
            {t('landing_gotThis')}
          </p>
        </div>

        {/* Sticky notes taped over the page edges. They sit above the rows, so
            they must not swallow clicks meant for the list underneath. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-3 hidden rotate-6 rounded-md border-2 border-graphite bg-highlight-pink px-3 py-1.5 font-print text-[15.5px] leading-none text-graphite shadow-note sm:block sm:-right-6"
        >
          {t('landing_stickyNotes')} ✓
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 top-[52%] hidden -rotate-3 rounded-md border-2 border-graphite bg-highlight-blue px-3 py-1.5 font-print text-[15.5px] leading-none text-graphite shadow-note sm:block sm:-right-7"
        >
          {t('landing_stickyPapers')} ✓
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 -left-4 -rotate-6 rounded-md border-2 border-graphite bg-highlight-yellow px-3 py-1.5 font-print text-[15.5px] leading-none text-graphite shadow-note sm:-left-7"
        >
          {t('landing_stickyTips')} ✓
        </div>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-11 -right-2 h-16 w-11 doodle-float sm:-bottom-10 sm:-right-8 sm:h-24 sm:w-16"
        style={{ animationDelay: '0.8s' }}
      >
        <RocketDoodle className="h-full w-full rotate-6 text-doodle-red" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-24 h-10 w-14 doodle-sway sm:-bottom-11 sm:left-20 sm:h-12 sm:w-16"
        style={{ animationDelay: '0.3s' }}
      >
        <CurvedArrow className="h-full w-full -scale-y-100 rotate-6 text-doodle-red" />
      </span>
    </div>
  )
}

const AVATARS = ['bg-highlight-pink', 'bg-highlight-green', 'bg-highlight-blue', 'bg-highlight-orange']

function Hero() {
  const { t } = useT()
  return (
    <section className="relative overflow-hidden">
      {/* Taller than the hero so the parallax drift never exposes a bare edge. */}
      <Parallax
        speed={64}
        aria-hidden="true"
        className="tex-dots pointer-events-none absolute inset-x-0 -inset-y-20"
      />
      <div className="page-container relative grid grid-cols-1 gap-20 pb-16 pt-8 sm:gap-14 sm:pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-10 lg:pb-24 lg:pt-16">
        {/* The copy drifts against the page as soon as you start scrolling, so
            the first scroll already does something. */}
        <Parallax speed={-26} className="relative">
          <div className="page-in inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-green px-4 py-[7px] font-print text-[16.5px] leading-none text-graphite">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t('landing_pill')}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-3 top-[54px] h-5 w-5 doodle-twinkle sm:-left-5"
          >
            <StarDoodle className="h-full w-full -rotate-12 text-doodle-red" />
          </span>

          {/* Words rise out of their line boxes one at a time, then the red
              underline draws itself underneath. */}
          <h1 className="mt-5 font-hand sm:mt-7 text-[clamp(3rem,7.4vw,5.4rem)] font-bold leading-[0.92] tracking-[-0.02em] text-graphite dark:text-paper">
            <SplitWords text={t('landing_hero1')} stagger={0.08} />
            <br />
            <SplitWords text={t('landing_hero2')} stagger={0.08} delay={0.12} />
            <br />
            <span className="relative inline-block">
              <SplitWords text="SPM." stagger={0.08} delay={0.26} />
              <svg
                aria-hidden="true"
                viewBox="0 0 120 10"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-2.5 w-full text-doodle-red"
              >
                <path
                  d="M2 6c18-4 34-4 52-1s38 3 64-2"
                  pathLength="100"
                  className="hero-scratch"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p
            className="page-in mt-5 max-w-[34rem] text-[17px] leading-[1.65] sm:mt-7 sm:text-[18px] sm:leading-[1.75] text-graphite-soft dark:text-paper/70"
            style={{ animationDelay: '140ms' }}
          >
            {t('landing_lead')}
          </p>

          <div
            className="page-in mt-7 grid grid-cols-1 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            style={{ animationDelay: '210ms' }}
          >
            <Link
              to="/home"
              data-testid="landing-hero-cta"
              className="tap inline-flex h-[54px] items-center justify-center gap-2.5 rounded-xl border-2 border-graphite bg-highlight-yellow px-6 sm:h-[52px] font-print text-[19px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
            >
              {t('landing_primary')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/trials"
              className="tap inline-flex h-[54px] items-center justify-center gap-2.5 rounded-xl border-2 border-graphite bg-paper px-6 sm:h-[52px] font-print text-[19px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('landing_secondary')}
            </Link>
          </div>

          <div className="page-in mt-7 flex items-center gap-4 sm:mt-9" style={{ animationDelay: '280ms' }}>
            <div className="flex -space-x-3">
              {AVATARS.map((color, index) => (
                <span
                  key={color}
                  className={`grid h-9 w-9 place-items-center rounded-full border-2 border-graphite ${color} font-print text-[15.5px] text-graphite sm:h-11 sm:w-11 sm:text-[16.5px]`}
                >
                  {['A', 'S', 'M', 'N'][index]}
                </span>
              ))}
            </div>
            <p className="font-print text-[16.5px] leading-tight text-graphite/80 dark:text-paper/70 sm:text-[17px]">
              <span className="font-bold text-graphite dark:text-paper">{totals.chapters}</span> {t('landing_proof')}
            </p>
          </div>
        </Parallax>

        <Parallax speed={-44} className="relative lg:pl-4">
          <ToDoCard />
        </Parallax>
      </div>
    </section>
  )
}

function Subjects() {
  const { t } = useT()
  return (
    <section id="subjects" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative py-12 sm:py-16 lg:py-20">
        <DriftDoodle
          speed={76}
          shape="bulb"
          animation="float"
          strokeWidth={1.9}
          className="right-[7%] top-20 hidden h-11 w-11 text-doodle-orange lg:block"
        />
        <DriftDoodle
          speed={-104}
          shape="squiggle"
          animation="sway"
          delay={0.7}
          className="right-[15%] top-[9.5rem] hidden h-4 w-24 text-doodle-blue lg:block"
        />
        <Parallax speed={16} className="max-w-2xl">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-orange px-4 py-[6px] font-print text-[16.5px] leading-none text-graphite">
              {t('landing_subjectsEyebrow')}
            </div>
          </Reveal>
          <h2 className="mt-5 font-hand text-[2.1rem] sm:text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            <SplitWords text={t('landing_subjectsTitle')} />{' '}
            <SplitWords
              className="text-doodle-blue dark:text-school-light"
              text={t('landing_subjectsAccent')}
              delay={0.22}
              ink
            />
          </h2>
          <Reveal delay={170}>
            <p className="mt-4 text-[16.5px] leading-7 text-graphite-soft dark:text-paper/65">
              {t('landing_subjectsLead', { subjects: subjectGroups.length, chapters: totals.chapters, questions: totals.questions, flashcards: totals.flashcards })}
            </p>
          </Reveal>
        </Parallax>

        <Bookshelf />
      </div>
    </section>
  )
}

const INSIDE = [
  {
    icon: BookOpen,
    color: 'bg-highlight-yellow',
    title: 'landing_inside1',
    short: 'landing_inside1Short',
    body: 'landing_inside1Body',
  },
  {
    icon: HelpCircle,
    color: 'bg-highlight-green',
    title: 'landing_inside2',
    short: 'landing_inside2Short',
    body: 'landing_inside2Body',
  },
  {
    icon: Layers,
    color: 'bg-highlight-blue',
    title: 'landing_inside3',
    short: 'landing_inside3Short',
    body: 'landing_inside3Body',
  },
  {
    icon: FileText,
    color: 'bg-highlight-pink',
    title: 'landing_inside4',
    short: 'landing_inside4Short',
    body: 'landing_inside4Body',
  },
]

function Inside() {
  const { t } = useT()
  return (
    <section id="inside" className="border-t-2 border-graphite/10 bg-paper-warm/40 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="page-container relative py-12 sm:py-16 lg:py-20">
        <DriftDoodle
          speed={92}
          shape="plane"
          animation="float"
          delay={1.1}
          strokeWidth={1.9}
          className="right-[8%] top-24 hidden h-9 w-9 text-doodle-purple lg:block"
        />
        <Parallax speed={-12} className="max-w-2xl">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-green px-4 py-[6px] font-print text-[16.5px] leading-none text-graphite">
              {t('landing_insideEyebrow')}
            </div>
          </Reveal>
          <h2 className="mt-5 font-hand text-[2.1rem] sm:text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            <SplitWords text={t('landing_insideTitle')} />
          </h2>
          <Reveal delay={170}>
            <p className="mt-4 text-[16.5px] leading-7 text-graphite-soft dark:text-paper/65">
              {t('landing_insideLead')}
            </p>
          </Reveal>
        </Parallax>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
          {INSIDE.map(({ icon: Icon, color, title, body, short }, index) => (
            <Reveal
              key={title}
              delay={index * 70}
              className="rounded-2xl border-2 border-graphite bg-paper p-3.5 shadow-note dark:border-paper/25 dark:bg-surface-dark sm:rounded-[18px] sm:p-5"
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl border-2 border-graphite sm:h-11 sm:w-11 ${color}`}
              >
                <Icon className="h-4 w-4 text-graphite sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-hand text-[1.3rem] font-bold leading-[1.02] text-graphite dark:text-paper sm:mt-4 sm:text-[1.7rem] sm:leading-none">
                {t(title)}
              </h3>
              <p className="mt-1.5 font-print text-[14.5px] leading-snug text-graphite/75 dark:text-paper/70 sm:mt-2 sm:text-[16.5px]">
                <span className="sm:hidden">{t(short)}</span>
                <span className="hidden sm:inline">{t(body)}</span>
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* The guided tour. Each card is one real move a student makes here, with a
   miniature of the screen it happens on, so the page teaches the app instead
   of describing it. */
const TOOL_LINKS = [
  { icon: Timer, label: 'tools_timerTitle', line: 'landing_toolTimer' },
  { icon: CalendarDays, label: 'tools_countdownTitle', line: 'landing_toolCountdown' },
  { icon: Calculator, label: 'tools_pngTitle', line: 'landing_toolPng' },
  { icon: CalendarPlus, label: 'tools_plannerTitle', line: 'landing_toolPlanner' },
]

function ShelfMini() {
  const { t, lang } = useT()
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-paper p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between font-print text-[12.5px] uppercase tracking-[0.08em] text-graphite/50 dark:text-paper/40">
        <span>{t('landing_shelf')}</span>
        <span>{t('landing_subjectsCount', { n: totals.subjects })}</span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {subjectGroups.slice(0, 3).map((group) => (
          <li
            key={group.subject.code}
            className="flex items-center justify-between gap-2 border-b border-graphite/15 px-0.5 py-2 last:border-0 dark:border-paper/10"
          >
            <span className="truncate font-print text-[14.5px] leading-none text-graphite dark:text-paper">
              {localized(group.subject.name, lang)}
            </span>
            <span className="shrink-0 font-print text-[12.5px] leading-none text-graphite/45 dark:text-paper/40">
              {t('landing_chShort', { n: group.chapters })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const SWATCHES = ['bg-doodle-red', 'bg-doodle-orange', 'bg-doodle-green', 'bg-doodle-blue']

function HighlightMini() {
  const { t } = useT()
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-[#FFFDF3] p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <p className="font-print text-[15.5px] leading-7 text-graphite dark:text-paper">
        {t('landing_mole1')}{' '}
        <mark className="bg-highlight-yellow px-0.5 text-graphite">{t('landing_mole2')}</mark>{' '}
        {t('landing_mole3')}{' '}
        <mark className="whitespace-nowrap bg-highlight-blue px-0.5 text-graphite">6.02 × 10²³</mark>{' '}
        {t('landing_mole4')}
      </p>
      <div className="mt-3 flex items-center gap-1.5">
        {SWATCHES.map((color) => (
          <span key={color} className={`h-3.5 w-3.5 rounded-full border border-graphite/50 ${color}`} />
        ))}
        <span className="ml-auto rounded-full border border-graphite/30 px-2 py-0.5 font-print text-[12.5px] leading-none text-graphite/60 dark:border-paper/25 dark:text-paper/50">
          {t('landing_holdLine')}
        </span>
      </div>
    </div>
  )
}

const MINI_SCORES = [
  { label: 'landing_scoreFormulae', value: 82, bar: 'bg-doodle-green' },
  { label: 'landing_scoreElectrolysis', value: 38, bar: 'bg-doodle-red' },
]

function AnalysisMini() {
  const { t } = useT()
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-paper p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <div className="font-print text-[12.5px] uppercase tracking-[0.08em] text-graphite/50 dark:text-paper/40">
        {t('landing_latestRun')}
      </div>
      <ul className="mt-2 space-y-2">
        {MINI_SCORES.map((row) => (
          <li key={row.label}>
            <div className="flex items-center justify-between gap-2 font-print text-[13.5px] leading-none text-graphite/70 dark:text-paper/60">
              <span className="truncate">{t(row.label)}</span>
              <span className="shrink-0">
                <CountUp value={row.value} />%
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full border border-graphite/25 dark:border-paper/20">
              <div className={`score-bar h-full ${row.bar}`} style={{ width: `${row.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const PAPER_ROWS = ['landing_paperRow1', 'landing_paperRow2', 'landing_paperRow3']

function PaperMini() {
  const { t } = useT()
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-paper p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between font-print text-[12.5px] uppercase tracking-[0.08em] text-graphite/50 dark:text-paper/40">
        <span>{t('community_paper1')}</span>
        <span>{t('landing_duration')}</span>
      </div>
      <ul className="mt-2">
        {PAPER_ROWS.map((row, index) => (
          <li
            key={row}
            className="flex items-center justify-between gap-2 border-b border-graphite/15 py-1.5 last:border-0 dark:border-paper/10"
          >
            <span className="truncate font-print text-[14.5px] leading-none text-graphite/75 dark:text-paper/60">
              {index + 1}. {t(row)}
            </span>
            <span className="shrink-0 font-print text-[12.5px] leading-none text-graphite/40 dark:text-paper/35">
              40 q
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const TOUR = [
  {
    n: '01',
    title: 'landing_tour1',
    body: 'landing_tour1Body',
    to: '/home',
    cta: 'landing_tour1Cta',
    panel: 'landing_shelf',
    Visual: ShelfMini,
  },
  {
    n: '02',
    title: 'landing_tour2',
    body: 'landing_tour2Body',
    to: '/subject/chemistry',
    cta: 'landing_tour2Cta',
    panel: 'landing_tour2Panel',
    Visual: HighlightMini,
  },
  {
    n: '03',
    title: 'landing_tour3',
    body: 'landing_tour3Body',
    to: '/analysis',
    cta: 'landing_tour3Cta',
    panel: 'navAnalytics',
    Visual: AnalysisMini,
  },
  {
    n: '04',
    title: 'landing_tour4',
    body: 'landing_tour4Body',
    to: '/trials',
    cta: 'landing_tour4Cta',
    panel: 'navPastPapers',
    Visual: PaperMini,
  },
]

// The tour reads as one screen per step: the sticky panel shows whichever step
// is crossing the middle of the viewport. IntersectionObserver measures layout,
// so it stays in sync under Lenis without listening to scroll events.
function useActiveStep(count) {
  const [active, setActive] = useState(0)
  const steps = useRef([])

  useEffect(() => {
    const nodes = steps.current.filter(Boolean)
    if (!nodes.length || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = nodes.indexOf(entry.target)
          if (index >= 0) setActive(index)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [count])

  return [active, steps]
}

/* Phones only: the four steps as a row of cards you swipe through, one card
   per screen, instead of a long stack. Native scroll-snap does the swiping, so
   it feels like any other carousel on the phone and needs no gesture code. */
function TourCarousel() {
  const { t } = useT()
  const [active, setActive] = useState(0)
  const track = useRef(null)

  const onScroll = () => {
    const node = track.current
    if (!node || !node.firstElementChild) return
    const step = node.firstElementChild.getBoundingClientRect().width + 12
    setActive(Math.min(TOUR.length - 1, Math.max(0, Math.round(node.scrollLeft / step))))
  }

  const goTo = (index) => {
    const card = track.current?.children[index]
    if (!card) return
    track.current.scrollTo({ left: card.offsetLeft - track.current.offsetLeft - 16, behavior: 'smooth' })
  }

  return (
    <Reveal className="-mx-4 mt-7 sm:hidden">
      <ol
        ref={track}
        onScroll={onScroll}
        aria-label={t('landing_tourSwipe')}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-3 pt-1"
      >
        {TOUR.map(({ n, title, body, to, cta, Visual }, index) => (
          <li
            key={n}
            className="flex w-[84%] shrink-0 snap-start flex-col rounded-[18px] border-2 border-graphite bg-[#FFFDF3] p-4 shadow-note dark:border-paper/25 dark:bg-surface-dark"
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-doodle text-[24px] leading-none ${
                  index === active ? 'text-doodle-red' : 'text-graphite/30 dark:text-paper/30'
                }`}
              >
                {n}
              </span>
              <span className="font-print text-[13.5px] leading-none text-graphite/45 dark:text-paper/40">
                {t('landing_stepOf', { n: index + 1, total: TOUR.length })}
              </span>
            </div>
            <div className="mt-3">
              <Visual />
            </div>
            <h3 className="mt-4 font-hand text-[1.45rem] font-bold leading-[1.02] text-graphite dark:text-paper">
              {t(title)}
            </h3>
            <p className="mt-2 flex-1 font-print text-[15.5px] leading-snug text-graphite/75 dark:text-paper/70">
              {t(body)}
            </p>
            <Link
              to={to}
              className="tap mt-4 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-graphite/70 font-print text-[16.5px] leading-none text-graphite dark:border-paper/30 dark:text-paper"
            >
              {t(cta)}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-2 flex items-center justify-center gap-1">
        {TOUR.map((step, index) => (
          <button
            key={step.n}
            type="button"
            onClick={() => goTo(index)}
            aria-label={t('landing_stepLabel', { n: index + 1, title: t(step.title) })}
            aria-current={index === active ? 'step' : undefined}
            className="grid h-8 w-8 place-items-center"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 ${
                index === active ? 'w-6 bg-doodle-red' : 'w-2 bg-graphite/25 dark:bg-paper/25'
              }`}
            />
          </button>
        ))}
      </div>
    </Reveal>
  )
}

function GuidedTour() {
  const { t } = useT()
  const [active, stepRefs] = useActiveStep(TOUR.length)
  const current = TOUR[active]

  return (
    <section id="how" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative py-12 sm:py-16 lg:py-20">
        <Parallax speed={18} className="max-w-2xl">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-yellow px-4 py-[6px] font-print text-[16.5px] leading-none text-graphite">
              {t('landing_tourEyebrow')}
            </div>
          </Reveal>
          <h2 className="mt-5 font-hand text-[2.1rem] sm:text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            <SplitWords text={t('landing_tourTitle')} />{' '}
            <SplitWords className="text-doodle-purple" text={t('landing_tourAccent')} delay={0.22} ink />
          </h2>
          <Reveal delay={170}>
            <p className="mt-4 text-[16.5px] leading-7 text-graphite-soft dark:text-paper/65">
              {t('landing_tourLead')}
            </p>
          </Reveal>
        </Parallax>

        <TourCarousel />

        <div className="mt-12 hidden gap-6 sm:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-16">
          <ol className="space-y-4 lg:space-y-0">
            {TOUR.map(({ n, title, body, to, cta, Visual }, index) => {
              const isActive = index === active
              return (
                <li
                  key={n}
                  ref={(node) => {
                    stepRefs.current[index] = node
                  }}
                  className="lg:flex lg:min-h-[38vh] lg:items-center"
                >
                  <Reveal delay={index * 70} className="w-full">
                  <div
                    className={[
                      'flex w-full flex-col rounded-[18px] border-2 border-graphite bg-[#FFFDF3] p-5 text-left shadow-note transition-opacity duration-500 dark:border-paper/25 dark:bg-surface-dark',
                      'lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none',
                      isActive ? 'opacity-100' : 'lg:opacity-40',
                    ].join(' ')}
                  >
                    <span
                      className={`font-doodle text-[26px] leading-none ${
                        isActive ? 'text-doodle-red' : 'text-graphite/30 dark:text-paper/30'
                      }`}
                    >
                      {n}
                    </span>
                    <div className="mt-3 lg:hidden">
                      <Visual />
                    </div>
                    <SplitWords
                      as="h3"
                      className="mt-4 font-hand text-[1.55rem] font-bold leading-none text-graphite dark:text-paper lg:text-[2.1rem]"
                      text={t(title)}
                      stagger={0.04}
                    />
                    <p className="mt-2 font-print text-[16.5px] leading-snug text-graphite/75 dark:text-paper/70 lg:mt-3 lg:max-w-md lg:text-[17px] lg:leading-7">
                      {t(body)}
                    </p>
                    <Link
                      to={to}
                      className="mt-4 inline-flex items-center gap-1.5 font-print text-[16.5px] leading-none text-graphite underline-offset-4 hover:underline dark:text-paper"
                    >
                      {t(cta)}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  </Reveal>
                </li>
              )
            })}
          </ol>

          {/* Desktop only: the screen the current step is talking about. */}
          <div aria-hidden="true" className="hidden lg:block">
            <div className="sticky top-28">
              <div className="flex min-h-[34vh] flex-col rounded-[22px] border-2 border-graphite bg-[#FFFDF3] p-4 shadow-note dark:border-paper/25 dark:bg-surface-dark">
                <div className="flex items-center justify-between font-print text-[13.5px] uppercase tracking-[0.1em] text-graphite/50 dark:text-paper/45">
                  <span>{t(current.panel)}</span>
                  <span className="tabular-nums">
                    {current.n} / {String(TOUR.length).padStart(2, '0')}
                  </span>
                </div>
                <div key={current.n} className="tour-swap flex flex-1 items-center py-4">
                  <div className="w-full">
                    <current.Visual />
                  </div>
                </div>
                <p className="mt-3 flex items-center justify-between gap-3 font-print text-[13.5px] leading-none text-graphite/45 dark:text-paper/40">
                  {t('landing_keepScrolling')}
                  <ArrowRight className="h-3 w-3 rotate-90" aria-hidden="true" />
                </p>
              </div>

              {/* Which step the panel is showing, so the scroll has a map. */}
              <ol className="mt-5 space-y-2">
                {TOUR.map((step, index) => (
                  <li
                    key={step.n}
                    className={`flex items-center gap-2.5 font-print text-[14.5px] leading-none transition-opacity duration-300 ${
                      index === active ? 'opacity-100' : 'opacity-35'
                    }`}
                  >
                    <span className="w-5 shrink-0 tabular-nums text-graphite/45 dark:text-paper/35">{step.n}</span>
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        index <= active ? 'bg-doodle-red' : 'bg-graphite/20 dark:bg-paper/20'
                      }`}
                    />
                    <span className="text-graphite/70 dark:text-paper/60">{t(step.panel)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <Reveal delay={120} className="mt-8 rounded-[18px] border-2 border-dashed border-graphite/35 p-3.5 dark:border-paper/20 sm:mt-6 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-print text-[16.5px] leading-snug text-graphite/75 dark:text-paper/65">
              {t('landing_toolsLead')}
            </p>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 font-print text-[16.5px] leading-none text-graphite underline-offset-4 hover:underline dark:text-paper"
            >
              {t('landing_openTools')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 lg:grid-cols-4">
            {TOOL_LINKS.map(({ icon: Icon, label, line }, index) => (
              <Reveal as="li" key={label} delay={index * 70}>
                <Link
                  to="/tools"
                  className="tap-row flex h-full min-h-[48px] items-center gap-2.5 rounded-xl border-2 border-graphite/25 p-3 sm:items-start transition-colors hover:border-graphite hover:bg-highlight-yellow/25 dark:border-paper/15 dark:hover:border-paper/40"
                >
                  <Icon className="h-4 w-4 shrink-0 text-graphite dark:text-paper sm:mt-0.5" aria-hidden="true" />
                  <span>
                    <span className="block font-print text-[15.5px] leading-tight text-graphite dark:text-paper">
                      {t(label)}
                    </span>
                    <span className="mt-1 hidden font-print text-[14.5px] leading-snug text-graphite/60 dark:text-paper/50 sm:block">
                      {t(line)}
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

function Closing() {
  const { t } = useT()
  return (
    <section id="start" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative flex flex-col items-center py-12 text-center sm:py-16 lg:py-20">
        <Reveal>
          <span
            aria-hidden="true"
            className="pointer-events-none block h-7 w-7 doodle-twinkle"
            style={{ animationDelay: '0.9s' }}
          >
            <StarDoodle className="h-full w-full rotate-6 text-doodle-orange" />
          </span>
        </Reveal>
        <SplitWords
          as="h2"
          className="mt-4 font-hand text-[clamp(2.8rem,6vw,4.4rem)] font-bold leading-none text-graphite dark:text-paper"
          text={t('landing_closingTitle')}
          stagger={0.09}
        />
        <Reveal delay={160} className="mt-4 max-w-lg">
          <p className="font-print text-[18px] leading-snug text-graphite/75 dark:text-paper/70">
            {t('landing_closingLead')}
          </p>
        </Reveal>
        <Reveal delay={240} className="mt-7">
          <Link
            to="/home"
            className="tap inline-flex h-[52px] items-center gap-2.5 rounded-full border-2 border-graphite bg-highlight-pink px-7 font-print text-[19px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
          >
            {t('landing_closingCta')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
        <Reveal delay={320} className="mt-8">
          <p className="font-print text-[16.5px] leading-none text-graphite/55 dark:text-paper/45">
            {t('landing_totals', { chapters: totals.chapters, questions: totals.questions, flashcards: totals.flashcards })}
          </p>
        </Reveal>
        <DriftDoodle
          speed={-70}
          shape="heart"
          animation="float"
          delay={0.4}
          strokeWidth={1.8}
          className="right-[16%] top-24 hidden h-6 w-6 text-doodle-red lg:block"
        />
        <DriftDoodle
          speed={96}
          shape="squiggle"
          animation="sway"
          delay={1.6}
          className="left-[14%] bottom-24 hidden h-4 w-24 text-doodle-purple lg:block"
        />
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <div className="landing bg-paper text-graphite dark:bg-paper-dark dark:text-paper">
      <ScrollProgress />
      <Hero />
      <div className="relative isolate">
        <div aria-hidden="true" className="tex-box pointer-events-none absolute inset-0 -z-10" />
        <Subjects />
        <Inside />
        <GuidedTour />
        <Closing />
      </div>
    </div>
  )
}
