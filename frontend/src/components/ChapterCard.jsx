import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark } from 'lucide-react'
import BookmarkButton from './BookmarkButton'
import { preloadChapter } from '../lib/content'
import { preloadChapterPage } from '../lib/route-preload'
import { t } from '../lib/i18n'

export default function ChapterCard({ subjectSlug, chapter, eyebrow = '', resume = '' }) {
  const topicCount = chapter.topicCount ?? chapter.topics?.length ?? 0
  const questionCount =
    chapter.questionCount || chapter.topicQuizCount || chapter.questions?.length || 0
  const flashcardCount = chapter.flashcardCount ?? chapter.flashcards?.length ?? 0

  return (
    <Link
      to={`/subject/${subjectSlug}/${chapter.slug}`}
      data-testid={`chapter-card-${chapter.slug}`}
      onPointerDown={() => {
        preloadChapterPage()
        preloadChapter(subjectSlug, chapter.slug)
      }}
      className="tap-card group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-3 border-t border-rule py-4 pr-1 transition-colors hover:bg-surface-light/70 dark:border-rule-dark dark:hover:bg-white/[0.025] sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-4 sm:py-5"
    >
      <span className="font-serif text-[1.3rem] leading-none tabular-nums text-school dark:text-school-light sm:text-[1.55rem]">
        {String(chapter.id).padStart(2, '0')}
      </span>

      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            {eyebrow}
          </div>
        )}

        <h3 className="font-serif text-[1.05rem] leading-snug tracking-[-0.01em] text-graphite transition-colors group-hover:text-school dark:text-paper dark:group-hover:text-school-light sm:text-[1.2rem]">
          {chapter.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-6 text-graphite-soft dark:text-paper/55">
          {chapter.blurb}
        </p>

        {resume && (
          <div className="mt-2 inline-flex max-w-full items-center gap-1.5 text-[11px] font-semibold text-school dark:text-school-light">
            <Bookmark className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{resume}</span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-rule pt-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:border-rule-dark dark:text-paper/40">
          <span>
            {topicCount} {t('en', 'topics')}
          </span>
          <span aria-hidden className="h-2.5 w-px bg-rule dark:bg-rule-dark" />
          <span>
            {questionCount} {t('en', 'practice').toLowerCase()}
          </span>
          <span aria-hidden className="hidden h-2.5 w-px bg-rule dark:bg-rule-dark sm:block" />
          <span className="hidden sm:inline">
            {flashcardCount} {t('en', 'flashcards').toLowerCase()}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-school transition-colors dark:text-school-light">
            {t('en', 'open')}
            <ArrowRight
              className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>

      <BookmarkButton subjectSlug={subjectSlug} chapterSlug={chapter.slug} size="sm" />
    </Link>
  )
}
