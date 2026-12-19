import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useT } from '../../lib/i18n'

// The exam-cover plate shared by the trial index, the trial overview and both
// paper runners. The printed booklet in light mode, an ink field in dark; only
// the typographic stamp is layered on it.
function Stamp({ label, year, lines = [] }) {
  return (
    <div
      aria-hidden="true"
      className="hidden -rotate-2 justify-self-start border-2 border-graphite/30 px-4 py-4 dark:border-paper/30 sm:block"
    >
      <div className="text-[14.5px] font-print leading-none text-graphite/55 dark:text-paper/55">
        {label}
      </div>
      <div className="mt-1.5 font-serif text-[2.6rem] leading-none text-graphite dark:text-paper">
        {year}
      </div>
      {lines.filter(Boolean).map((line) => (
        <div
          key={line}
          className="mt-1 text-[14.5px] font-print leading-snug text-graphite/60 dark:text-paper/60"
        >
          {line}
        </div>
      ))}
    </div>
  )
}

export default function TrialCover({
  trial,
  paper = null,
  backTo = '/trials',
  backLabel: backLabelProp,
  eyebrow,
  title,
  lead,
  meta = [],
  stamp,
  children,
}) {
  const { t } = useT()
  const backLabel = backLabelProp ?? t('allTrialPapers')
  const place = trial.district || trial.place || trial.state || ''
  const stampData = stamp || {
    label: t('schoolTrial'),
    year: trial.year,
    lines: [place, paper ? paper.code : trial.code],
  }

  return (
    <header className="relative overflow-hidden border-b border-rule bg-surface-light text-graphite dark:border-navy-line dark:bg-navy dark:text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-graphite opacity-[0.07] dark:text-paper dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="page-container-trial page-pad-hero relative">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-[15.5px] font-print text-graphite/55 transition-colors hover:text-graphite dark:text-paper/60 dark:hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="mt-8 grid gap-10 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15.5px] font-print text-graphite/65 dark:text-paper/60">
              <span>{eyebrow}</span>
              {trial.language === 'bm' && (
                <span className="text-graphite/45 dark:text-paper/50">· {t('malay')}</span>
              )}
            </div>

            <h1 className="mt-2 max-w-3xl text-balance font-serif text-[2.8rem] leading-[0.95] tracking-[-0.02em] text-graphite dark:text-paper sm:text-5xl lg:text-[4rem]">
              {title}
            </h1>

            {lead && (
              <p className="mt-4 max-w-2xl text-[17.5px] leading-7 text-graphite/70 dark:text-paper/70">
                {lead}
              </p>
            )}

            {meta.length > 0 && (
              <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-graphite/15 pt-5 dark:border-paper/15 sm:grid-cols-4">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[14.5px] font-print text-graphite/60 dark:text-paper/60">
                      {item.label}
                    </dt>
                    <dd className="mt-1 font-serif text-[1.5rem] leading-tight text-graphite dark:text-paper">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {children && <div className="mt-6">{children}</div>}
          </div>

          <Stamp {...stampData} />
        </div>
      </div>
    </header>
  )
}
