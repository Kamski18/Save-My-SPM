// Content-language stamp. This is deliberately not an interface language
// switch: the site is English, and only subjects whose notes/questions/
// flashcards are in Bahasa Melayu get this marker.
export default function ContentLanguageBadge({
  tone = 'light',
  showLabel = true,
  className = '',
}) {
  const dark = tone === 'dark'

  return (
    <span
      data-testid="content-language-badge"
      title="Notes, practice questions and flashcards are in Bahasa Melayu"
      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] ${
        dark
          ? 'border-rule text-graphite-muted dark:border-white/20 dark:text-white/65'
          : 'border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/60'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`grid h-4 min-w-4 place-items-center px-1 text-[9px] font-bold tracking-[0.08em] ${
          dark ? 'bg-school text-white dark:bg-school-light dark:text-navy' : 'bg-school text-white'
        }`}
      >
        BM
      </span>
      {showLabel ? <span>content</span> : null}
      <span className="sr-only">
        Notes, practice questions and flashcards are in Bahasa Melayu
      </span>
    </span>
  )
}
