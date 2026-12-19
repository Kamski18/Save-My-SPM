import { Heart } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { useT } from '../lib/i18n'

export default function BookmarkButton({
  subjectSlug,
  chapterSlug,
  size = 'md',
  tone = 'light',
  testId = `bookmark-btn-${chapterSlug}`,
}) {
  const { isBookmarked, toggle } = useBookmarks()
  const { t } = useT()
  const active = isBookmarked(subjectSlug, chapterSlug)
  const sizeClass = size === 'sm' ? 'h-8 w-8 rounded-sm' : 'h-10 w-10 rounded-sm'
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  const label = t(active ? 'removeBookmark' : 'bookmark')
  const dark = tone === 'dark'

  const idle = dark
    ? 'border-rule bg-surface-light text-graphite-muted hover:border-school/40 hover:bg-school-50 hover:text-school dark:border-white/15 dark:bg-transparent dark:text-white/55 dark:hover:border-white/35 dark:hover:bg-white/[0.06] dark:hover:text-white'
    : 'border-rule bg-surface-light text-graphite-muted hover:border-school/40 hover:bg-school-50 hover:text-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper/50 dark:hover:border-school-light/40 dark:hover:bg-school-light/10 dark:hover:text-school-light'

  const selected = dark
    ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-navy'
    : 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'

  return (
    <button
      type="button"
      {...(testId ? { 'data-testid': testId } : {})}
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggle(subjectSlug, chapterSlug)
      }}
      className={`tap ${sizeClass} grid shrink-0 place-items-center border transition-colors ${
        active ? selected : idle
      }`}
    >
      <Heart className={`${iconSize} ${active ? 'fill-current' : ''}`} aria-hidden="true" />
    </button>
  )
}
