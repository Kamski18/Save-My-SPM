import { Heart } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'

export default function BookmarkButton({ subjectSlug, chapterSlug, size = 'md' }) {
  const { isBookmarked, toggle } = useBookmarks()
  const active = isBookmarked(subjectSlug, chapterSlug)
  const sizeClass = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10'
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'
  return (
    <button
      data-testid={`bookmark-btn-${chapterSlug}`}
      aria-pressed={active}
      aria-label={active ? 'Remove bookmark' : 'Add bookmark'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(subjectSlug, chapterSlug)
      }}
      className={`${sizeClass} grid place-items-center rounded-full transition-all ${
        active
          ? 'bg-red-50 text-red-500 dark:bg-red-500/10'
          : 'bg-ink-100 dark:bg-ink-800 text-ink-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
      }`}
    >
      <Heart className={`${iconSize} ${active ? 'fill-red-500' : ''}`} />
    </button>
  )
}
