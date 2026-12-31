import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import PaperFilters from '../components/trials/paper-filters'
import { landOn, slideIn } from '../components/trials/paper-motion'
import { PaperShelf, UpNext } from '../components/trials/paper-shelf'
import { SetList, StampKey } from '../components/trials/paper-tile'
import TopicalIndex from '../components/trials/topical-index'
import PageHeader, { BackLink } from '../components/ui/page-header'
import BookCover from '../components/ui/subject-art'
import { SUBJECTS } from '../content/subjects'
import { TRIALS, trialSubjectName } from '../content/trials'
import { getCombinedTopicSubjects } from '../content/trials/topics'
import { CONTACT_EMAIL } from '../lib/contact'
import { useT } from '../lib/i18n'
import { subjectId, subjectName } from '../lib/subject-name'
import {
  NO_FILTERS,
  countDone,
  countPapers,
  filterPapers,
  isFiltered,
  readFilters,
  setsByYear,
  suggestNext,
  unfinishedPapers,
  writeFilters,
} from '../lib/trial-browse'
import { useTrialRecords } from '../lib/trials'

const TOPICS = new Map(getCombinedTopicSubjects().map((group) => [group.subject, group.forms]))

// `name` is what the address uses, `raw` the subject as the papers have it.
const PAPER_SUBJECTS = [...new Set(TRIALS.map((trial) => trial.subject))]
  .map((raw) => {
    const trials = TRIALS.filter((trial) => trial.subject === raw)
    const sets = filterPapers(trials, NO_FILTERS, {})
    return { raw, name: trialSubjectName(raw), trials, sets, total: countPapers(sets) }
  })
  .sort((a, b) => b.total - a.total)
const PAPER_TOTAL = PAPER_SUBJECTS.reduce((sum, subject) => sum + subject.total, 0)

const subjectPath = (name, filters = NO_FILTERS) => `/trials?${writeFilters(new URLSearchParams({ subject: name }), { ...filters, q: '' })}`

// The filters live in the address, so going back finds them as they were. The
// search box answers at once and the address follows when the typing stops.
function useFilters() {
  const [params, setParams] = useSearchParams()
  const { key } = useLocation()
  const [filters, setFilters] = useState(() => readFilters(params))
  const mine = useRef(null)
  const timer = useRef(0)
  const keepScroll = useRef(null)

  // Moving to another address from outside, such as Back or the menu, wins.
  const address = params.toString()
  useEffect(() => {
    if (address !== mine.current) setFilters(readFilters(params))
    mine.current = address
  }, [address, key])
  useEffect(() => () => clearTimeout(timer.current), [])

  // Every new address sends the page to its top; a filter should not.
  useLayoutEffect(() => {
    if (keepScroll.current != null) window.scrollTo({ top: keepScroll.current, behavior: 'instant' })
    keepScroll.current = null
  }, [address])

  const change = (next) => {
    const typing = next.q !== filters.q
    setFilters(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => {
        const written = writeFilters(new URLSearchParams(window.location.search), next)
        if (written.toString() === address) return
        mine.current = written.toString()
        keepScroll.current = window.scrollY
        setParams(written, { replace: true })
      },
      typing ? 300 : 0,
    )
  }
  return [filters, change]
}

function NothingFound({ filters, onClear }) {
  const { t } = useT()
  return (
    <div role="status" className="py-4">
      <p className="title-section">{filters.q.trim() ? t('trials_noMatch', { query: filters.q.trim() }) : t('pp_noneLeft')}</p>
      <button type="button" onClick={onClear} className="mt-4 tap btn btn-primary">
        {t('pp_clear')}
      </button>
    </div>
  )
}

// A list that changed under a filter settles in, so the change is noticed.
function useSettle(value) {
  const ref = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (!first.current) slideIn(ref.current)
    first.current = false
  }, [value])
  return ref
}

function YearLists({ sets, records }) {
  return setsByYear(sets).map(({ year, sets: list }) => (
    <section key={year} aria-labelledby={`year-${year}`} className="mt-7 first:mt-0">
      <h2 id={`year-${year}`} className="mb-2.5 title-section">
        {year}
      </h2>
      <SetList sets={list} records={records} />
    </section>
  ))
}

function FoundLists({ sets, records, filters }) {
  const { t, lang } = useT()
  return PAPER_SUBJECTS.map(({ raw, name }) => {
    const mine = setsByYear(sets.filter(({ trial }) => trial.subject === raw)).flatMap((year) => year.sets)
    if (!mine.length) return null
    return (
      <section key={raw} aria-labelledby={`found-${name}`} className="mt-7 first:mt-0">
        <h2 id={`found-${name}`} className="mb-2.5">
          <Link to={subjectPath(name, filters)} className="tap-row inline-flex items-center gap-3 title-section hover:underline">
            <BookCover mini name={subjectId(raw)} className="w-8" />
            {subjectName(raw, lang)}
            <span className="small-print font-normal">{t(countPapers(mine) === 1 ? 'pp_paperCountOne' : 'pp_paperCount', { n: countPapers(mine) })}</span>
          </Link>
        </h2>
        <SetList sets={mine} records={records} showYear={!filters.year} />
      </section>
    )
  })
}

// Whose papers these are, and who to write to about taking one down.
function CopyrightNotice() {
  const { t } = useT()
  return (
    <p className="mt-10 max-w-3xl small-print" data-testid="papers-copyright">
      {t('trials_copyright')}{' '}
      <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
        {CONTACT_EMAIL}
      </a>
    </p>
  )
}

