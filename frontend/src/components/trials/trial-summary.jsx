import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'

function verdict(percentage) {
  if (percentage >= 80) {
    return {
      title: 'A strong paper.',
      body: 'The scheme is clearly familiar. Keep the exact wording in mind for the real paper.',
    }
  }
  if (percentage >= 60) {
    return {
      title: 'A working pass.',
      body: 'The main points are there. Review the marking points you missed, then sit the paper again.',
    }
  }
  if (percentage >= 40) {
    return {
      title: 'Halfway there.',
      body: 'Open the marking scheme after each part. The wording is what the examiner is looking for.',
    }
  }
  return {
    title: 'Start with the scheme.',
    body: 'Read the marking points first, then rebuild the paper. The second attempt will feel different.',
  }
}

export default function TrialSummary({
  trial,
  paper,
  score,
  total,
  sections = [],
  breakdown = [],
  best = null,
  last = null,
  next = null,
  onRestart,
}) {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0
  const note = verdict(percentage)

  return (
    <section
      id="trial-summary"
      tabIndex={-1}
      aria-labelledby="trial-summary-title"
      className="scroll-mt-24 border border-rule bg-surface-light shadow-card outline-none focus-visible:outline-none dark:border-rule-dark dark:bg-surface-dark"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper-warm/45 card-region py-3 dark:border-rule-dark dark:bg-white/[0.025]">
        <p className="text-[13px] font-print text-graphite dark:text-paper/80">Paper result</p>
        <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
          {paper.name} · {paper.code}
        </span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="card-region py-6">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-[5rem] leading-[0.8] text-graphite dark:text-paper">
              {percentage}
            </span>
            <span className="text-lg font-semibold text-graphite-muted dark:text-paper/60">%</span>
          </div>

          <h2
            id="trial-summary-title"
            className="mt-4 font-serif text-2xl leading-tight text-graphite dark:text-paper sm:text-3xl"
          >
            {note.title}
          </h2>
          <p className="mt-2 max-w-xl text-[13.5px] leading-6 text-graphite-soft dark:text-paper/60">
            {note.body}
          </p>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3 text-[12.5px] font-print">
              <span className="text-graphite-muted dark:text-paper/45">Marks</span>
              <span className="tabular-nums text-graphite dark:text-paper/75">
                {score} / {total}
              </span>
            </div>
            <div className="mt-2 h-2 w-full bg-graphite/10 dark:bg-paper/10" aria-hidden="true">
              <div
                className="h-full bg-school transition-[width] duration-500 motion-reduce:transition-none dark:bg-school-light"
                style={{ width: `${Math.min(100, percentage)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-rule card-region py-6 dark:border-rule-dark md:border-l md:border-t-0">
          <p className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
            Section marks
          </p>
          <dl className="mt-3 space-y-3">
            {sections.map((section) => (
              <div key={section.id} className="flex items-baseline justify-between gap-3">
                <dt className="text-[13px] text-graphite-soft dark:text-paper/60">
                  {section.label}
                </dt>
                <dd className="font-serif text-xl leading-none tabular-nums text-graphite dark:text-paper">
                  {section.marks}
                  <span className="ml-0.5 font-sans text-[11.5px] font-semibold text-graphite-muted dark:text-paper/40">
                    /{section.max}
                  </span>
                </dd>
              </div>
            ))}
            {best != null && (
              <div className="flex items-baseline justify-between gap-3 border-t border-rule pt-3 dark:border-rule-dark">
                <dt className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                  Best
                </dt>
                <dd className="text-[13px] font-semibold text-graphite dark:text-paper/80">
                  {best}%
                  {last != null && (
                    <span className="ml-2 font-normal text-graphite-muted dark:text-paper/60">
                      Last {last}%
                    </span>
                  )}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {breakdown.length > 0 && (
        <div className="border-t border-rule card-region py-4 dark:border-rule-dark">
          <p className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
            By question
          </p>
          <div className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-5">
            {breakdown.map((item) => (
              <div
                key={item.key}
                className={`flex items-baseline justify-between gap-2 border-b border-rule/70 py-1.5 text-[12px] dark:border-rule-dark/70 ${
                  item.selected === false ? 'opacity-45' : ''
                }`}
              >
                <span className="font-semibold text-graphite-muted dark:text-paper/45">
                  {item.label}
                  {item.selected === false && ' · not counted'}
                </span>
                <span className="tabular-nums font-semibold text-graphite dark:text-paper/75">
                  {item.marks}/{item.max}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule card-region py-4 dark:border-rule-dark">
        <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
          Review the marking schemes below, then try the paper again.
        </span>
        <div className="flex items-center gap-4">
          <Link
            to={`/trials/${trial.id}`}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-print text-graphite-muted transition-colors hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
          >
            Trial overview
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
          {next && (
            <Link
              to={`/trials/${next.trial.id}/paper/${next.paper.id}`}
              className="tap inline-flex h-8 items-center gap-1.5 border border-graphite px-3 text-[12px] font-print text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper dark:border-paper/25 dark:text-paper/80 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite"
            >
              {next.trial.id === trial.id ? `Next: ${next.paper.name}` : 'Next paper'}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="tap inline-flex h-10 items-center gap-1.5 bg-graphite px-4 text-[12.5px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
        </div>
      </div>
    </section>
  )
}
