import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Blocks, ChevronDown, FileCheck2, HardDrive } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import ContentLanguageBadge from '../components/ui/content-language-badge'
import TrialCover from '../components/trials/trial-cover'
import TopicalIndex from '../components/trials/topical-index'
import { TRIALS, groupTrials } from '../content/trials'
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

function TrialRow({ trial, best }) {
  return (
    <Link
      to={`/trials/${trial.id}`}
      data-testid={`trial-card-${trial.id}`}
      className="group grid transition-colors hover:bg-surface-light dark:hover:bg-white/[0.02] md:grid-cols-[minmax(0,1fr)_11rem]"
    >
      <div className="min-w-0 px-1 py-5 md:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-5 items-center border border-rule bg-paper-warm px-1.5 text-[9px] font-bold tracking-[0.1em] text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/60">
            {trial.code}
          </span>
          {trial.language === 'bm' && <ContentLanguageBadge showLabel={false} />}
          {trial.papers.map((paper) => (
            <span
              key={paper.id}
              className="text-[12px] font-print text-graphite-muted dark:text-paper/45"
            >
              {paper.name} · {paper.marks} marks
            </span>
          ))}
        </div>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
          {trial.blurb}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-rule px-1 pb-5 dark:border-rule-dark md:flex-col md:items-end md:justify-center md:gap-2.5 md:border-l md:px-5 md:py-5">
        <span className="text-[12px] font-print text-graphite-muted dark:text-paper/40">
          {best == null ? 'Not started' : `Best ${best}%`}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-graphite transition-colors group-hover:text-school dark:text-paper/75 dark:group-hover:text-school-light">
          Open trial
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

// Years fold away first so a subject with several sittings opens on a short list,
// and sources fold again inside the year. Both start closed, so the archive stays
// one screen tall however many sets are added; the counts stay visible.
function YearFolder({ year, places, records }) {
  const [open, setOpen] = useState(false)
  const setCount = places.reduce((total, place) => total + place.trials.length, 0)

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-baseline justify-between gap-2 border-b border-graphite/15 pb-1.5 text-left transition-colors hover:border-school/40 dark:border-paper/15 dark:hover:border-school-light/40"
      >
        <span className="inline-flex items-baseline gap-2 font-serif text-2xl leading-none tracking-[-0.03em] text-graphite dark:text-paper">
          <ChevronDown
            className={`h-4 w-4 self-center text-graphite-muted transition-transform dark:text-paper/35 ${
              open ? '' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
          {year}
        </span>
        <span className="text-[11px] font-print text-graphite-muted dark:text-paper/35">
          {countLabel(setCount, 'set')} · {countLabel(places.length, 'source')}
        </span>
      </button>

      {open && (
        <div className="mt-4 space-y-4 border-l border-rule pl-4 dark:border-rule-dark">
          {places.map(({ place, trials }) => (
            <PlaceGroup key={place} place={place} trials={trials} records={records} />
          ))}
        </div>
      )}
    </div>
  )
}

function PlaceGroup({ place, trials, records }) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center justify-between gap-2 border-b border-graphite/15 pb-1.5 text-left transition-colors hover:border-school/40 dark:border-paper/15 dark:hover:border-school-light/40"
      >
        <span className="inline-flex items-center gap-2 font-serif text-lg leading-none tracking-[-0.015em] text-graphite dark:text-paper/85">
          <ChevronDown
            className={`h-4 w-4 text-graphite-muted transition-transform dark:text-paper/35 ${
              open ? '' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
          {place}
        </span>
        <span className="text-[11px] font-print text-graphite-muted dark:text-paper/35">
          {countLabel(trials.length, 'set')}
        </span>
      </button>

      {open && (
        <div className="divide-y divide-rule/80 dark:divide-rule-dark/80">
          {trials.map((trial) => (
            <TrialRow key={trial.id} trial={trial} best={bestOf(records, trial)} />
          ))}
        </div>
      )}
    </div>
  )
}

const HOW = [
  {
    icon: FileCheck2,
    label: 'Paper 1',
    title: 'Sit the multiple choice.',
    body: 'Forty questions, one answer each. Nothing is revealed until you finish, so the score means something.',
  },
  {
    icon: Blocks,
    label: 'Paper 2',
    title: 'Rebuild the scheme.',
    body: 'Complete each marking point from a word bank. Every blank is one mark, exactly like the scheme.',
  },
  {
    icon: HardDrive,
    label: 'Progress',
    title: 'Kept on this device.',
    body: 'Drafts and best scores stay in this browser. Close the tab and the paper is still where you left it.',
  },
]

export default function Trials() {
  const records = useTrialRecords()
  const groups = groupTrials()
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
    district: 'ALL SOURCES',
    language: null,
  }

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
          { label: 'Paper sets', value: String(TRIALS.length).padStart(2, '0') },
          { label: 'Papers', value: String(paperCount).padStart(2, '0') },
          { label: 'Marks', value: String(marksCount) },
          { label: 'Source', value: TRIALS.length === 1 ? 'School trial' : 'School trials' },
        ]}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionLabel>Archive</SectionLabel>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              Browse by subject, year and source.
            </h2>
          </div>
          <span className="text-[12px] font-print text-graphite-muted dark:text-paper/45">
            {countLabel(groups.length, 'subject')} · {countLabel(TRIALS.length, 'set')} ·{' '}
            {countLabel(paperCount, 'paper')}
          </span>
        </div>

        <div className="mt-5 border-t border-rule dark:border-rule-dark">
          {groups.map(({ subject, years: subjectYears }) => {
            const subjectCount = subjectYears.reduce(
              (total, year) =>
                total + year.places.reduce((sum, place) => sum + place.trials.length, 0),
              0,
            )

            return (
              <section
                key={subject}
                className="border-b border-rule py-7 last:border-b-0 dark:border-rule-dark"
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="font-serif text-3xl leading-none tracking-[-0.03em] text-graphite dark:text-paper">
                    {subject}
                  </h3>
                  <span className="text-[11px] font-print text-graphite-muted dark:text-paper/35">
                    {countLabel(subjectCount, 'set')} · {countLabel(subjectYears.length, 'year')}
                  </span>
                </div>

                <div className="mt-5 space-y-6">
                  {subjectYears.map(({ year, places }) => (
                    <YearFolder key={year} year={year} places={places} records={records} />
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
          className="border-t border-rule bg-paper-warm/40 dark:border-rule-dark dark:bg-white/[0.015]"
        >
          <div className="page-container-trial page-pad">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <SectionLabel>Topical</SectionLabel>
                <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
                  Study by syllabus topic.
                </h2>
              </div>
              <span className="text-[12px] font-print text-graphite-muted dark:text-paper/40">
                {topicalTotals.topics} topics · {topicalTotals.questions} questions
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
              Pull every question on one chapter into a single set, across every trial. Answer
              each question first; the explanation or marking scheme follows. Marks stay in the
              session and never touch a saved paper attempt.
            </p>

            <TopicalIndex className="mt-8" />
          </div>
        </section>
      )}

      <section className="border-t border-rule bg-paper-warm/45 dark:border-rule-dark dark:bg-white/[0.02]">
        <div className="page-container-trial page-pad">
          <SectionLabel>How it works</SectionLabel>
          <div className="mt-5 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {HOW.map((item) => (
              <div key={item.label} className="border-t border-graphite/15 pt-4 dark:border-paper/15">
                <div className="flex items-center gap-2 text-[11px] font-print text-school dark:text-school-light">
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </div>
                <h3 className="mt-2.5 font-serif text-xl leading-snug tracking-[-0.01em] text-graphite dark:text-paper">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 border-t border-rule pt-4 text-[12px] font-print text-graphite-muted dark:border-rule-dark dark:text-paper/35">
            Source · School trial papers, rebuilt from their official marking schemes.
          </p>
        </div>
      </section>
    </div>
  )
}
