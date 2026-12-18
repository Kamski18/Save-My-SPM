import { Link } from 'react-router-dom'
import { BookMarked, Bookmark, HelpCircle, MessageSquare, X } from 'lucide-react'
import { useBookmarks } from '../lib/hooks'
import { useSaved } from '../lib/saved'
import MathText from '../components/MathText'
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
  questions: 'Saved questions',
  explanations: 'Saved explanations',
  localNote: 'Kept in this browser.',
  answer: 'Answer',
  open: 'Open',
  remove: 'Remove',
  emptyQuestions: 'Save a question with the bookmark button under it in a trial paper or a community paper.',
}

// A saved question or explanation. Both are one line of study the reader wanted
// back later, so they share a card; `kind` only changes the label line.
function SavedCard({ item, onRemove }) {
  const saved = new Date(item.at || Date.now()).toLocaleDateString()
  const explanation = item.kind === 'explanation'

  return (
    <article className="border border-rule bg-surface-light p-3.5 dark:border-rule-dark dark:bg-surface-dark">
      <div className="flex items-center gap-2 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
        {explanation ? (
          <MessageSquare className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        )}
        <span className="min-w-0 truncate">
          {item.label || (explanation ? 'Explanation' : 'Question')}
        </span>
        <span className="ml-auto shrink-0">{saved}</span>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={COPY.remove}
          title={COPY.remove}
          className="tap -mr-1 ml-1 rounded-sm p-1 text-graphite-muted transition-colors hover:text-red-600 dark:text-paper/40 dark:hover:text-red-400"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      {explanation && item.author && (
        <p className="mt-2 text-[13.5px] font-semibold text-graphite dark:text-paper">{item.author}</p>
      )}

      <div className="mt-1.5 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/70">
        <MathText>{item.text}</MathText>
      </div>

      {!explanation && item.answer && (
        <p className="mt-2 border-t border-rule pt-2 text-[14.5px] leading-5 text-graphite-soft dark:border-rule-dark dark:text-paper/60">
          <span className="font-print text-graphite-muted dark:text-paper/40">{COPY.answer}: </span>
          <MathText>{item.answer}</MathText>
        </p>
      )}

      {item.href && (
        <Link
          to={item.href}
          className="mt-2 inline-flex text-[13.5px] font-semibold text-school underline-offset-4 hover:underline dark:text-school-light"
        >
          {COPY.open}
        </Link>
      )}
    </article>
  )
}

export default function Bookmarks() {
  const { list } = useBookmarks()
  const { positions } = useAnnotations()
  const { list: saved, remove: removeSaved } = useSaved()
  const savedQuestions = saved.filter((item) => item.kind === 'question')
  const savedExplanations = saved.filter((item) => item.kind === 'explanation')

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
          <p className="mt-3 max-w-2xl text-base leading-7 text-graphite-soft dark:text-paper/60">
            {COPY.lead}
          </p>
          <div className="mt-5 flex items-center gap-2 text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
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
            <p className="mt-2 max-w-md text-base leading-7 text-graphite-soft dark:text-paper/55">
              {COPY.emptyLead}
            </p>
            <Link
              to="/home"
              className="tap mt-5 inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[14.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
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

        {savedQuestions.length > 0 && (
          <section className="mt-12">
            <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2 dark:border-rule-dark">
              <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">{COPY.questions}</h2>
              <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
                {savedQuestions.length} · {COPY.localNote}
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {savedQuestions.map((item) => (
                <SavedCard key={item.id} item={item} onRemove={removeSaved} />
              ))}
            </div>
          </section>
        )}

        {savedExplanations.length > 0 && (
          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2 dark:border-rule-dark">
              <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
                {COPY.explanations}
              </h2>
              <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
                {savedExplanations.length} · {COPY.localNote}
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {savedExplanations.map((item) => (
                <SavedCard key={item.id} item={item} onRemove={removeSaved} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
