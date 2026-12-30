import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import ChapterCard from '../components/ChapterCard'
import MathText from '../components/MathText'
import PageHeader, { CoverFan, PageMessage } from '../components/ui/page-header'
import { SUBJECTS } from '../content/subjects'
import { positionIn, useAnnotations } from '../lib/annotations'
import { useBookmarks } from '../lib/hooks'
import { dateLocale, useT } from '../lib/i18n'
import { chapterProgress, useNoteProgress } from '../lib/note-progress'
import { useSaved } from '../lib/saved'

// A question or an explanation the reader wanted back later.
function SavedCard({ item, onRemove }) {
  const { t, lang } = useT()
  const saved = new Date(item.at || Date.now()).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })

  return (
    <li className="sheet flex flex-col p-4">
      <div className="flex items-start gap-3">
        <p className="min-w-0 flex-1 small-print">
          <span className="block truncate">{item.label || item.author}</span>
          {item.label && item.author && <span className="block truncate">{item.author}</span>}
        </p>
        <span className="small-print">{saved}</span>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={t('saved_remove')}
          title={t('saved_remove')}
          className="tap relative -mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-graphite-muted before:absolute before:-inset-2 before:content-[''] hover:text-doodle-red dark:text-paper/50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 text-[16px] leading-7 text-graphite [overflow-wrap:anywhere] dark:text-paper/85">
        <MathText>{item.text}</MathText>
      </div>

      {item.kind === 'question' && item.answer && (
        <div className="mt-3 rounded-xl bg-highlight-green/40 px-3 py-2 text-[16px] leading-6 text-graphite [overflow-wrap:anywhere] dark:bg-highlight-green/10 dark:text-paper/85">
          <span className="sr-only">{t('saved_answer')}: </span>
          <MathText>{item.answer}</MathText>
        </div>
      )}

      {item.href && (
        <p className="mt-auto pt-3">
          <Link to={item.href} className="tap btn btn-sm btn-quiet">
            {t('saved_open')}
          </Link>
        </p>
      )}
    </li>
  )
}

export default function Bookmarks() {
  const { t, lang } = useT()
  const { list } = useBookmarks()
  const { positions } = useAnnotations()
  const { list: saved, remove: removeSaved } = useSaved()
  const noteProgress = useNoteProgress()

  const chapters = list
    .map((id) => {
      const [subjectSlug, chapterSlug] = id.split('/')
      const chapter = CATALOG[subjectSlug]?.chapters.find((item) => item.slug === chapterSlug)
      const meta = SUBJECTS.find((subject) => subject.slug === subjectSlug)
      return chapter && meta
        ? { subjectSlug, chapter, meta, position: positionIn(positions, subjectSlug, chapterSlug) }
        : null
    })
    .filter(Boolean)
  const groups = [
    { title: t('saved_questions'), items: saved.filter((item) => item.kind === 'question') },
    { title: t('saved_explanations'), items: saved.filter((item) => item.kind === 'explanation') },
  ].filter((group) => group.items.length > 0)

  if (!chapters.length && !groups.length) {
    return (
      <PageMessage
        art={<CoverFan names={['Biology', 'Physics', 'Chemistry']} />}
        title={t('saved_emptyTitle')}
        actions={
          <Link to="/home" className="tap btn btn-primary">
            {t('saved_browse')}
          </Link>
        }
      >
        {t('saved_emptyLead')}
      </PageMessage>
    )
  }

  return (
    <div className="page-in">
      <PageHeader title={t('navSaved')} />

      <div className="page-container space-y-10 pb-14 pt-6">
        {chapters.length > 0 && (
          <ul aria-label={t('chaptersHeading')} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {chapters.map(({ subjectSlug, chapter, meta, position }) => (
              <li key={`${subjectSlug}/${chapter.slug}`}>
                <ChapterCard
                  cover
                  subjectSlug={subjectSlug}
                  subject={meta.name.en}
                  chapter={chapter}
                  resume={(lang === 'ms' && position?.titleBm) || position?.title || ''}
                  progress={chapterProgress(noteProgress, subjectSlug, chapter)}
                />
              </li>
            ))}
          </ul>
        )}

        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="title-section">{group.title}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:gap-4">
              {group.items.map((item) => (
                <SavedCard key={item.id} item={item} onRemove={removeSaved} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
