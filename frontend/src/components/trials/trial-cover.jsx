import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import SectionLabel from '../ui/section-label'
import ContentLanguageBadge from '../ui/content-language-badge'

// The dark exam-cover plate shared by the trial index, the trial overview and
// both paper runners. The seal is typographic rather than an illustration: a
// double-ruled stamp with the year, the paper code and the district.
function Seal({ trial, paper }) {
  return (
    <div className="hidden sm:block" aria-hidden="true">
      <div className="relative grid h-32 w-32 -rotate-3 place-items-center border border-white/25 text-center">
        <span className="absolute inset-1.5 border border-dashed border-white/15" />
        <span className="mt-1 font-serif text-[2rem] leading-none tracking-[-0.04em] text-white">
          {trial.year}
        </span>
        <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em] text-school-light">
          Trial
        </span>
        <span className="mb-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-white/45">
          {paper ? paper.code : trial.code} · {trial.district}
        </span>
      </div>
    </div>
  )
}

export default function TrialCover({
  trial,
  paper = null,
  backTo = '/trials',
  backLabel = 'All trial papers',
  eyebrow,
  title,
  lead,
  meta = [],
  children,
}) {
  return (
    <header className="relative overflow-hidden border-b border-navy-line bg-navy text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #F6F0E4 1px, transparent 1px), linear-gradient(to bottom, #F6F0E4 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-[18%] hidden w-px bg-white/[0.06] lg:block"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-11">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="mt-7 grid gap-8 sm:grid-cols-[minmax(0,1fr)_8rem] sm:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <SectionLabel light>{eyebrow}</SectionLabel>
              {trial.language === 'bm' && <ContentLanguageBadge tone="dark" showLabel={false} />}
            </div>

            <h1 className="mt-3 max-w-3xl text-balance font-serif text-[2.6rem] leading-[0.95] tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.6rem]">
              {title}
            </h1>

            {lead && (
              <p className="mt-4 max-w-2xl text-[14px] leading-7 text-white/55 sm:text-[15px]">
                {lead}
              </p>
            )}

            {meta.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-y-4 border-t border-white/10 pt-4 sm:grid-cols-4">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[8px] font-semibold uppercase tracking-[0.2em] text-white/35">
                      {item.label}
                    </dt>
                    <dd className="mt-1 font-serif text-[15px] leading-tight text-white/85">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {children && <div className="mt-6">{children}</div>}
          </div>

          <Seal trial={trial} paper={paper} />
        </div>
      </div>
    </header>
  )
}
