import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import TrialCover from '../components/trials/trial-cover'
import TopicalIndex from '../components/trials/topical-index'
import {
  TRIALS,
  groupTrials,
  trialPlace,
  trialSource,
  trialSubjectName,
} from '../content/trials'
import { combinedTopicTotals } from '../content/trials/topics'
import { useTrialRecords } from '../lib/trials'

function countLabel(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function bestOf(records, trial) {
  const papers = records?.[trial.id] || {}
  const scores = Object.values(papers)
    .map((paper) => paper?.best)
    .filter((value) => typeof value === 'number')
  return scores.length ? Math.max(...scores) : null
}

// One line per paper set. The archive used to fold the year and then the
// source before showing anything, which meant two clicks to read one row and a
// screen that looked empty until you made them. A flat list keeps every set
// visible and comparable.
function hasDraftOf(records, trial) {
  const papers = records?.[trial.id] || {}
  return Object.values(papers).some((paper) => paper?.draft && !paper.draft.finished)
}

function TrialRow({ trial, best, inProgress = false }) {
  const place = trialPlace(trial)
  const state = trial.state && trial.state !== place ? trial.state : null
  const paper1 = trial.papers[0]
  const paper2 = trial.papers[1]

  return (
    <Link
      to={`/trials/${trial.id}`}
      data-testid={`trial-card-${trial.id}`}
      className="group grid gap-3 border-b border-rule/70 py-4 transition-colors hover:bg-surface-light/80 dark:border-rule-dark/70 dark:hover:bg-white/[0.03] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:px-3"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 className="font-serif text-[1.4rem] leading-none text-graphite dark:text-paper">
            {place}
          </h3>
          {state && (
            <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
              {state}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[12.5px] leading-5 text-graphite-soft dark:text-paper/60">
          Paper 1 · {paper1.marks} marks
          {paper2 ? ` · Paper 2 · ${paper2.marks} marks` : ''}
        </p>
      </div>

      <div className="flex items-center justify-between gap-5 sm:justify-end">
        <span
          className={`text-[12.5px] font-print ${
            best == null
              ? 'text-graphite-muted dark:text-paper/55'
              : 'text-graphite dark:text-paper/80'
          }`}
        >
          {best == null
            ? inProgress
              ? 'In progress'
              : 'Not started'
            : inProgress
              ? `Best ${best}% · In progress`
              : `Best ${best}%`}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-graphite-muted transition-colors group-hover:text-school dark:text-paper/70 dark:group-hover:text-school-light">
          {best == null ? 'Start' : 'Open'}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}

const HOW = [
  {
    title: 'Paper 1',
    body: 'Forty multiple-choice questions. Nothing is marked until you finish, so the score means something.',
  },
  {
    title: 'Paper 2',
    body: 'Complete each marking point from the word bank. Every blank is one mark, exactly like the scheme.',
  },
  {
    title: 'Progress',
    body: 'Drafts and best scores stay in this browser. Close the tab and the paper is still where you left it.',
  },
]

const ALL = 'All'

// Search and a subject switch keep the archive usable once there are more than
// a couple of subjects; both filter the same list, so nothing is hidden behind
// a second view.
function matches(trial, query) {
  if (!query) return true
  return [
    trialSubjectName(trial.subject),
    trial.subject,
    trialPlace(trial),
    trial.state,
    trial.year,
    trialSource(trial),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .includes(query)
}

export default function Trials() {
  const records = useTrialRecords()
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState(ALL)
  const q = query.trim().toLowerCase()
  const subjects = [...new Set(TRIALS.map((trial) => trialSubjectName(trial.subject)))].sort()
  const filtered = TRIALS.filter(
    (trial) =>
      (subject === ALL || trialSubjectName(trial.subject) === subject) && matches(trial, q),
  )
  const groups = groupTrials(filtered)
  const filtering = q !== '' || subject !== ALL
  const paperCount = TRIALS.reduce((total, trial) => total + trial.papers.length, 0)
  const marksCount = TRIALS.reduce(
    (total, trial) =>
      total + trial.papers.reduce((sum, paper) => sum + paper.marks, 0),
    0,
  )
  const topicalTotals = combinedTopicTotals()
  const years = [...new Set(TRIALS.map((trial) => trial.year))].sort((a, b) => a - b)
  const coverYears =
    years.length === 1 ? String(years[0]) : `${years[0]}–${years[years.length - 1]}`
  const coverTrial = {
    year: coverYears,
    code: `${TRIALS.length} ${TRIALS.length === 1 ? 'SET' : 'SETS'}`,
    place: 'ALL SOURCES',
    language: null,
  }
  const placeCount = new Set(TRIALS.map(trialPlace)).size

  return (
    <div className="page-in">
      <TrialCover
        trial={coverTrial}
        backTo="/home"
        backLabel="All subjects"
        eyebrow={`Trial papers · ${coverYears}`}
        title="Trial papers."
        lead="School trial papers, rebuilt as practice. Sit Paper 1 under exam conditions, or reconstruct Paper 2 from the official marking scheme, one point at a time."
        meta={[
          { label: 'Paper sets', value: String(TRIALS.length) },
          { label: 'Papers', value: String(paperCount) },
          { label: 'Marks', value: marksCount.toLocaleString('en-MY') },
          { label: 'Sources', value: String(placeCount) },
        ]}
        stamp={{
          label: 'School trials',
          year: coverYears,
          lines: [`${TRIALS.length} sets`, `${paperCount} papers`],
        }}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-[2.1rem] leading-none text-graphite dark:text-paper">
            Browse the archive.
          </h2>
          <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
            {filtering
              ? `${countLabel(filtered.length, 'set')} shown`
              : `${countLabel(TRIALS.length, 'set')} from ${countLabel(placeCount, 'source')}`}
          </span>
        </div>

        <div className="mt-7 space-y-10 border border-rule bg-surface-light p-5 shadow-card dark:border-rule-dark dark:bg-surface-dark sm:p-7">
          <div className="space-y-3 border-b border-rule/70 pb-5 dark:border-rule-dark/70">
            <div className="flex items-center gap-2.5 border border-rule bg-paper px-3 dark:border-rule-dark dark:bg-navy">
              <Search
                className="h-4 w-4 shrink-0 text-graphite-muted dark:text-paper/40"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a state or school"
                aria-label="Search trial papers"
                className="w-full bg-transparent py-2.5 text-[13.5px] text-graphite outline-none placeholder:text-graphite-muted/70 focus-visible:outline-none dark:text-paper dark:placeholder:text-paper/35"
              />
            </div>

            {subjects.length > 1 && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by subject">
                {[ALL, ...subjects].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject(name)}
                    aria-pressed={subject === name}
                    className={`border px-3 py-1.5 text-[12.5px] font-print transition-colors ${
                      subject === name
                        ? 'border-graphite bg-graphite text-paper dark:border-paper dark:bg-paper dark:text-navy'
                        : 'border-rule text-graphite-soft hover:border-graphite/40 dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/40'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {groups.length === 0 && (
            <p className="py-6 text-[13.5px] text-graphite-soft dark:text-paper/60">
              No paper sets match “{query.trim()}”.{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSubject(ALL)
                }}
                className="underline underline-offset-2 hover:text-graphite dark:hover:text-paper"
              >
                Clear filters
              </button>
            </p>
          )}

          {groups.map(({ subject: subjectName, years: subjectYears }) => {
            const subjectTrials = subjectYears.flatMap((year) =>
              year.places.flatMap((place) => place.trials),
            )
            return (
              <section key={subjectName}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-graphite/20 pb-2 dark:border-paper/20">
                  <h3 className="font-serif text-[1.7rem] leading-none text-graphite dark:text-paper">
                    {trialSubjectName(subjectName)}
                  </h3>
                  <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                    {subjectYears.map((year) => year.year).join(' · ')} ·{' '}
                    {countLabel(subjectTrials.length, 'set')}
                  </span>
                </div>

                <div className="mt-1 grid lg:grid-cols-2 lg:gap-x-10">
                  {subjectTrials.map((trial) => (
                    <TrialRow
                      key={trial.id}
                      trial={trial}
                      best={bestOf(records, trial)}
                      inProgress={hasDraftOf(records, trial)}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </section>

      {topicalTotals.topics > 0 && (
        <section
          id="topical"
          className="border-t border-rule bg-paper-warm/50 dark:border-rule-dark dark:bg-white/[0.02]"
        >
          <div className="page-container-trial page-pad">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-serif text-[2.1rem] leading-none text-graphite dark:text-paper">
                Study by topic.
              </h2>
              <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                {topicalTotals.topics} topics · {topicalTotals.questions} questions
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-[14px] leading-6 text-graphite-soft dark:text-paper/60">
              Pull every question on one chapter into a single set, across every trial. Answer
              each question first; the explanation or marking scheme follows. Marks stay in the
              session and never touch a saved paper attempt.
            </p>

            <TopicalIndex className="mt-8" />
          </div>
        </section>
      )}

      <section className="border-t border-rule dark:border-rule-dark">
        <div className="page-container-trial page-pad">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
            <div>
              <h2 className="max-w-xl font-serif text-[2.1rem] leading-[1.05] text-graphite dark:text-paper">
                Two papers, marked like the real thing.
              </h2>
              <p className="mt-3 max-w-xl text-[14px] leading-7 text-graphite-soft dark:text-paper/60">
                Every set is rebuilt from its official marking scheme. Paper 1 is scored at the
                end; Paper 2 is scored blank by blank, so a lost mark always has a reason you can
                read.
              </p>
              <p className="mt-5 text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
                Source · School trial papers, rebuilt from their official marking schemes.
              </p>
            </div>

            <dl className="divide-y divide-rule/70 dark:divide-rule-dark/70">
              {HOW.map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <dt className="font-serif text-[1.3rem] leading-none text-graphite dark:text-paper">
                    {item.title}
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  )
}
