import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import TrialCover from '../components/trials/trial-cover'
import TopicalIndex from '../components/trials/topical-index'
import {
  TRIALS,
  groupTrialsByYear,
  trialMatches,
  trialPlace,
  trialSubjectName,
} from '../content/trials'
import { combinedTopicTotals } from '../content/trials/topics'
import { useTrialRecords } from '../lib/trials'
import { useT } from '../lib/i18n'

// noun is a locale key stem: count_set / count_sets, count_source / count_sources.
function countLabel(t, count, noun) {
  return t(count === 1 ? `count_${noun}` : `count_${noun}s`, { n: count })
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
  const { t } = useT()
  const place = trialPlace(trial)
  const state = trial.state && trial.state !== place ? trial.state : null

  return (
    <Link
      to={`/trials/${trial.id}`}
      data-testid={`trial-card-${trial.id}`}
      className="group grid gap-3 border-b border-rule/70 py-4 transition-colors hover:bg-surface-light/80 dark:border-rule-dark/70 dark:hover:bg-white/[0.03] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:px-3"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 className="font-serif text-[1.55rem] leading-none text-graphite dark:text-paper">
            {place}
          </h3>
          {state && (
            <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
              {state}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[15px] leading-5 text-graphite-soft dark:text-paper/60">
          {trial.papers
            .map((paper) =>
              t('trials_paperMarks', { paper: paper.name.replace(/^Paper /, ''), n: paper.marks }),
            )
            .join(' · ')}
        </p>
      </div>

      <div className="flex items-center justify-between gap-5 sm:justify-end">
        <span
          className={`text-[15px] font-print ${
            best == null
              ? 'text-graphite-muted dark:text-paper/55'
              : 'text-graphite dark:text-paper/80'
          }`}
        >
          {best == null
            ? inProgress
              ? t('trials_inProgress')
              : t('trials_notStarted')
            : inProgress
              ? `${t('trials_best', { n: best })} · ${t('trials_inProgress')}`
              : t('trials_best', { n: best })}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-graphite-muted transition-colors group-hover:text-school dark:text-paper/70 dark:group-hover:text-school-light">
          {best == null ? t('trials_start') : t('open')}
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
  { title: 'community_paper1', body: 'trials_howP1' },
  { title: 'community_paper2', body: 'trials_howP2' },
  { title: 'trials_progress', body: 'trials_howProgress' },
]

const ALL = 'All'

function FilterRow({ label, options, value, onChange, allLabel }) {
  if (options.length < 2) return null
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {[ALL, ...options].map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          aria-pressed={value === option}
          className={`border px-3 py-1.5 text-[15px] font-print transition-colors ${
            value === option
              ? 'border-graphite bg-graphite text-paper dark:border-paper dark:bg-paper dark:text-navy'
              : 'border-rule text-graphite-soft hover:border-graphite/40 dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/40'
          }`}
        >
          {option === ALL ? allLabel : option}
        </button>
      ))}
    </div>
  )
}

