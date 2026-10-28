import { Link } from 'react-router-dom'
import { ArrowUpRight, Blocks, FileCheck2, HardDrive } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import ContentLanguageBadge from '../components/ui/content-language-badge'
import TrialCover from '../components/trials/trial-cover'
import TopicalIndex from '../components/trials/topical-index'
import { TRIALS } from '../content/trials'
import { trialTopicTotals } from '../content/trials/topics'
import { useTrialRecords } from '../lib/trials'

function bestOf(records, trial) {
  const papers = records?.[trial.id] || {}
  const scores = Object.values(papers)
    .map((paper) => paper?.best)
    .filter((value) => typeof value === 'number')
  return scores.length ? Math.max(...scores) : null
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
  const paperCount = TRIALS.reduce((total, trial) => total + trial.papers.length, 0)
  const topicalTotals = TRIALS.reduce(
    (total, trial) => {
      const set = trialTopicTotals(trial.id)
      return {
        topics: total.topics + set.topics,
        questions: total.questions + set.questions,
      }
    },
    { topics: 0, questions: 0 },
  )
  const firstTrial = TRIALS[0]

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <TrialCover
        trial={firstTrial}
        backTo="/home"
        backLabel="All subjects"
        eyebrow="Trial papers · 2026"
        title="Trial papers."
        lead="School trial papers, rebuilt as practice. Sit Paper 1 under exam conditions, or reconstruct Paper 2 from the official marking scheme, one point at a time."
        meta={[
          { label: 'Paper sets', value: String(TRIALS.length).padStart(2, '0') },
          { label: 'Papers', value: String(paperCount).padStart(2, '0') },
          { label: 'Marks', value: '140' },
          { label: 'Source', value: 'School trial' },
        ]}
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionLabel>Archive</SectionLabel>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              One paper set.
            </h2>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            {TRIALS.length} set · {paperCount} papers
          </span>
        </div>

        <div className="mt-4 border-t border-rule dark:border-rule-dark">
          {TRIALS.map((trial, index) => {
            const best = bestOf(records, trial)
            return (
              <Link
                key={trial.id}
                to={`/trials/${trial.id}`}
                data-testid={`trial-card-${trial.id}`}
                className="group grid border-b border-rule transition-colors hover:bg-surface-light dark:border-rule-dark dark:hover:bg-white/[0.02] md:grid-cols-[10rem_minmax(0,1fr)_11rem]"
              >
                <div className="flex items-baseline justify-between gap-3 border-rule px-1 py-5 dark:border-rule-dark md:block md:border-r md:px-5 md:py-6">
                  <div>
                    <div className="font-serif text-4xl leading-none tracking-[-0.04em] text-graphite dark:text-paper">
                      {trial.year}
                    </div>
                    <div className="mt-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
                      {trial.state}
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold text-graphite-soft dark:text-paper/65">
                      {trial.district}
                    </div>
                  </div>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35 md:mt-5 md:block">
                    {String(index + 1).padStart(2, '0')} / {String(TRIALS.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="min-w-0 px-1 py-5 md:px-5 md:py-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex h-5 items-center border border-rule bg-paper-warm px-1.5 text-[9px] font-bold tracking-[0.1em] text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/60">
                      {trial.code}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
                      {trial.subject}
                    </span>
                    {trial.language === 'bm' && <ContentLanguageBadge showLabel={false} />}
                  </div>

                  <h3 className="mt-2 font-serif text-[1.75rem] leading-tight tracking-[-0.025em] text-graphite dark:text-paper">
                    {trial.district} trial
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
                    {trial.blurb}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-rule pt-3 dark:border-rule-dark">
                    {trial.papers.map((paper) => (
                      <span
                        key={paper.id}
                        className="text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/45"
                      >
                        {paper.name} · {paper.marks} marks
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-rule px-1 pb-5 dark:border-rule-dark md:flex-col md:items-end md:justify-center md:gap-2.5 md:border-l md:px-5 md:py-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                    {best == null ? 'Not started' : `Best ${best}%`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-graphite transition-colors group-hover:text-school dark:text-paper/75 dark:group-hover:text-school-light">
                    Open trial
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {topicalTotals.topics > 0 && (
        <section
          id="topical"
          className="border-t border-rule bg-paper-warm/40 dark:border-rule-dark dark:bg-white/[0.015]"
        >
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <SectionLabel>Topical</SectionLabel>
                <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
                  Study by syllabus topic.
                </h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                {topicalTotals.topics} topics · {topicalTotals.questions} questions
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
              Pull every trial question on one chapter into a single set. Read the question
              first, then reveal the answer or the marking scheme. Nothing is scored, so a
              study set never disturbs a paper attempt.
            </p>

            <div className="mt-7 space-y-9">
              {TRIALS.map((trial) => {
                const totals = trialTopicTotals(trial.id)
                if (!totals.topics) return null

                return (
                  <div key={trial.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-graphite/20 pb-2 dark:border-paper/15">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="font-serif text-lg leading-none tracking-[-0.02em] text-graphite dark:text-paper">
                          {trial.district} {trial.year}
                        </span>
                        <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
                          {trial.subject} · {totals.topics} topics · {totals.questions} questions
                        </span>
                      </div>
                      <Link
                        to={`/trials/${trial.id}`}
                        className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-school dark:text-paper/40 dark:hover:text-school-light"
                      >
                        Trial overview
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>

                    <TopicalIndex trial={trial} className="mt-4" />
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-rule bg-paper-warm/45 dark:border-rule-dark dark:bg-white/[0.02]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <SectionLabel>How it works</SectionLabel>
          <div className="mt-5 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {HOW.map((item) => (
              <div key={item.label} className="border-t border-graphite/15 pt-4 dark:border-paper/15">
                <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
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

          <p className="mt-8 border-t border-rule pt-4 text-[10px] uppercase tracking-[0.12em] text-graphite-muted dark:border-rule-dark dark:text-paper/35">
            Source · {firstTrial.source}
          </p>
        </div>
      </section>
    </div>
  )
}
