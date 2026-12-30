import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import BookCover from '../ui/subject-art'
import ProgressBar, { percentOf } from '../ui/progress-bar'
import { trialTitle } from './paper-header'
import { usePaperName } from './paper-tile'
import { subjectId, subjectName } from '../../lib/subject-name'
import { paperPath } from '../../lib/trials'
import { useT } from '../../lib/i18n'

// Every subject on one shelf, three to a row on a phone. The number under a
// book is how many papers it holds, until the first one is done.
export function PaperShelf({ subjects }) {
  const { t, lang } = useT()
  return (
    <ul className="grid grid-cols-3 gap-x-3.5 gap-y-5 sm:grid-cols-4 sm:gap-x-5 lg:grid-cols-6 lg:gap-x-6 lg:gap-y-7">
      {subjects.map(({ name, raw, to, done, total }) => {
        const title = subjectName(raw, lang)
        const line = done > 0 ? t('papersOf', { done, total }) : t(total === 1 ? 'pp_paperCountOne' : 'pp_paperCount', { n: total })
        return (
          <li key={name}>
            <Link to={to} data-testid={`trials-subject-${name}`} className="tap-card group block rounded-xl">
              <BookCover
                name={subjectId(raw)}
                title={title}
                className="transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transition-none"
              />
              {done > 0 && <ProgressBar className="mt-2.5" size="sm" percent={percentOf(done, total)} />}
              <span className="mt-2 block small-print">{line}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// One paper to go straight into: the one left half-done, or the next to try.
function UpNextCard({ kind, trial, paper, done = 0, total = 0 }) {
  const { t, lang } = useT()
  const name = usePaperName()(paper)
  return (
    <Link
      to={paperPath(trial.id, paper.id)}
      data-testid={`up-next-${kind}`}
      className={`tap-card sheet sheet-link flex h-full items-center gap-3.5 p-3.5 ${kind === 'continue' ? '!bg-highlight-yellow/50 dark:!bg-highlight-yellow/10' : ''}`}
    >
      <BookCover mini name={subjectId(trial.subject)} className="w-11 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block small-print !text-graphite-soft dark:!text-paper/70">
          {t(kind === 'continue' ? 'loop_open' : 'pp_tryNext')}
          {kind === 'continue' && ` ${done}/${total}`}
        </span>
        <span className="block font-print text-[18px] leading-6 text-graphite dark:text-paper">
          {subjectName(trial.subject, lang)}, {trialTitle(trial)}, <span className="whitespace-nowrap">{name}</span>
        </span>
        {kind === 'continue' && <ProgressBar className="mt-1.5" size="sm" percent={percentOf(done, total)} label={t('trials_progress')} />}
      </span>
      <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </Link>
  )
}

export function UpNext({ unfinished, suggested }) {
  const { t } = useT()
  const cards = [
    ...unfinished.slice(0, suggested ? 2 : 3).map((item) => ({ ...item, kind: 'continue' })),
    ...(suggested ? [{ ...suggested, kind: 'next' }] : []),
  ]
  if (!cards.length) return null
  return (
    <section aria-label={t('pp_upNext')} className="mb-7">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => (
          // One to finish and one to start is enough on a phone.
          <li key={`${card.trial.id}/${card.paper.id}`} className={index > 0 && card.kind === 'continue' ? 'max-sm:hidden' : ''}>
            <UpNextCard {...card} />
          </li>
        ))}
      </ul>
    </section>
  )
}