// Search, a year switch and a subject switch filter the same list, so nothing
// is hidden behind a second view. Year sections show every subject at once.
export default function Trials() {
  const { t } = useT()
  const records = useTrialRecords()
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState(ALL)
  const [year, setYear] = useState(ALL)
  const q = query.trim().toLowerCase()
  const subjects = [...new Set(TRIALS.map((trial) => trialSubjectName(trial.subject)))].sort()
  const yearOptions = [...new Set(TRIALS.map((trial) => trial.year))].sort((a, b) => b - a)
  const filtered = TRIALS.filter(
    (trial) =>
      (subject === ALL || trialSubjectName(trial.subject) === subject) &&
      (year === ALL || String(trial.year) === String(year)) &&
      trialMatches(trial, q),
  )
  const yearGroups = groupTrialsByYear(filtered)
  const filtering = q !== '' || subject !== ALL || year !== ALL
  const clearFilters = () => {
    setQuery('')
    setSubject(ALL)
    setYear(ALL)
  }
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
        backLabel={t('allSubjects')}
        eyebrow={`${t('trialPapers')} · ${coverYears}`}
        title={t('trials_title')}
        lead={t('trials_lead')}
        meta={[
          { label: t('trials_paperSets'), value: String(TRIALS.length) },
          { label: t('trials_papers'), value: String(paperCount) },
          { label: t('community_marks'), value: marksCount.toLocaleString('en-MY') },
          { label: t('trials_sources'), value: String(placeCount) },
        ]}
        stamp={{
          label: t('trials_schoolTrials'),
          year: coverYears,
          lines: [countLabel(t, TRIALS.length, 'set'), countLabel(t, paperCount, 'paper')],
        }}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-[2.1rem] leading-none text-graphite dark:text-paper">
            {t('trials_browse')}
          </h2>
          <span className="flex flex-wrap items-center gap-3 text-[15px] font-print text-graphite-muted dark:text-paper/45">
            {filtering
              ? t('trials_shown', { sets: countLabel(t, filtered.length, 'set') })
              : t('trials_from', { sets: countLabel(t, TRIALS.length, 'set'), sources: countLabel(t, placeCount, 'source') })}
            {filtering && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-9 border border-rule px-3 text-graphite-soft transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/40 dark:hover:text-paper"
              >
                {t('trials_clearFilters')}
              </button>
            )}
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
                placeholder={t('trials_searchPlaceholder')}
                aria-label={t('trials_searchLabel')}
                className="w-full bg-transparent py-2.5 text-[16px] text-graphite outline-none placeholder:text-graphite-muted/70 focus-visible:outline-none dark:text-paper dark:placeholder:text-paper/35"
              />
            </div>

            <FilterRow
              label={t('trials_filterYear')}
              options={yearOptions}
              value={year}
              onChange={setYear}
              allLabel={t('trials_allYears')}
            />
            <FilterRow
              label={t('trials_filterSubject')}
              options={subjects}
              value={subject}
              onChange={setSubject}
              allLabel={t('trials_allSubjects')}
            />
          </div>

          {yearGroups.length === 0 && (
            <p className="py-6 text-[16px] text-graphite-soft dark:text-paper/60">
              {query.trim() ? t('trials_noMatch', { query: query.trim() }) : t('trials_noMatchFilters')}{' '}
              <button
                type="button"
                onClick={clearFilters}
                className="underline underline-offset-2 hover:text-graphite dark:hover:text-paper"
              >
                {t('trials_clearFilters')}
              </button>
            </p>
          )}

          {yearGroups.map(({ year: sectionYear, subjects: sectionSubjects }) => {
            const yearTrials = sectionSubjects.flatMap((group) => group.trials)
            return (
              <section key={sectionYear} aria-labelledby={`year-${sectionYear}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-graphite/25 pb-2 dark:border-paper/25">
                  <h3
                    id={`year-${sectionYear}`}
                    className="font-serif text-[1.7rem] leading-none text-graphite dark:text-paper"
                  >
                    {sectionYear}
                  </h3>
                  <span className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                    {countLabel(t, sectionSubjects.length, 'subject')} ·{' '}
                    {countLabel(t, yearTrials.length, 'set')}
                  </span>
                </div>

                <div className="mt-4 space-y-6">
                  {sectionSubjects.map(({ subject: subjectName, trials }) => (
                    <div key={subjectName}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-graphite/15 pb-1.5 dark:border-paper/15">
                        <h4 className="font-serif text-[1.35rem] leading-none text-graphite dark:text-paper">
                          {trialSubjectName(subjectName)}
                        </h4>
                        <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
                          {countLabel(t, trials.length, 'set')}
                        </span>
                      </div>

                      <div className="mt-1 grid lg:grid-cols-2 lg:gap-x-10">
                        {trials.map((trial) => (
                          <TrialRow
                            key={trial.id}
                            trial={trial}
                            best={bestOf(records, trial)}
                            inProgress={hasDraftOf(records, trial)}
                          />
                        ))}
                      </div>
                    </div>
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
                {t('trials_byTopic')}
              </h2>
              <span className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                {t('topicsCount', { n: topicalTotals.topics })} · {t('trials_questionsCount', { n: topicalTotals.questions })}
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-[16.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {t('trials_byTopicLead')}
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
                {t('trials_howTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-[16.5px] leading-7 text-graphite-soft dark:text-paper/60">
                {t('trials_howLead')}
              </p>
              <p className="mt-5 text-[15px] font-print text-graphite-muted dark:text-paper/40">
                {t('trials_source')}
              </p>
            </div>

            <dl className="divide-y divide-rule/70 dark:divide-rule-dark/70">
              {HOW.map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <dt className="font-serif text-[1.45rem] leading-none text-graphite dark:text-paper">
                    {t(item.title)}
                  </dt>
                  <dd className="mt-1.5 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/55">
                    {t(item.body)}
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
