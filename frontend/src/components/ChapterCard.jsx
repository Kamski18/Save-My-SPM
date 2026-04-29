import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import BookmarkButton from './BookmarkButton'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function ChapterCard({ subjectSlug, chapter, index }) {
  const { lang } = useLanguage()
  return (
    <Link
      to={`/subject/${subjectSlug}/${chapter.slug}`}
      data-testid={`chapter-card-${chapter.slug}`}
      style={{ animationDelay: `${index * 60}ms` }}
      className="group animate-fade-up relative flex items-stretch gap-5 rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-5 md:p-6 hover:-translate-y-0.5 hover:shadow-lift hover:border-accent/60 transition-all duration-300"
    >
      <div className="shrink-0">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/40 grid place-items-center">
          <div className="text-center leading-none">
            <div className="text-[9px] uppercase tracking-[0.2em] text-primary-700 dark:text-primary-200 font-bold mb-0.5">
              Bab
            </div>
            <div className="font-serif text-3xl md:text-4xl font-bold text-primary-700 dark:text-primary-100">
              {String(chapter.id).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-lg md:text-xl font-semibold tracking-tight text-ink-900 dark:text-ink-50 leading-snug group-hover:text-accent transition-colors">
            {chapter.title}
          </h3>
          <BookmarkButton subjectSlug={subjectSlug} chapterSlug={chapter.slug} size="sm" />
        </div>
        <p className="mt-1.5 text-sm text-ink-600 dark:text-ink-400 line-clamp-2 leading-relaxed">
          {chapter.blurb}
        </p>
        <div className="mt-3 flex items-center gap-4 text-xs text-ink-500">
          <span>
            {chapter.topics?.length || 0} {t(lang, 'topics')}
          </span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">
            {chapter.questions?.length || 0} {lang === 'bm' ? 'soalan' : 'questions'}
          </span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">
            {chapter.flashcards?.length || 0} {lang === 'bm' ? 'kad' : 'flashcards'}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-primary-700 dark:text-primary-200 font-semibold group-hover:text-accent">
            <span className="hidden sm:inline">{lang === 'bm' ? 'Buka' : 'Open'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  )
}
