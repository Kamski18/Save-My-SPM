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
import { useT } from '../lib/i18n'

// Each paper is a booklet half: an ink band with the paper name, the marks set
// large, then only the facts a student needs before starting.
function PaperCard({ trial, paper, best, inProgress = false }) {
  const { t } = useT()
  const isMcq = paper.kind === 'mcq'
  const facts = [
    [t('trial_time'), paper.duration],
    [t('trial_marked'), paper.marked || (isMcq ? t('trial_atEnd') : t('trial_everyBlank'))],
    [t('trial_format'), paper.format || (isMcq ? t('trials_questionsCount', { n: 40 }) : t('trial_formatCloze'))],
  ]

  return (
    <Link
      to={`/trials/${trial.id}/paper/${paper.id}`}
      data-testid={`paper-card-${paper.id}`}
      className="tap-card group flex h-full flex-col overflow-hidden border border-rule bg-surface-light shadow-soft transition-[border-color,box-shadow] hover:border-graphite/35 hover:shadow-lift dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/25"
    >
      <div className="flex items-center justify-between gap-3 bg-navy px-5 py-3.5 text-paper">
        <span className="font-serif text-[1.7rem] leading-none">{paper.name}</span>
        <span className="text-[14.5px] font-print text-paper/70">{paper.code}</span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-[3.4rem] leading-[0.8] text-graphite dark:text-paper">
            {paper.marks}
          </span>
          <span className="text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
            {t('marksLabel')}
          </span>
        </div>

        <p className="mt-2 text-[16px] leading-6 text-graphite-soft dark:text-paper/60">
          {paper.description}
        </p>

        <dl className="mt-5 space-y-2 text-[15px]">
          {facts.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4">
              <dt className="font-print text-graphite-muted dark:text-paper/40">{label}</dt>
              <dd className="text-right font-semibold text-graphite dark:text-paper/75">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-rule pt-4 dark:border-rule-dark">
          <span
            className={`inline-flex items-center gap-1.5 text-[15px] font-print ${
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
                ? t('trials_inProgress')
                : t('trials_notStarted')
              : inProgress
                ? `${t('trials_best', { n: best })} · ${t('trials_inProgress')}`
                : t('trials_best', { n: best })}
          </span>
          <span className="inline-flex min-h-9 items-center gap-1.5 bg-graphite px-3.5 text-[15px] font-semibold text-paper transition-colors group-hover:bg-school dark:bg-paper dark:text-graphite dark:group-hover:bg-school-light">
            {best == null ? (inProgress ? t('trial_resume') : t('trial_startPaper')) : t('trial_openPaper')}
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
  const { t } = useT()
  const { trialId } = useParams()
  const trial = getTrial(trialId)
  const records = useTrialRecords()

  if (!trial) {
    return (
      <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
        <div className="page-container-narrow page-pad">
          <p className="text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
            {t('trial_notFound')}
          </p>
          <h1 className="mt-2 font-serif text-5xl leading-tight text-graphite dark:text-paper">
            {t('trial_moved')}
          </h1>
          <Link
            to="/trials"
            className="mt-7 inline-flex items-center gap-2 text-base font-semibold text-school dark:text-school-light"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('allTrialPapers')}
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
        backLabel={t('allTrialPapers')}
        eyebrow={trialEyebrow(trial)}
        title={`${trialSubjectName(trial.subject)}, ${place}.`}
        lead={trialBlurb(trial)}
        meta={[
          ...trial.papers.map((paper) => ({
            label: paper.name,
            value: t('marksCount', { n: paper.marks }),
          })),
          { label: t('trial_total'), value: t('marksCount', { n: totalMarks }) },
          ...(hasCloze ? [{ label: t('trial_scheme'), value: t('trial_included') }] : []),
        ]}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-[2.1rem] leading-none text-graphite dark:text-paper">
            {t('trial_choosePaper')}
          </h2>
          <span className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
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

        <p className="mt-8 max-w-3xl border-t border-rule pt-4 text-[15px] leading-6 text-graphite-muted dark:border-rule-dark dark:text-paper/40">
          {t('trial_draftNote')}
          {hasCloze ? ` ${t('trial_clozeNote')}` : ''}
        </p>
      </section>
    </div>
  )
}
