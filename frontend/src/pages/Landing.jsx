import { Link } from 'react-router-dom'
import { Check, Heart } from 'lucide-react'
import Bookshelf from '../components/bookshelf/Bookshelf'
import TodoList from '../components/TodoList'
import ProgressRing from '../components/ui/progress-ring'
import NoticeBoard from '../components/ui/notice-board'
import PaperPiles from '../components/ui/paper-piles'
import BookCover from '../components/ui/subject-art'
import Trail from '../components/ui/trail'
import { addDays, dayKey, parseDay } from '../lib/assignments'
import { dateLocale, useT } from '../lib/i18n'
import { CATALOG } from 'virtual:content-catalog'
import { ABOUT } from '../content/about'
import Avatar from '../components/ui/avatar'

// The way in: what this is, one button, the subjects on a shelf, the past papers
// in their piles, the community's notes, and the four things a student does here,
// each shown as a small drawing of its own screen. The parts are one notebook
// page, joined by a pencil trail rather than ruled off from each other.

// The student's own list, the same one the dashboard keeps, on a notebook page.
function Notebook() {
  const { t } = useT()
  return (
    <div className="relative mx-auto w-full max-w-[460px] -rotate-1 rounded-[20px] border-2 border-graphite bg-[#FFFDF3] shadow-deep">
      <span aria-hidden="true" className="absolute inset-y-0 left-[46px] w-px bg-[#F7A8A8]/80 sm:left-[58px]" />
      <span aria-hidden="true" className="absolute -left-3 inset-y-5 flex w-6 flex-col items-center justify-around">
        {[0, 1, 2, 3, 4, 5].map((ring) => (
          <span key={ring} className="h-3.5 w-3.5 rounded-full border-2 border-graphite bg-paper" />
        ))}
      </span>
      <div className="relative pb-5 pl-[62px] pr-3 pt-7 sm:pl-[76px] sm:pr-5">
        <h2 className="font-hand text-[26px] font-bold leading-none text-[#B3362B]">{t('landing_todoTitle')}</h2>
        <TodoList />
      </div>
    </div>
  )
}

function Hero() {
  const { t } = useT()
  return (
    <section className="page-container grid items-center gap-12 pb-6 pt-9 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
      <div>
        <h1 className="font-hand text-[clamp(3.1rem,7vw,5.4rem)] font-bold leading-[0.92] tracking-[-0.02em] text-graphite dark:text-paper">
          {t('landing_hero1')}
          <br />
          {t('landing_hero2')}{' '}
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
        <p className="mt-6 max-w-md font-print text-[20px] leading-7 text-graphite-soft dark:text-paper/75">
          {t('landing_lead')}
        </p>
        <Link
          to="/dashboard"
          data-testid="landing-hero-cta"
          className="tap btn btn-primary mt-7 !h-14 w-full !px-7 !text-[21px] sm:w-auto"
        >
          {t('startStudying')}
        </Link>
      </div>
      <Notebook />
    </section>
  )
}

const WEEK = [['Biology'], [], ['Mathematics', 'History'], ['Chemistry'], [], ['Physics'], []]

