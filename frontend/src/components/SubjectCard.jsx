import { Link } from 'react-router-dom'
import {
  Landmark,
  BookOpenText,
  Languages,
  Sigma,
  FunctionSquare,
  Atom,
  FlaskConical,
  Dna,
  Moon,
  LineChart,
  HeartHandshake,
  BookOpen,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react'
import { formLabel } from '../content/subjects'
import { t } from '../lib/i18n'
import ContentLanguageBadge from './ui/content-language-badge'
import SpotlightCard from './ui/spotlight-card'

// Explicit imports keep the icon package tree-shakeable. A namespace import
// (`import * as Icons`) shipped every Lucide icon in the Home route.
const ICONS = {
  Landmark,
  BookOpenText,
  Languages,
  Sigma,
  FunctionSquare,
  Atom,
  FlaskConical,
  Dna,
  Moon,
  LineChart,
  HeartHandshake,
}

export default function SubjectCard({
  subject,
  chapterCount = 0,
  index = 0,
  language = 'en',
  // A subject taught in both forms is one card. Clicking it reveals the form
  // picker instead of navigating; single-form subjects stay plain links.
  onSelect = null,
  expanded = false,
  formCount = 0,
}) {
  const Icon = ICONS[subject.icon] || BookOpen
  const isActive = subject.active && chapterCount > 0
  const name = subject.name.en || subject.name.bm
  const choosesForm = typeof onSelect === 'function'
  const metaForm =
    formCount > 1 ? `${formCount} forms` : formLabel(subject.form, 'en')

  const content = (
    <div
      data-testid={`subject-card-${subject.slug}`}
      aria-disabled={!isActive}
      className={`group relative grid h-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-start gap-4 border-t border-rule py-5 pr-2 transition-colors dark:border-rule-dark sm:grid-cols-[3.25rem_minmax(0,1fr)_auto] sm:gap-5 sm:py-6 ${
        isActive ? '' : 'cursor-not-allowed opacity-50'
      }`}
    >
      <span
        className={`font-serif text-[1.65rem] leading-none tabular-nums sm:text-[2rem] ${
          isActive ? 'text-school dark:text-school-light' : 'text-graphite-muted'
        }`}
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
          <Icon className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
          <span>{subject.code}</span>
          <span aria-hidden="true">·</span>
          <span>{metaForm}</span>
          {subject.dlp ? (
            <>
              <span aria-hidden="true">·</span>
              <span>DLP</span>
            </>
          ) : null}
          {isActive && language === 'bm' ? (
            <ContentLanguageBadge showLabel={false} />
          ) : null}
        </div>

        <h3 className="mt-2 font-serif text-[1.55rem] leading-[1.1] tracking-[-0.02em] text-graphite transition-colors group-hover:text-school dark:text-paper dark:group-hover:text-school-light sm:text-[1.75rem]">
          {name}
        </h3>

        <p className="mt-2 line-clamp-2 max-w-xl text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
          {isActive && subject.blurb
            ? subject.blurb.en || subject.blurb.bm
            : "Notes for this subject aren't available yet."}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
          <span>
            {isActive
              ? `${chapterCount} ${t('en', chapterCount === 1 ? 'chapter' : 'chapters')}`
              : t('en', 'comingSoon')}
          </span>
          {isActive ? (
            <span className="inline-flex items-center gap-1 text-school dark:text-school-light">
              {choosesForm ? 'Choose form' : t('en', 'open')}
              {choosesForm ? null : (
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              )}
            </span>
          ) : null}
        </div>
      </div>

      {choosesForm ? (
        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-school transition-transform duration-200 dark:text-school-light ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      ) : (
        <ArrowUpRight
          className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
            isActive
              ? 'text-school group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-school-light'
              : 'text-graphite-muted/40'
          }`}
          aria-hidden="true"
        />
      )}
    </div>
  )

  if (!isActive) return content

  if (choosesForm) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={expanded}
        aria-controls={
          expanded ? `subject-forms-${subject.code.toLowerCase()}` : undefined
        }
        className="tap-card block h-full w-full text-left"
      >
        <SpotlightCard
          className="subject-spotlight h-full !rounded-none !p-0 !shadow-none"
          style={{
            '--spotlight-card-surface': 'transparent',
            '--spotlight-card-border': 'transparent',
            '--spotlight-card-shadow': 'none',
          }}
          spotlightColor="var(--subject-spotlight)"
          intensity={0.38}
          spotlightSize={180}
          softness={0.85}
          borderGlow={0}
          proximity={80}
          smoothing={0.34}
          theme="light"
          flare={false}
        >
          {content}
        </SpotlightCard>
      </button>
    )
  }

  return (
    <Link to={`/subject/${subject.slug}`} className="tap-card block h-full">
      <SpotlightCard
        className="subject-spotlight h-full !rounded-none !p-0 !shadow-none"
        style={{
          '--spotlight-card-surface': 'transparent',
          '--spotlight-card-border': 'transparent',
          '--spotlight-card-shadow': 'none',
        }}
        spotlightColor="var(--subject-spotlight)"
        intensity={0.38}
        spotlightSize={180}
        softness={0.85}
        borderGlow={0}
        proximity={80}
        smoothing={0.34}
        theme="light"
        flare={false}
      >
        {content}
      </SpotlightCard>
    </Link>
  )
}
