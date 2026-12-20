import { useT } from '../../lib/i18n'

// Content-language stamp: marks subjects whose notes/questions/flashcards are
// written in Bahasa Melayu. Separate from the interface language switch.
export default function ContentLanguageBadge({
  tone = 'light',
  showLabel = true,
  className = '',
}) {
  const dark = tone === 'dark'
  const { t } = useT()

  return (
    <span
      data-testid="content-language-badge"
      title={t('contentInMalay')}
      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[12.5px] font-print ${
        dark
          ? 'border-rule text-graphite-muted dark:border-white/20 dark:text-white/65'
          : 'border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/60'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`grid h-4 min-w-4 place-items-center px-1 text-[12.5px] font-bold tracking-[0.08em] ${
          dark ? 'bg-school text-white dark:bg-school-light dark:text-navy' : 'bg-school text-white'
        }`}
      >
        BM
      </span>
      {showLabel ? <span>{t('contentWord')}</span> : null}
      <span className="sr-only">
        {t('contentInMalay')}
      </span>
    </span>
  )
}
