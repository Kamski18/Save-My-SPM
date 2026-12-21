import { Heart } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { useT } from '../lib/i18n'

export default function BookmarkButton({ subjectSlug, chapterSlug, size = 'md', testId = `bookmark-btn-${chapterSlug}` }) {
  const { isBookmarked, toggle } = useBookmarks()
  const { t } = useT()
  const active = isBookmarked(subjectSlug, chapterSlug)
  const label = t(active ? 'removeBookmark' : 'bookmark')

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
      className={`tap btn btn-quiet ${size === 'sm' ? 'btn-sm w-10 sm:w-9' : 'w-11'} !px-0 ${
        active ? '!border-graphite !bg-highlight-pink !text-graphite' : ''
      }`}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-doodle-red text-doodle-red' : ''}`} aria-hidden="true" />
    </button>
  )
}
