import { Link } from 'react-router-dom'
import { BookMarked, Bookmark } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { positionIn, useAnnotations } from '../lib/annotations'
import { CATALOG } from 'virtual:content-catalog'
import { SUBJECTS, formLabel } from '../content/subjects'
import ChapterCard from '../components/ChapterCard'
import SectionLabel from '../components/ui/section-label'
import { PageDoodles } from '../components/ui/doodles'

const COPY = {
  overline: 'Saved chapters',
  title: 'Your saved chapters.',
  lead: 'Saved in this browser, and to your account once you sign in.',
  count: 'saved chapters',
  countOne: 'saved chapter',
  emptyTitle: 'No saved chapters yet.',
  emptyLead:
    'Open any chapter and tap the heart to keep it here. Holding a line of notes and choosing Bookmark keeps the chapter here too, with the spot you stopped at.',
  browse: 'Browse subjects',
  resume: 'Continue reading',
}

export default function Bookmarks() {
  const { list } = useBookmarks()
  const { positions } = useAnnotations()

  const items = list
    .map((id) => {
      const [subjectSlug, chapterSlug] = id.split('/')
      const data = CATALOG[subjectSlug]
      const chapter = data?.chapters.find((item) => item.slug === chapterSlug)
      const meta = SUBJECTS.find((subject) => subject.slug === subjectSlug)
      return chapter
        ? { subjectSlug, chapter, meta, position: positionIn(positions, subjectSlug, chapterSlug) }
        : null
    })
    .filter(Boolean)

  return (
    <div className="page-in">
      <header className="border-b border-rule bg-paper dark:border-rule-dark dark:bg-paper-dark">
        <div className="page-container page-pad-hero relative">
          <PageDoodles />
          <SectionLabel>{COPY.overline}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {COPY.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">
            {COPY.lead}
          </p>
          <div className="mt-5 flex items-center gap-2 text-[12px] font-print text-graphite-muted dark:text-paper/45">
            <BookMarked className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
            {items.length} {items.length === 1 ? COPY.countOne : COPY.count}
          </div>
        </div>
      </header>

      <div className="page-container page-pad">
        {items.length === 0 ? (
          <div className="border-t border-rule pt-8 dark:border-rule-dark">
            <span className="grid h-10 w-10 place-items-center border border-rule text-school dark:border-rule-dark dark:text-school-light">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              {COPY.emptyTitle}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-graphite-soft dark:text-paper/55">
              {COPY.emptyLead}
            </p>
            <Link
              to="/home"
              className="tap mt-5 inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              {COPY.browse}
            </Link>
          </div>
        ) : (
          <div className="grid gap-x-10 border-b border-rule dark:border-rule-dark lg:grid-cols-2">
            {items.map((item) => (
              <ChapterCard
                key={item.subjectSlug + item.chapter.slug}
                subjectSlug={item.subjectSlug}
                chapter={item.chapter}
                eyebrow={`${item.meta?.code || ''} · ${formLabel(item.meta?.form, 'en')}`}
                resume={item.position ? `${COPY.resume} \u00b7 ${item.position.title}` : ''}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
