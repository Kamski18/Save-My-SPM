import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { CONTENT } from '../lib/content'
import { SUBJECTS } from '../content/subjects'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import ChapterCard from '../components/ChapterCard'

export default function Bookmarks() {
  const { list } = useBookmarks()
  const { lang } = useLanguage()

  const items = list
    .map((id) => {
      const [subjectSlug, chapterSlug] = id.split('/')
      const data = CONTENT[subjectSlug]
      const ch = data?.chapters.find((c) => c.slug === chapterSlug)
      const meta = SUBJECTS.find((s) => s.slug === subjectSlug)
      return ch ? { subjectSlug, chapter: ch, meta } : null
    })
    .filter(Boolean)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
      <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold flex items-center gap-2">
        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
        {t(lang, 'bookmarksTitle')}
      </div>
      <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight">
        {lang === 'bm' ? 'Bab disimpan' : 'Saved chapters'}
      </h1>
      <p className="mt-2 text-ink-600 dark:text-ink-400">
        {lang === 'bm'
          ? 'Bab yang anda tandakan disimpan dalam pelayar anda (tiada login).'
          : 'Bookmarks are saved in your browser (no account needed).'}
      </p>

      <div className="mt-8">
        {items.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-ink-200 dark:border-ink-800 p-10 text-center text-ink-500">
            {t(lang, 'noBookmarks')}
            <div className="mt-4">
              <Link
                to="/"
                className="inline-flex items-center px-4 h-10 rounded-full bg-primary-700 text-white text-sm font-semibold"
              >
                {lang === 'bm' ? 'Layari subjek' : 'Browse subjects'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
            {items.map((it, i) => (
              <ChapterCard
                key={it.subjectSlug + it.chapter.slug}
                subjectSlug={it.subjectSlug}
                chapter={it.chapter}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