// This week, starting on Monday, with books waiting on their days.
function PlanArt() {
  const { lang } = useT()
  const today = dayKey(new Date())
  const monday = addDays(today, -((parseDay(today).getDay() + 6) % 7))
  return (
    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {WEEK.map((books, index) => (
        <div key={index} className="grid content-start gap-1.5">
          <span className="text-center small-print">
            {parseDay(addDays(monday, index)).toLocaleDateString(dateLocale(lang), { weekday: 'narrow' })}
          </span>
          <div className="grid h-32 content-start justify-items-center gap-1.5 rounded-xl bg-graphite/5 p-1.5 dark:bg-white/5">
            {books.map((name) => (
              <BookCover key={name} mini plain name={name} className="w-full max-w-10" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// A page of notes with the lines that matter marked.
function ReadArt() {
  const bar = 'block h-2.5 rounded-full'
  const ink = `${bar} bg-graphite/15 dark:bg-paper/20`
  return (
    <div className="relative grid gap-3.5 rounded-xl border-2 border-graphite/20 p-4 dark:border-paper/20">
      <Heart className="absolute right-4 top-4 h-6 w-6 fill-doodle-red text-doodle-red" />
      <span className={`${ink} !h-4 w-2/5 !bg-graphite/40 dark:!bg-paper/45`} />
      <span className={`${ink} w-4/5`} />
      <span className={`${bar} !h-5 w-3/5 bg-highlight-yellow`} />
      <span className={`${ink} w-full`} />
      <span className={`${bar} !h-5 w-2/5 bg-highlight-blue`} />
      <span className={`${ink} w-3/4`} />
    </div>
  )
}

function PractiseArt() {
  return (
    <div className="grid gap-2.5">
      {['A', 'B', 'C'].map((letter, index) => {
        const right = letter === 'B'
        return (
          <div key={letter} className="choice items-center" data-state={right ? 'right' : undefined}>
            <span className="num">{letter}</span>
            <span
              className={`h-2.5 rounded-full ${['w-1/2', 'w-2/5', 'w-3/5'][index]} ${right ? 'bg-graphite/40 dark:bg-paper/60' : 'bg-graphite/15 dark:bg-paper/20'}`}
            />
            {right && <Check className="good ml-auto h-5 w-5" strokeWidth={3} />}
          </div>
        )
      })}
    </div>
  )
}

const TRACKED = [
  ['Physics', 100],
  ['History', 70],
  ['Mathematics', 45],
  ['Chemistry', 20],
]

function TrackArt() {
  return (
    <div className="grid grid-cols-4 gap-3">
      {TRACKED.map(([name, percent]) => (
        <span key={name} className="relative grid aspect-square place-items-center">
          <ProgressRing percent={percent} size={96} stroke={9} className="!h-full !w-full" />
          <span className="absolute inset-0 grid place-items-center">
            <BookCover mini plain name={name} className="w-[38%]" />
          </span>
        </span>
      ))}
    </div>
  )
}

const STEPS = [
  { title: 'landing_plan', Art: PlanArt, span: 'lg:col-span-3' },
  { title: 'landing_read', Art: ReadArt, span: 'lg:col-span-2' },
  { title: 'landing_practise', Art: PractiseArt, span: 'lg:col-span-2' },
  { title: 'landing_track', Art: TrackArt, span: 'lg:col-span-3' },
]

// Who made the site and why. The words live in content/about.js.
function About() {
  const { t, lang } = useT()
  const copy = ABOUT[lang] || ABOUT.en
  const books = Object.values(CATALOG)
  const stats = [
    { n: books.length, label: t('about_subjects') },
    { n: books.reduce((sum, subject) => sum + (subject.chapters?.length || 0), 0), label: t('about_chapters') },
    { n: 'RM0', label: t('about_free') },
  ]
  return (
    <section id="about">
      <div className="page-container grid gap-10 pb-16 pt-12 sm:pb-24 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        <div>
          <h2 className="title-page">{copy.title}</h2>
          <p className="mt-4 max-w-xl font-print text-[20px] leading-8 text-graphite-soft dark:text-paper/75">{copy.lead}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {copy.blocks.map((block, index) => (
              <div key={index} className={`reveal ${index === 0 ? 'sm:col-span-2' : ''}`}>
                <h3 className="title-section">{block.heading}</h3>
                <p className="mt-2 font-print text-[18px] leading-7 text-graphite-soft dark:text-paper/75">{block.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal sheet relative self-start overflow-hidden p-6 sm:p-7">
          <span aria-hidden="true" className="absolute inset-y-0 left-10 w-px bg-[#F7A8A8]/70" />
          <ul className="relative grid grid-cols-3 gap-3 pl-8">
            {stats.map((stat) => (
              <li key={stat.label} className="grid gap-1">
                <span className="font-hand text-[2.6rem] font-bold leading-none tabular-nums">{stat.n}</span>
                <span className="font-print text-[15px] leading-5 text-graphite-soft dark:text-paper/70">{stat.label}</span>
              </li>
            ))}
          </ul>
          {copy.team.length > 0 && (
            <>
              <h3 className="relative mt-8 pl-8 title-card">{t('about_team')}</h3>
              <ul className="relative mt-3 grid gap-2.5 pl-8">
                {copy.team.map((person, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Avatar name={person.name} className="h-10 w-10 text-[20px]" />
                    <span className="min-w-0">
                      <span className="block font-print text-[18px] leading-5">{person.name}</span>
                      <span className="small-print">{person.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const { t } = useT()
  return (
    <div className="landing text-graphite dark:text-paper">
      <Hero />

      <section id="subjects" className="page-container pt-10 sm:pt-16">
        <h2 className="title-page">{t('landing_subjectsTitle')}</h2>
        <Bookshelf />
      </section>

      <Trail to="right" />

      <section id="papers" className="page-container">
        <PaperPiles />
      </section>

      <Trail to="left" plane />

      <section
        id="community"
        className="page-container grid items-center gap-9 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)] lg:gap-14"
      >
        <div>
          <h2 className="title-page">{t('landing_communityTitle')}</h2>
          <p className="mt-3 font-print text-[20px] leading-7 text-graphite-soft dark:text-paper/75">
            {t('landing_communityLead')}
          </p>
          <Link to="/community" className="tap btn btn-quiet mt-5">
            {t('landing_communityOpen')}
          </Link>
        </div>
        <NoticeBoard />
      </section>

      <section id="inside" className="page-container pt-16 sm:pt-24">
        <h2 className="title-page">{t('landing_stepsTitle')}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(({ title, Art, span }) => (
            <li key={title} className={`reveal sheet flex min-w-0 flex-col gap-6 p-5 sm:p-6 ${span}`}>
              <h3 className="title-section">{t(title)}</h3>
              <div aria-hidden="true" className="my-auto">
                <Art />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <About />
    </div>
  )
}
