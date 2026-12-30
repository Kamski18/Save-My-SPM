import ProgressRing from '../ui/progress-ring'
import { useT } from '../../lib/i18n'

const verdict = (percentage) =>
  percentage == null ? 'mcq_unkeyedAll' : percentage === 100 ? 'resultFullTitle' : percentage >= 80 ? 'resultStrongTitle' : percentage >= 50 ? 'resultHalfTitle' : percentage > 0 ? 'resultStartTitle' : 'resultNoneTitle'

// The top of a marked paper: the score, a few facts and what to do about it.
// Both kinds of paper open their results with this. A paper with no answer key
// has no percentage, which is not the same as zero.
export default function ScoreCard({ id, percentage, facts, actions, children }) {
  const { t } = useT()
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="sheet scroll-mt-4 card-inset-lg outline-none focus-visible:outline-none"
    >
      <div className="flex items-center gap-x-5 gap-y-5 sm:gap-x-7">
        <ProgressRing size={112} stroke={12} percent={percentage ?? 0} label={t('summary_paperResult')}>
          <span className="text-[2.2rem] text-graphite dark:text-paper">{percentage == null ? '–' : `${percentage}%`}</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="title-section">
            {t(verdict(percentage))}
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {facts.filter(Boolean).map((fact) => (
              <div key={fact.label}>
                <dt className="small-print">{fact.label}</dt>
                <dd className="title-card tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-start gap-2.5">{actions}</div>
      {children}
    </section>
  )
}