// Every subject's papers: what to carry on with, the shelf, or what was found.
function AllSubjects({ records, filters, onFilters }) {
  const { t } = useT()
  const filtered = isFiltered(filters)
  const found = filtered ? filterPapers(TRIALS, filters, records) : []
  const listRef = useSettle(JSON.stringify(filters))

  return (
    <div className="page-in">
      <PageHeader
        title={t('navPastPapers')}
        id="trials-heading"
        aside={
          <label className="relative block w-full sm:w-80">
            <span className="sr-only">{t('trials_searchLabel')}</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" aria-hidden="true" />
            <input
              type="search"
              value={filters.q}
              onChange={(event) => onFilters({ ...filters, q: event.target.value })}
              placeholder={t('trials_searchPlaceholder')}
              className="field !pl-10"
            />
          </label>
        }
      >
        <p className="mt-2 font-print text-[17px] text-graphite-soft dark:text-paper/70">
          {t('pp_holds', { papers: PAPER_TOTAL, subjects: PAPER_SUBJECTS.length })}
        </p>
      </PageHeader>

      <div className="page-container pb-14 pt-4 sm:pt-5">
        <PaperFilters trials={TRIALS} filters={filters} onChange={onFilters}>
          {filtered && found.length > 0 && (
            <span role="status" className="font-print text-[17px] text-graphite dark:text-paper">
              {t(countPapers(found) === 1 ? 'pp_paperCountOne' : 'pp_paperCount', { n: countPapers(found) })}
            </span>
          )}
        </PaperFilters>

        <div ref={listRef} className="mt-5 sm:mt-6">
          {!filtered ? (
            <>
              <UpNext unfinished={unfinishedPapers(records)} suggested={suggestNext(records)} />
              <PaperShelf
                subjects={PAPER_SUBJECTS.map((subject) => ({
                  ...subject,
                  to: subjectPath(subject.name),
                  done: countDone(subject.sets, records),
                }))}
              />
            </>
          ) : found.length ? (
            <FoundLists sets={found} records={records} filters={filters} />
          ) : (
            <NothingFound filters={filters} onClear={() => onFilters(NO_FILTERS)} />
          )}
        </div>
        <CopyrightNotice />
      </div>
    </div>
  )
}

// One subject's papers, by year or by chapter. The twin of its notes page.
function OneSubject({ subject, records, filters, onFilters, byTopic, onView }) {
  const { t, lang } = useT()
  const { hash } = useLocation()
  const { raw, name, trials, total } = subject
  const id = subjectId(raw)
  const forms = TOPICS.get(name)
  const showTopics = byTopic && forms
  const notes = SUBJECTS.filter((item) => item.active && CATALOG[item.slug] && item.name.en === id).pop()
  // A search from the shelf is not carried in here; there is no box to clear it.
  const here = { ...filters, q: '' }
  const sets = filterPapers(trials, here, records)
  const listRef = useSettle(`${byTopic}${JSON.stringify(here)}`)

  // Coming back from a paper lands on its own line, not at the top of the list.
  useLayoutEffect(() => {
    if (!hash.startsWith('#set-')) return
    const row = document.getElementById(hash.slice(1))
    landOn(row, 'center')
    slideIn(row)
  }, [hash])

  return (
    <div className="page-in">
      <PageHeader
        subject={id}
        title={subjectName(raw, lang)}
        back={
          <BackLink to="/trials" testId="back-trials">
            {t('navPastPapers')}
          </BackLink>
        }
      >
        <p className="mt-2.5 font-print text-[17px]" data-testid="subject-count">
          {t('pp_doneOf', { done: countDone(subject.sets, records), total })}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          {forms && (
            <div className="seg" role="group" aria-label={t('trials_view')}>
              <button type="button" className="tap max-sm:!h-10" aria-pressed={!byTopic} onClick={() => onView(false)}>
                {t('trials_byYear')}
              </button>
              <button type="button" className="tap max-sm:!h-10" aria-pressed={byTopic} onClick={() => onView(true)}>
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

      <div ref={listRef} className="page-container pb-14 pt-5 sm:pt-6">
        {showTopics ? (
          <TopicalIndex forms={forms} />
        ) : (
          <>
            {(trials.length > 2 || isFiltered(here)) && (
              <div className="mb-5 grid gap-3.5">
                <PaperFilters trials={trials} filters={here} onChange={onFilters} />
                <StampKey />
              </div>
            )}
            {sets.length ? <YearLists sets={sets} records={records} /> : <NothingFound filters={here} onClear={() => onFilters(NO_FILTERS)} />}
          </>
        )}
        <CopyrightNotice />
      </div>
    </div>
  )
}

export default function Trials() {
  const records = useTrialRecords()
  const [params, setParams] = useSearchParams()
  const [filters, setFilters] = useFilters()
  const subject = PAPER_SUBJECTS.find((item) => item.name === params.get('subject'))
  if (!subject) return <AllSubjects records={records} filters={filters} onFilters={setFilters} />
  return (
    <OneSubject
      key={subject.name}
      subject={subject}
      records={records}
      filters={filters}
      onFilters={setFilters}
      byTopic={params.get('view') === 'topic'}
      onView={(topic) => {
        const next = new URLSearchParams(params)
        if (topic) next.set('view', 'topic')
        else next.delete('view')
        setParams(next, { replace: true })
      }}
    />
  )
}
