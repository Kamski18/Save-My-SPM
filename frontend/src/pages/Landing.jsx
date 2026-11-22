import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  Calculator,
  Check,
  Download,
  FileText,
  HelpCircle,
  Layers,
  Sparkles,
  Timer,
} from 'lucide-react'
import { SUBJECTS, formLabel } from '../content/subjects'
import { Doodle } from '../components/ui/doodles'
import Reveal from '../components/ui/reveal'
import Parallax from '../components/ui/parallax'
import CountUp from '../components/ui/count-up'
import { CATALOG } from 'virtual:content-catalog'

// The landing page is the notebook cover: one oversized page of paper, a marker
// headline and a real to-do list pinned to it. Everything below the fold is the
// same paper with the real catalogue on it, so the marketing page and the study
// app are the same product rather than two designs.

const activeSubjects = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug])

const subjectGroups = (() => {
  const byCode = new Map()
  for (const subject of activeSubjects) {
    if (!byCode.has(subject.code)) byCode.set(subject.code, [])
    byCode.get(subject.code).push(subject)
  }
  return [...byCode.values()].map((rows) => {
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

const COPIES = {
  pill: 'Free forever, made by students',
  lead: 'Notes, past papers and revision tools — all in one cozy notebook-style corner of the internet. No paywalls, no fluff, just the good stuff to get you through exam season.',
  primary: 'Browse subjects',
  secondary: 'Past papers',
  proof: 'chapters, every one free',
  subjectsEyebrow: 'The subject shelf',
  subjectsTitle: 'Pick a subject,',
  subjectsAccent: 'start a chapter.',
  subjectsLead: `${subjectGroups.length} subjects, ${totals.chapters} chapters, ${totals.questions} practice questions and ${totals.flashcards} flashcards. Form 4 and Form 5, KSSM.`,
  insideEyebrow: 'Inside every chapter',
  insideTitle: 'Read it, practise it, then prove it.',
  insideLead: 'Every chapter carries the same three things, in the same order.',
  tourEyebrow: 'How it works',
  tourTitle: 'Three moves,',
  tourAccent: 'one study session.',
  tourLead:
    'Everything here is built around the same short loop: open a chapter, mark the line that matters, answer a few questions. The numbers look after themselves.',
  toolsLead: 'And four desk tools that need no account:',
  closingTitle: 'You’ve got this.',
  closingLead: 'Start with one chapter. Pick the subject you are avoiding the most.',
  closingCta: 'Start studying',
}

const TODO_ROWS = [
  { label: 'Add maths notes', done: true },
  { label: 'Chemistry moles', done: true },
  { label: 'Sejarah Bab 4 (ugh)', done: false },
  { label: 'Physics circuits', done: false },
]

const STICKY_COLORS = [
  'bg-highlight-yellow',
  'bg-highlight-pink',
  'bg-highlight-green',
  'bg-highlight-blue',
  'bg-highlight-orange',
]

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
            To-do: SPM revision
          </p>

          {/* Each row owns its rule, so the handwriting sits on the line exactly
              like it would on paper. */}
          <ul className="mt-4">
            {TODO_ROWS.map((row) => (
              <li
                key={row.label}
                className="flex min-h-9 items-center gap-3 border-b border-[#BFE3F0] py-1"
              >
                <span
                  className={[
                    'grid h-[21px] w-[21px] shrink-0 place-items-center rounded-[5px] border-2 border-graphite',
                    row.done ? 'bg-doodle-green' : 'bg-paper',
                  ].join(' ')}
                >
                  {row.done && <Check className="h-3.5 w-3.5 text-paper" strokeWidth={3.5} />}
                </span>
                <span
                  className={[
                    'font-print text-[18px] leading-none',
                    row.done ? 'text-graphite/35 line-through' : 'text-graphite',
                  ].join(' ')}
                >
                  {row.label}
                </span>
              </li>
            ))}
          </ul>

          <p className="pt-4 text-right font-doodle text-[19px] leading-none text-doodle-blue">
            you’ve got this!
          </p>
        </div>

        {/* Sticky notes taped over the page edges. */}
        <div className="absolute -right-4 -top-3 rotate-6 rounded-md border-2 border-graphite bg-highlight-pink px-3 py-1.5 font-print text-[14px] leading-none text-graphite shadow-note sm:-right-6">
          notes ✓
        </div>
        <div className="absolute -right-4 top-[52%] -rotate-3 rounded-md border-2 border-graphite bg-highlight-blue px-3 py-1.5 font-print text-[14px] leading-none text-graphite shadow-note sm:-right-7">
          papers ✓
        </div>
        <div className="absolute -bottom-5 -left-4 -rotate-6 rounded-md border-2 border-graphite bg-highlight-yellow px-3 py-1.5 font-print text-[14px] leading-none text-graphite shadow-note sm:-left-7">
          tips ✓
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
  return (
    <section className="relative overflow-hidden">
      {/* Taller than the hero so the parallax drift never exposes a bare edge. */}
      <Parallax
        speed={64}
        aria-hidden="true"
        className="tex-dots pointer-events-none absolute inset-x-0 -inset-y-20"
      />
      <div className="page-container relative grid gap-14 pb-20 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-10 lg:pb-24 lg:pt-16">
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-green px-4 py-[7px] font-print text-[15px] leading-none text-graphite dark:border-paper/40">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {COPIES.pill}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-3 top-[54px] h-5 w-5 doodle-twinkle sm:-left-5"
          >
            <StarDoodle className="h-full w-full -rotate-12 text-doodle-red" />
          </span>

          <h1 className="mt-7 font-hand text-[clamp(3rem,7.4vw,5.4rem)] font-bold leading-[0.92] tracking-[-0.02em] text-graphite dark:text-paper">
            Don’t panic.
            <br />
            Let’s save your
            <br />
            <span className="relative inline-block">
              SPM.
              <svg
                aria-hidden="true"
                viewBox="0 0 120 10"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-2.5 w-full text-doodle-red"
              >
                <path
                  d="M2 6c18-4 34-4 52-1s38 3 64-2"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-[34rem] text-[17px] leading-[1.75] text-graphite-soft dark:text-paper/70">
            {COPIES.lead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/home"
              data-testid="landing-hero-cta"
              className="tap inline-flex h-[52px] items-center gap-2.5 rounded-xl border-2 border-graphite bg-highlight-yellow px-6 font-print text-[18px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
            >
              {COPIES.primary}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/trials"
              className="tap inline-flex h-[52px] items-center gap-2.5 rounded-xl border-2 border-graphite bg-paper px-6 font-print text-[18px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {COPIES.secondary}
            </Link>
          </div>

          <div className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-3">
              {AVATARS.map((color, index) => (
                <span
                  key={color}
                  className={`grid h-11 w-11 place-items-center rounded-full border-2 border-graphite ${color} font-print text-[15px] text-graphite`}
                >
                  {['A', 'S', 'M', 'N'][index]}
                </span>
              ))}
            </div>
            <p className="font-print text-[16px] leading-tight text-graphite/80 dark:text-paper/70">
              <span className="font-bold text-graphite dark:text-paper">{totals.chapters}</span> {COPIES.proof}
            </p>
          </div>
        </div>

        <Parallax speed={-44} className="relative lg:pl-4">
          <ToDoCard />
        </Parallax>
      </div>
    </section>
  )
}

function Subjects() {
  return (
    <section id="subjects" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative py-16 lg:py-20">
        <Doodle
          shape="bulb"
          animation="float"
          strokeWidth={1.9}
          className="right-[7%] top-20 hidden h-11 w-11 text-doodle-orange lg:block"
        />
        <Doodle
          shape="squiggle"
          animation="sway"
          delay={0.7}
          className="right-[15%] top-[9.5rem] hidden h-4 w-24 text-doodle-blue lg:block"
        />
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-orange px-4 py-[6px] font-print text-[15px] leading-none text-graphite dark:border-paper/40">
            {COPIES.subjectsEyebrow}
          </div>
          <h2 className="mt-5 font-hand text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            {COPIES.subjectsTitle}{' '}
            <span className="text-doodle-blue dark:text-school-light">{COPIES.subjectsAccent}</span>
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-graphite-soft dark:text-paper/65">
            {COPIES.subjectsLead}
          </p>
        </Reveal>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjectGroups.map((group, index) => (
            <Reveal as="li" key={group.subject.code} delay={index * 60}>
              <Link
                to={`/subject/${group.subject.slug}`}
                className={[
                  'tap-card group relative flex h-full flex-col justify-between rounded-[18px] border-2 border-graphite p-5 shadow-note transition-transform hover:-translate-y-1 dark:border-paper/25',
                  STICKY_COLORS[index % STICKY_COLORS.length],
                ].join(' ')}
              >
                <Doodle
                  shape="star"
                  animation="none"
                  strokeWidth={2.2}
                  className="-right-2.5 -top-3.5 h-6 w-6 text-doodle-red opacity-0 transition duration-200 group-hover:-rotate-12 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                />
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-graphite/40 px-2 py-0.5 font-print text-[13px] leading-none text-graphite/80">
                      {group.subject.code}
                    </span>
                    <span className="font-print text-[13px] leading-none text-graphite/60">
                      {group.chapters} {group.chapters === 1 ? 'chapter' : 'chapters'}
                    </span>
                  </div>
                  <h3 className="mt-4 font-hand text-[1.9rem] font-bold leading-none text-graphite">
                    {group.subject.name.en}
                  </h3>
                  <p className="mt-2 font-print text-[14px] leading-snug text-graphite/70">
                    {group.rows.length > 1
                      ? `${group.rows.map((row) => formLabel(row.form, 'en')).join(' & ')}`
                      : formLabel(group.subject.form, 'en')}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-print text-[15px] leading-none text-graphite">
                  Open notes
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

const INSIDE = [
  {
    icon: BookOpen,
    color: 'bg-highlight-yellow',
    title: 'Short notes',
    body: 'Definitions and key facts, topic by topic, written the way you would write them in the margin.',
  },
  {
    icon: HelpCircle,
    color: 'bg-highlight-green',
    title: 'Practice questions',
    body: 'Questions with answers and explanations, so a wrong answer still teaches you something.',
  },
  {
    icon: Layers,
    color: 'bg-highlight-blue',
    title: 'Flashcards',
    body: 'Cards for the terms worth memorising, ready to flip in the five minutes before class.',
  },
  {
    icon: FileText,
    color: 'bg-highlight-pink',
    title: 'Save & export',
    body: 'Keep a chapter for later, or print the notes to PDF for the desk.',
  },
]

function Inside() {
  return (
    <section id="inside" className="border-t-2 border-graphite/10 bg-paper-warm/40 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="page-container relative py-16 lg:py-20">
        <Doodle
          shape="plane"
          animation="float"
          delay={1.1}
          strokeWidth={1.9}
          className="right-[8%] top-24 hidden h-9 w-9 text-doodle-purple lg:block"
        />
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-green px-4 py-[6px] font-print text-[15px] leading-none text-graphite dark:border-paper/40">
            {COPIES.insideEyebrow}
          </div>
          <h2 className="mt-5 font-hand text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            {COPIES.insideTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-graphite-soft dark:text-paper/65">
            {COPIES.insideLead}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INSIDE.map(({ icon: Icon, color, title, body }, index) => (
            <Reveal
              key={title}
              delay={index * 70}
              className="rounded-[18px] border-2 border-graphite bg-paper p-5 shadow-note dark:border-paper/25 dark:bg-surface-dark"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-xl border-2 border-graphite ${color}`}
              >
                <Icon className="h-5 w-5 text-graphite" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-hand text-[1.7rem] font-bold leading-none text-graphite dark:text-paper">
                {title}
              </h3>
              <p className="mt-2 font-print text-[15px] leading-snug text-graphite/75 dark:text-paper/70">
                {body}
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
  { icon: Timer, label: 'Pomodoro timer', line: '25 on, 5 off, streak kept.' },
  { icon: CalendarDays, label: 'Exam countdown', line: 'Days left to the first paper.' },
  { icon: Calculator, label: 'PNG calculator', line: 'Grades in, grade point out.' },
  { icon: CalendarPlus, label: 'Study planner', line: 'Colour-coded month, arrow keys.' },
]

function ShelfMini() {
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-paper p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between font-print text-[11px] uppercase tracking-[0.08em] text-graphite/50 dark:text-paper/40">
        <span>The shelf</span>
        <span>{totals.subjects} subjects</span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {subjectGroups.slice(0, 3).map((group) => (
          <li
            key={group.subject.code}
            className="flex items-center justify-between gap-2 border-b border-graphite/15 px-0.5 py-2 last:border-0 dark:border-paper/10"
          >
            <span className="truncate font-print text-[13px] leading-none text-graphite dark:text-paper">
              {group.subject.name.en}
            </span>
            <span className="shrink-0 font-print text-[11px] leading-none text-graphite/45 dark:text-paper/40">
              {group.chapters} ch
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const SWATCHES = ['bg-doodle-red', 'bg-doodle-orange', 'bg-doodle-green', 'bg-doodle-blue']

function HighlightMini() {
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-[#FFFDF3] p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <p className="font-print text-[14px] leading-7 text-graphite dark:text-paper">
        The mole is{' '}
        <mark className="bg-highlight-yellow px-0.5 text-graphite">the amount of substance</mark> that
        holds{' '}
        <mark className="whitespace-nowrap bg-highlight-blue px-0.5 text-graphite">6.02 × 10²³</mark>{' '}
        particles.
      </p>
      <div className="mt-3 flex items-center gap-1.5">
        {SWATCHES.map((color) => (
          <span key={color} className={`h-3.5 w-3.5 rounded-full border border-graphite/50 ${color}`} />
        ))}
        <span className="ml-auto rounded-full border border-graphite/30 px-2 py-0.5 font-print text-[11px] leading-none text-graphite/60 dark:border-paper/25 dark:text-paper/50">
          hold a line
        </span>
      </div>
    </div>
  )
}

const MINI_SCORES = [
  { label: 'Chemical formulae', value: 82, bar: 'bg-doodle-green' },
  { label: 'Electrolysis', value: 38, bar: 'bg-doodle-red' },
]

function AnalysisMini() {
  return (
    <div className="rounded-xl border-2 border-graphite/70 bg-paper p-3 dark:border-paper/20 dark:bg-white/[0.04]">
      <div className="font-print text-[11px] uppercase tracking-[0.08em] text-graphite/50 dark:text-paper/40">
        Latest run by topic
      </div>
      <ul className="mt-2 space-y-2">
        {MINI_SCORES.map((row) => (
          <li key={row.label}>
            <div className="flex items-center justify-between gap-2 font-print text-[12px] leading-none text-graphite/70 dark:text-paper/60">
              <span className="truncate">{row.label}</span>
              <span className="shrink-0">
                <CountUp value={row.value} />%
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full border border-graphite/25 dark:border-paper/20">
              <div className={`h-full ${row.bar}`} style={{ width: `${row.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const TOUR = [
  {
    n: '01',
    title: 'Pick a subject, open a chapter.',
    body: 'The shelf lists every subject with its chapter count, Form 4 and Form 5 side by side. Open one and the notes are already split by topic, in syllabus order.',
    to: '/home',
    cta: 'Browse the shelf',
    Visual: ShelfMini,
  },
  {
    n: '02',
    title: 'Highlight what actually matters.',
    body: 'Hold a line in a note, or drag across it, and a small menu opens: four highlight colours, a bookmark for where you stopped, and an eraser for the rest.',
    to: '/subject/chemistry',
    cta: 'Try it in a note',
    Visual: HighlightMini,
  },
  {
    n: '03',
    title: 'Practise, then read the numbers.',
    body: 'A finished practice set is scored by topic. Only your latest run of each set counts, so a topic you have fixed stops dragging the gauge down.',
    to: '/analysis',
    cta: 'See your analytics',
    Visual: AnalysisMini,
  },
]

function GuidedTour() {
  return (
    <section id="how" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative py-16 lg:py-20">
        <Parallax
          speed={84}
          aria-hidden="true"
          className="pointer-events-none absolute right-[3%] top-24 hidden lg:block"
        >
          <span className="block -rotate-6 rounded-md border-2 border-graphite bg-highlight-green px-3 py-1.5 font-print text-[14px] leading-none text-graphite shadow-note dark:border-paper/25">
            highlighted ✓
          </span>
        </Parallax>
        <Parallax
          speed={-56}
          aria-hidden="true"
          className="pointer-events-none absolute right-[17%] top-40 hidden lg:block"
        >
          <span className="block rotate-3 rounded-md border-2 border-graphite bg-highlight-blue px-3 py-1.5 font-print text-[14px] leading-none text-graphite shadow-note dark:border-paper/25">
            practised ✓
          </span>
        </Parallax>

        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-graphite bg-highlight-yellow px-4 py-[6px] font-print text-[15px] leading-none text-graphite dark:border-paper/40">
            {COPIES.tourEyebrow}
          </div>
          <h2 className="mt-5 font-hand text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper">
            {COPIES.tourTitle}{' '}
            <span className="text-doodle-purple">{COPIES.tourAccent}</span>
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-graphite-soft dark:text-paper/65">
            {COPIES.tourLead}
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-4 lg:grid-cols-3">
          {TOUR.map(({ n, title, body, to, cta, Visual }, index) => (
            <Reveal as="li" key={n} delay={index * 90} className="flex">
              <div className="flex w-full flex-col rounded-[18px] border-2 border-graphite bg-[#FFFDF3] p-5 shadow-note dark:border-paper/25 dark:bg-surface-dark">
                <span className="font-doodle text-[26px] leading-none text-doodle-red">{n}</span>
                <div className="mt-3">
                  <Visual />
                </div>
                <h3 className="mt-4 font-hand text-[1.55rem] font-bold leading-none text-graphite dark:text-paper">
                  {title}
                </h3>
                <p className="mt-2 flex-1 font-print text-[15px] leading-snug text-graphite/75 dark:text-paper/70">
                  {body}
                </p>
                <Link
                  to={to}
                  className="mt-4 inline-flex items-center gap-1.5 font-print text-[15px] leading-none text-graphite underline-offset-4 hover:underline dark:text-paper"
                >
                  {cta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={120} className="mt-6 rounded-[18px] border-2 border-dashed border-graphite/35 p-4 dark:border-paper/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-print text-[15px] leading-snug text-graphite/75 dark:text-paper/65">
              {COPIES.toolsLead}
            </p>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 font-print text-[15px] leading-none text-graphite underline-offset-4 hover:underline dark:text-paper"
            >
              Open the tools
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {TOOL_LINKS.map(({ icon: Icon, label, line }) => (
              <li key={label}>
                <Link
                  to="/tools"
                  className="tap-row flex h-full items-start gap-2.5 rounded-xl border-2 border-graphite/25 p-3 transition-colors hover:border-graphite hover:bg-highlight-yellow/25 dark:border-paper/15 dark:hover:border-paper/40"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-graphite dark:text-paper" aria-hidden="true" />
                  <span>
                    <span className="block font-print text-[14px] leading-tight text-graphite dark:text-paper">
                      {label}
                    </span>
                    <span className="mt-1 block font-print text-[13px] leading-snug text-graphite/60 dark:text-paper/50">
                      {line}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section id="start" className="border-t-2 border-graphite/10 dark:border-white/10">
      <div className="page-container relative flex flex-col items-center py-16 text-center lg:py-20">
        <span
          aria-hidden="true"
          className="pointer-events-none h-7 w-7 doodle-twinkle"
          style={{ animationDelay: '0.9s' }}
        >
          <StarDoodle className="h-full w-full rotate-6 text-doodle-orange" />
        </span>
        <h2 className="mt-4 font-hand text-[clamp(2.8rem,6vw,4.4rem)] font-bold leading-none text-graphite dark:text-paper">
          {COPIES.closingTitle}
        </h2>
        <p className="mt-4 max-w-lg font-print text-[17px] leading-snug text-graphite/75 dark:text-paper/70">
          {COPIES.closingLead}
        </p>
        <Link
          to="/home"
          className="tap mt-7 inline-flex h-[52px] items-center gap-2.5 rounded-full border-2 border-graphite bg-highlight-pink px-7 font-print text-[18px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5"
        >
          {COPIES.closingCta}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <p className="mt-8 font-print text-[15px] leading-none text-graphite/55 dark:text-paper/45">
          {totals.chapters} chapters · {totals.questions} questions · {totals.flashcards} flashcards
        </p>
        <Doodle
          shape="heart"
          animation="float"
          delay={0.4}
          strokeWidth={1.8}
          className="right-[16%] top-24 hidden h-6 w-6 text-doodle-red lg:block"
        />
        <Doodle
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
    <div className="bg-paper text-graphite dark:bg-paper-dark dark:text-paper">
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
