import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import SubjectShelf from '../components/SubjectCard'
import PaperTile from '../components/trials/paper-tile'
import TopicalIndex from '../components/trials/topical-index'
import PageHeader, { BackLink } from '../components/ui/page-header'
import { percentOf } from '../components/ui/progress-bar'
import ProgressRing from '../components/ui/progress-ring'
import { SUBJECTS } from '../content/subjects'
import { TRIALS, groupTrialsByYear, trialMatches, trialSubjectName } from '../content/trials'
import { getCombinedTopicSubjects } from '../content/trials/topics'
import { useT } from '../lib/i18n'
import { subjectId, subjectName } from '../lib/subject-name'
import { paperProgress, useTrialRecords } from '../lib/trials'

const SUBJECT_NAMES = [...new Set(TRIALS.map((trial) => trialSubjectName(trial.subject)))]
const TOPICS = new Map(getCombinedTopicSubjects().map((group) => [group.subject, group.forms]))

function countPapers(trials, records) {
  const papers = trials.flatMap((trial) => trial.papers.map((paper) => paperProgress(records?.[trial.id]?.[paper.id], paper)))
  return { done: papers.filter((paper) => paper.finished).length, total: papers.length }
}

const startedAt = (records, trial) =>
  trial.papers
    .map((paper) => records?.[trial.id]?.[paper.id])
    .filter((record) => record?.draft && !record.draft.finished && (record.progress?.done ?? 0) > 0)
    .map((record) => record.updatedAt)
    .sort()
    .pop()

function Tiles({ trials, records, cover = false }) {
  return (
    <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {trials.map((trial) => (
        <li key={trial.id}>
          <PaperTile trial={trial} records={records} cover={cover} />
        </li>
      ))}
    </ul>
  )
}

function YearSections({ trials, records, cover = false }) {
  return groupTrialsByYear(trials).map(({ year, subjects }) => (
    <section key={year} aria-labelledby={`year-${year}`} className="mt-8 first:mt-0">
      <h2 id={`year-${year}`} className="mb-3 title-section">
        {year}
      </h2>
      <Tiles trials={subjects.flatMap((group) => group.trials)} records={records} cover={cover} />
    </section>
  ))
}

// Every subject's papers as a shelf, the same shelf the notes open with.
function AllSubjects({ records }) {
  const { t } = useT()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const found = q ? TRIALS.filter((trial) => trialMatches(trial, q)) : []
  const started = TRIALS.filter((trial) => startedAt(records, trial))
    .sort((a, b) => startedAt(records, b).localeCompare(startedAt(records, a)))
    .slice(0, 3)

  return (
    <div className="page-in">
      <PageHeader
        title={t('navPastPapers')}
        id="trials-heading"
        aside={
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">{t('trials_searchLabel')}</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('trials_searchPlaceholder')}
              className="field !pl-10"
            />
          </label>
        }
      />

      <div className="page-container pb-14 pt-6 sm:pt-8">
        {q ? (
          found.length ? (
            <YearSections trials={found} records={records} cover />
          ) : (
            <p className="title-card" role="status">
              {t('trials_noMatch', { query: query.trim() })}
            </p>
          )
        ) : (
          <>
            {started.length > 0 && (
              <section aria-labelledby="trials-started" className="mb-10">
                <h2 id="trials-started" className="mb-3 title-section">
                  {t('trials_inProgress')}
                </h2>
                <Tiles trials={started} records={records} cover />
              </section>
            )}
            <SubjectShelf
              subjects={SUBJECT_NAMES.map((name) => {
                const { done, total } = countPapers(
                  TRIALS.filter((trial) => trialSubjectName(trial.subject) === name),
                  records,
                )
                return {
                  to: `/trials?subject=${encodeURIComponent(name)}`,
                  testId: `trials-subject-${name}`,
                  name: subjectId(name),
                  done,
                  total,
                  line: t('papersOf', { done, total }),
                }
              }).sort((a, b) => b.total - a.total)}
            />
          </>
        )}
      </div>
    </div>
  )
}

// One subject's papers, by year or by chapter. The twin of its notes page.
function OneSubject({ name, records, byTopic, onView }) {
  const { t, lang } = useT()
  const id = subjectId(name)
  const trials = TRIALS.filter((trial) => trialSubjectName(trial.subject) === name)
  const { done, total } = countPapers(trials, records)
  const forms = TOPICS.get(name)
  const notes = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug] && subject.name.en === id).pop()

  return (
    <div className="page-in">
      <PageHeader
        subject={id}
        title={subjectName(name, lang)}
        back={
          <BackLink to="/trials" testId="back-trials">
            {t('navPastPapers')}
          </BackLink>
        }
        aside={
          <ProgressRing size={112} stroke={12} percent={percentOf(done, total)} label={t('papersOf', { done, total })}>
            <span className="grid justify-items-center">
              <span className="text-[2.1rem]">
                {done}/{total}
              </span>
              <span className="font-print text-[14px] font-normal">{t('wordPapers')}</span>
            </span>
          </ProgressRing>
        }
      >
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {forms && (
            <div className="seg" role="group" aria-label={t('trials_view')}>
              <button type="button" className="tap" aria-pressed={!byTopic} onClick={() => onView(false)}>
                {t('trials_byYear')}
              </button>
              <button type="button" className="tap" aria-pressed={byTopic} onClick={() => onView(true)}>
                {t('trials_byChapter')}
              </button>
            </div>
          )}
          {notes && (
            <Link to={`/subject/${notes.slug}`} className="tap btn btn-quiet">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('dash_notesTitle')}
            </Link>
          )}
        </div>
      </PageHeader>

      <div className="page-container pb-14 pt-6 sm:pt-8">
        {byTopic && forms ? <TopicalIndex forms={forms} /> : <YearSections trials={trials} records={records} />}
      </div>
    </div>
  )
}

export default function Trials() {
  const records = useTrialRecords()
  const [params, setParams] = useSearchParams()
  const name = params.get('subject')
  if (!SUBJECT_NAMES.includes(name)) return <AllSubjects records={records} />
  return (
    <OneSubject
      key={name}
      name={name}
      records={records}
      byTopic={params.get('view') === 'topic'}
      onView={(topic) => setParams(topic ? { subject: name, view: 'topic' } : { subject: name }, { replace: true })}
    />
  )
}
