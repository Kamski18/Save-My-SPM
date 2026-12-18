import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import TrialCover from '../components/trials/trial-cover'
import {
  getTrial,
  trialBlurb,
  trialEyebrow,
  trialPlace,
  trialSource,
  trialSubjectName,
} from '../content/trials'
import { useTrialRecords } from '../lib/trials'

// Each paper is a booklet half: an ink band with the paper name, the marks set
// large, then only the facts a student needs before starting.
function PaperCard({ trial, paper, best, inProgress = false }) {
  const isMcq = paper.kind === 'mcq'
  const facts = [
    ['Time', paper.duration],
    ['Marked', isMcq ? 'At the end' : 'Every blank'],
    ['Format', isMcq ? '40 questions' : 'A · all, B · 3 of 5'],
  ]

  return (
    <Link
      to={`/trials/${trial.id}/paper/${paper.id}`}
      data-testid={`paper-card-${paper.id}`}
      className="tap-card group flex h-full flex-col overflow-hidden border border-rule bg-surface-light shadow-soft transition-[border-color,box-shadow] hover:border-graphite/35 hover:shadow-lift dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/25"
    >
      <div className="flex items-center justify-between gap-3 bg-navy px-5 py-3.5 text-paper">
        <span className="font-serif text-[1.5rem] leading-none">{paper.name}</span>
        <span className="text-[12px] font-print text-paper/70">{paper.code}</span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-[3.4rem] leading-[0.8] text-graphite dark:text-paper">
            {paper.marks}
          </span>
          <span className="text-[13px] font-print text-graphite-muted dark:text-paper/45">
            marks
          </span>
        </div>

        <p className="mt-2 text-[13.5px] leading-6 text-graphite-soft dark:text-paper/60">
          {paper.description}
        </p>

        <dl className="mt-5 space-y-2 text-[12.5px]">
          {facts.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4">
              <dt className="font-print text-graphite-muted dark:text-paper/40">{label}</dt>
              <dd className="text-right font-semibold text-graphite dark:text-paper/75">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-rule pt-4 dark:border-rule-dark">
          <span
            className={`inline-flex items-center gap-1.5 text-[12.5px] font-print ${
              best == null
                ? 'text-graphite-muted dark:text-paper/40'
                : 'text-graphite dark:text-paper/75'
            }`}
          >
            {best != null ? (
              <Check className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
            ) : null}
            {best == null
              ? inProgress
                ? 'In progress'
                : 'Not started'
              : inProgress
                ? `Best ${best}% · In progress`
                : `Best ${best}%`}
          </span>
          <span className="inline-flex min-h-9 items-center gap-1.5 bg-graphite px-3.5 text-[12.5px] font-semibold text-paper transition-colors group-hover:bg-school dark:bg-paper dark:text-graphite dark:group-hover:bg-school-light">
            {best == null ? (inProgress ? 'Resume paper' : 'Start paper') : 'Open paper'}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function Trial() {
  const { trialId } = useParams()
  const trial = getTrial(trialId)
  const records = useTrialRecords()

  if (!trial) {
    return (
      <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
        <div className="page-container-narrow page-pad">
          <p className="text-[13px] font-print text-graphite-muted dark:text-paper/45">
            Trial not found
          </p>
          <h1 className="mt-2 font-serif text-5xl leading-tight text-graphite dark:text-paper">
            This trial has moved.
          </h1>
          <Link
            to="/trials"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-school dark:text-school-light"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All trial papers
          </Link>
        </div>
      </div>
    )
  }

  const place = trialPlace(trial)
  const totalMarks = trial.papers.reduce((total, paper) => total + paper.marks, 0)
  const hasCloze = trial.papers.some((paper) => paper.kind !== 'mcq')
  return (
    <div className="page-in">
      <TrialCover
        trial={trial}
        backTo="/trials"
        backLabel="All trial papers"
        eyebrow={trialEyebrow(trial)}
        title={`${trialSubjectName(trial.subject)}, ${place}.`}
        lead={trialBlurb(trial)}
        meta={[
          ...trial.papers.map((paper) => ({
            label: paper.name,
            value: `${paper.marks} marks`,
          })),
          { label: 'Total', value: `${totalMarks} marks` },
          ...(hasCloze ? [{ label: 'Scheme', value: 'Included' }] : []),
        ]}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-[2.1rem] leading-none text-graphite dark:text-paper">
            Choose a paper.
          </h2>
          <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
            {trialSource(trial)}
          </span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {trial.papers.map((paper) => (
            <PaperCard
              key={paper.id}
              trial={trial}
              paper={paper}
              best={records?.[trial.id]?.[paper.id]?.best ?? null}
              inProgress={Boolean(
                records?.[trial.id]?.[paper.id]?.draft &&
                  !records[trial.id][paper.id].draft.finished,
              )}
            />
          ))}
        </div>

        <p className="mt-8 max-w-3xl border-t border-rule pt-4 text-[12.5px] leading-6 text-graphite-muted dark:border-rule-dark dark:text-paper/40">
          Drafts and best scores are saved in this browser, so you can leave a paper and pick it
          up later.
          {hasCloze
            ? ' Paper 2 is a study reconstruction of the official marking scheme; the wording of each marking point is the part worth memorising.'
            : ''}
        </p>
      </section>
    </div>
  )
}
