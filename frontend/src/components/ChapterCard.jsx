import { Link } from 'react-router-dom'
import { Bookmark, HelpCircle, Layers } from 'lucide-react'
import BookmarkButton from './BookmarkButton'
import PlanButton from './PlanButton'
import { preloadChapter } from '../lib/content'
import { preloadChapterPage } from '../lib/route-preload'
import { useT } from '../lib/i18n'
import { percentOf } from './ui/progress-bar'
import ProgressRing from './ui/progress-ring'
import BookCover from './ui/subject-art'

// One chapter: its number inside a ring of how much has been read, its title,
// and the two things to do with it besides opening it, plan it or save it.
// `cover` shows the subject's book too, for lists that mix subjects.
export default function ChapterCard({ subjectSlug, subject, chapter, cover = false, resume = '', progress = null }) {
  const { t, lang } = useT()
  const to = `/subject/${subjectSlug}/${chapter.slug}`
  const title = lang === 'ms' && chapter.titleBm ? chapter.titleBm : chapter.title
  const questionCount = chapter.questionCount || chapter.topicQuizCount || chapter.questions?.length || 0
  const flashcardCount = chapter.flashcardCount ?? chapter.flashcards?.length ?? 0

  return (
    <article className="sheet sheet-link relative flex h-full flex-col p-4">
      <div className="flex items-start gap-3.5">
        {cover && <BookCover mini name={subject} className="w-10" />}
        <ProgressRing
          size={54}
          percent={progress ? percentOf(progress.done, progress.total) : 0}
          label={progress ? t('progress_topics', progress) : undefined}
        >
          <span className="text-[1.6rem] text-graphite dark:text-paper">{chapter.id}</span>
        </ProgressRing>
        <div className="min-w-0 flex-1 pt-1">
          <h3 className="font-print text-[19px] leading-6 text-graphite dark:text-paper">
            <Link
              to={to}
              data-testid={`chapter-card-${chapter.slug}`}
              onPointerDown={() => {
                preloadChapterPage()
                preloadChapter(subjectSlug, chapter.slug)
              }}
              className="after:absolute after:inset-0 after:rounded-[16px] after:content-['']"
            >
              {title}
            </Link>
          </h3>
          {resume && (
            <p className="mt-1 flex min-w-0 items-center gap-1.5 small-print">
              <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{resume}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto flex items-center gap-3.5 pt-4">
        {questionCount > 0 && (
          <span className="inline-flex items-center gap-1.5 small-print" title={t('practiceCount', { n: questionCount })}>
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span aria-hidden="true">{questionCount}</span>
            <span className="sr-only">{t('practiceCount', { n: questionCount })}</span>
          </span>
        )}
        {flashcardCount > 0 && (
          <span className="inline-flex items-center gap-1.5 small-print" title={t('flashcardsCount', { n: flashcardCount })}>
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span aria-hidden="true">{flashcardCount}</span>
            <span className="sr-only">{t('flashcardsCount', { n: flashcardCount })}</span>
          </span>
        )}
        <span className="relative z-[1] ml-auto flex items-center gap-1.5">
          <BookmarkButton subjectSlug={subjectSlug} chapterSlug={chapter.slug} size="sm" />
          <PlanButton compact to={to} title={title} subject={subject} />
        </span>
      </div>
    </article>
  )
}
