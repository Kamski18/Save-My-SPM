import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, Clock3, Layers } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import TrialCover from '../components/trials/trial-cover'
import TopicalIndex from '../components/trials/topical-index'
import { getTrial } from '../content/trials'
import { trialTopicTotals } from '../content/trials/topics'
import { useTrialRecords } from '../lib/trials'

function PaperCard({ trial, paper, best }) {
  const isMcq = paper.kind === 'mcq'

  return (
    <Link
      to={`/trials/${trial.id}/paper/${paper.id}`}
      data-testid={`paper-card-${paper.id}`}
      className="tap-card group flex h-full flex-col border border-rule bg-surface-light shadow-soft transition-[border-color,box-shadow] hover:border-graphite/35 hover:shadow-lift dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/25"
    >
      <div className="flex items-center justify-between gap-3 border-b border-rule card-region py-4 dark:border-rule-dark">
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-school dark:text-school-light">
          {paper.name}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/35">
          {paper.code}
        </span>
      </div>

      <div className="flex flex-1 flex-col card-region py-5">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-[3.6rem] leading-[0.8] tracking-[-0.05em] text-graphite dark:text-paper">
            {paper.marks}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
            marks
          </span>
        </div>

        <p className="mt-3 text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
          {paper.description}
        </p>

        <div className="mt-4 space-y-2 border-t border-rule pt-4 dark:border-rule-dark">
          <div className="flex items-center justify-between gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-graphite-muted dark:text-paper/40">
              <Clock3 className="h-3 w-3" aria-hidden="true" />
              Time
            </span>
            <span className="font-semibold text-graphite dark:text-paper/75">{paper.duration}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-graphite-muted dark:text-paper/40">
              <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
              Marked
            </span>
            <span className="font-semibold text-graphite dark:text-paper/75">
              {isMcq ? 'At the end' : 'Every blank'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-graphite-muted dark:text-paper/40">
              <Layers className="h-3 w-3" aria-hidden="true" />
              Format
            </span>
            <span className="font-semibold text-graphite dark:text-paper/75">
              {isMcq ? '40 questions' : 'A · all, B · 3 of 5'}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-rule pt-3 dark:border-rule-dark">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
            {best == null ? 'Not started' : `Best ${best}%`}
          </span>
          <span className="inline-flex min-h-9 items-center gap-1.5 border border-graphite/25 bg-paper-warm/60 px-2.5 text-[11px] font-semibold text-graphite transition-colors group-hover:border-school/40 group-hover:text-school dark:border-paper/25 dark:bg-white/[0.05] dark:text-paper/80 dark:group-hover:border-school-light/40 dark:group-hover:text-school-light sm:min-h-0 sm:border-0 sm:bg-transparent sm:px-0">
            {best == null ? 'Start paper' : 'Open paper'}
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
          <SectionLabel>404</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl leading-tight tracking-[-0.03em] text-graphite dark:text-paper">
            Trial not found.
          </h1>
          <Link
            to="/trials"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-school dark:text-school-light"
          >
            Back to trial papers
          </Link>
        </div>
      </div>
    )
  }

  const totalMarks = trial.papers.reduce((total, paper) => total + paper.marks, 0)
  const topicalTotals = trialTopicTotals(trial.id)

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <TrialCover
        trial={trial}
        backTo="/trials"
        backLabel="All trial papers"
        eyebrow={`${trial.state} · ${trial.district} · ${trial.year}`}
        title={`${trial.subject}, ${trial.district}.`}
        lead={trial.blurb}
        meta={[
          { label: 'Paper 1', value: `${trial.papers[0].marks} marks` },
          { label: 'Paper 2', value: `${trial.papers[1].marks} marks` },
          { label: 'Total', value: `${totalMarks} marks` },
          { label: 'Scheme', value: 'Included' },
        ]}
      />

      <section className="page-container-trial page-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionLabel>The papers</SectionLabel>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              Choose a paper to begin.
            </h2>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
            {trial.source}
          </span>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {trial.papers.map((paper) => (
            <PaperCard
              key={paper.id}
              trial={trial}
              paper={paper}
              best={records?.[trial.id]?.[paper.id]?.best ?? null}
            />
          ))}
        </div>

        <div className="mt-10 grid gap-6 border-t border-rule pt-6 dark:border-rule-dark md:grid-cols-[13rem_minmax(0,1fr)]">
          <div>
            <SectionLabel>Before you begin</SectionLabel>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite dark:text-paper/70">
                Paper 1
              </div>
              <p className="mt-1.5 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                Answer all forty questions. Nothing is marked until you finish the paper.
              </p>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite dark:text-paper/70">
                Paper 2
              </div>
              <p className="mt-1.5 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                Complete the marking points with the word bank. Each blank is one mark.
              </p>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite dark:text-paper/70">
                Your score
              </div>
              <p className="mt-1.5 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                Drafts and best scores stay in this browser. You can leave and return at any point.
              </p>
            </div>
          </div>
        </div>

        {topicalTotals.topics > 0 && (
          <section
            id="topical"
            aria-labelledby="topical-title"
            className="mt-10 border-t border-rule pt-6 dark:border-rule-dark"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <SectionLabel>Topical</SectionLabel>
                <h2
                  id="topical-title"
                  className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper"
                >
                  Study by syllabus topic.
                </h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                {topicalTotals.topics} topics · {topicalTotals.questions} questions
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
              Pull every question on one chapter into a single set. Answer each question first;
              the explanation or marking scheme follows. Marks stay in the session, so studying
              here never changes a saved paper attempt.
            </p>

            <TopicalIndex trial={trial} className="mt-5" />
          </section>
        )}

        <p className="mt-8 border-t border-rule pt-4 text-[10px] uppercase tracking-[0.12em] text-graphite-muted dark:border-rule-dark dark:text-paper/35">
          Source · {trial.source}. Paper 2 is a study reconstruction of the official marking scheme.
        </p>
      </section>
    </div>
  )
}
