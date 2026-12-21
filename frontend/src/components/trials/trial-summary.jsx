import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import ProgressRing from '../ui/progress-ring'
import { paperPath } from '../../lib/trials'
import { useT } from '../../lib/i18n'

const verdict = (percentage) => (percentage >= 80 ? 'strong' : percentage >= 60 ? 'pass' : percentage >= 40 ? 'half' : 'start')

export default function TrialSummary({
  score,
  total,
  sections = [],
  breakdown = [],
  best = null,
  next = null,
  onRestart,
}) {
  const { t } = useT()
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0

  return (
    <section
      id="trial-summary"
      tabIndex={-1}
      aria-labelledby="trial-summary-title"
      className="sheet scroll-mt-36 p-5 outline-none focus-visible:outline-none sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
        <ProgressRing size={128} stroke={13} percent={percentage} label={t('summary_paperResult')}>
          <span className="text-[2.4rem] text-graphite dark:text-paper">{percentage}%</span>
        </ProgressRing>
        <div className="min-w-0 flex-1 basis-56">
          <h2 id="trial-summary-title" className="title-section">
            {t(`summary_${verdict(percentage)}Title`)}
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
            {[
              { id: 'total', label: t('community_marks'), marks: score, max: total },
              ...sections,
            ].map((section) => (
              <div key={section.id}>
                <dt className="small-print">{section.label}</dt>
                <dd className="title-card tabular-nums">
                  {section.marks}/{section.max}
                </dd>
              </div>
            ))}
            {best != null && (
              <div>
                <dt className="small-print">{t('summary_best')}</dt>
                <dd className="title-card tabular-nums">{best}%</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {breakdown.length > 0 && (
        <ul aria-label={t('summary_byQuestion')} className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {breakdown.map((item) => (
            <li
              key={item.key}
              title={item.selected === false ? t('summary_notCounted') : undefined}
              className={`grid justify-items-center gap-1 ${item.selected === false ? 'opacity-40' : ''}`}
            >
              <ProgressRing size={44} percent={item.max ? (item.marks / item.max) * 100 : 0}>
                <span className="text-lg text-graphite dark:text-paper">{item.label}</span>
              </ProgressRing>
              <span className="small-print tabular-nums">
                {item.marks}/{item.max}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={onRestart} className="tap btn btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('tryAgain')}
        </button>
        {next && (
          <Link to={paperPath(next.trial.id, next.paper.id)} className="tap btn btn-quiet">
            {t('summary_nextPaper')}
          </Link>
        )}
      </div>
    </section>
  )
}
