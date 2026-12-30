import { Link, useLocation } from 'react-router-dom'
import { Check } from 'lucide-react'
import { detailOf, paperNumber, paperStatus, regionOf } from '../../lib/trial-browse'
import { paperPath } from '../../lib/trials'
import { useT } from '../../lib/i18n'

// The papers are named "Paper 1" in the data.
export function usePaperName() {
  const { t } = useT()
  return (paper) => paper.name.replace(/^Paper\b/, t('paperWord'))
}

const LOOK = {
  new: 'border-graphite/30 bg-paper text-graphite hover:border-graphite hover:bg-highlight-yellow/30 dark:border-paper/25 dark:bg-transparent dark:text-paper/85 dark:hover:border-paper/60 dark:hover:bg-white/5',
  going: 'border-graphite bg-highlight-yellow text-graphite dark:border-highlight-yellow/60 dark:bg-highlight-yellow/20 dark:text-paper',
  done: 'border-doodle-green bg-highlight-green/60 text-graphite dark:bg-highlight-green/15 dark:text-paper',
}

// One paper as a stamp on its set: its number, and how it stands. Colour is
// never the only sign: a paper under way shows a count, a done one its score.
function PaperStamp({ trial, paper, record, wide }) {
  const { t } = useT()
  const { pathname, search } = useLocation()
  const { state, done, total, best } = paperStatus(record, paper)
  const name = usePaperName()(paper)
  const words =
    state === 'going'
      ? `${t('trials_inProgress')}, ${done}/${total}`
      : state === 'done'
        ? best != null
          ? t('trials_best', { n: best })
          : t('loop_finished')
        : t('trials_start')

  return (
    <Link
      to={paperPath(trial.id, paper.id)}
      state={{ from: pathname + search }}
      data-testid={`paper-card-${trial.id}-${paper.id}`}
      data-state={state}
      className={`tap grid h-[3.25rem] w-[3.75rem] shrink-0 place-items-center content-center rounded-xl border-2 font-print leading-none ${LOOK[state]} ${
        wide ? "after:absolute after:inset-0 after:content-['']" : 'relative'
      }`}
    >
      <span className="text-[18px]">
        {t('pp_paperShort')}
        {paperNumber(paper)}
      </span>
      <span className="sr-only">{`, ${[regionOf(trial), detailOf(trial), trial.year].filter(Boolean).join(' ')}, ${name}, ${words}`}</span>
      {state === 'going' && (
        <span aria-hidden="true" className="mt-1 text-[15px] tabular-nums">
          {done}/{total}
        </span>
      )}
      {state === 'done' && <span aria-hidden="true" className="mt-1 text-[15px] tabular-nums">{best != null ? `${best}%` : <Check className="h-4 w-4" strokeWidth={3} />}</span>}
    </Link>
  )
}

// One state's set as a line in the mark book. With a single paper the whole line
// opens it; with two, each stamp does. `slots` keeps Paper 1 and Paper 2 under
// each other when a set has only one of them.
export function SetRow({ trial, papers, records, slots, showYear = false }) {
  const detail = detailOf(trial)
  const single = papers.length === 1
  const { pathname, search } = useLocation()
  const place = 'block font-hand text-[1.55rem] font-bold leading-[1.05] text-graphite dark:text-paper'
  return (
    <li
      id={`set-${trial.id}`}
      data-testid={`trial-card-${trial.id}`}
      className={`relative flex min-h-[4.25rem] items-center gap-3 border-t-2 border-graphite/10 py-2 dark:border-paper/10 ${single ? 'hover:bg-highlight-yellow/20 dark:hover:bg-white/5' : ''}`}
    >
      <span className="min-w-0 flex-1">
        {single ? (
          <span className={place}>{regionOf(trial)}</span>
        ) : (
          <Link to={`/trials/${trial.id}`} state={{ from: pathname + search }} className={`${place} py-1.5 hover:underline`}>
            {regionOf(trial)}
          </Link>
        )}
        {(detail || showYear) && <span className="block small-print">{[detail, showYear && trial.year].filter(Boolean).join(', ')}</span>}
      </span>
      <span className="flex shrink-0 gap-2">
        {slots.map((slot) => {
          const paper = papers.find((item) => paperNumber(item) === slot)
          return paper ? (
            <PaperStamp key={slot} trial={trial} paper={paper} record={records?.[trial.id]?.[paper.id]} wide={single} />
          ) : (
            <span key={slot} className="w-[3.75rem]" aria-hidden="true" />
          )
        })}
      </span>
    </li>
  )
}

// A page of the mark book: every set of one year or one subject.
export function SetList({ sets, records, showYear = false }) {
  const slots = [...new Set(sets.flatMap(({ papers }) => papers.map(paperNumber)))].sort()
  return (
    <div className="sheet overflow-hidden px-4 sm:px-5">
      <ul className="-mt-0.5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {sets.map(({ trial, papers }) => (
          <SetRow key={trial.id} trial={trial} papers={papers} records={records} slots={slots} showYear={showYear} />
        ))}
      </ul>
    </div>
  )
}

// What the three stamps mean, shown once above the lists.
export function StampKey() {
  const { t } = useT()
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 small-print">
      {[
        ['new', 'pp_keyNew'],
        ['going', 'trials_inProgress'],
        ['done', 'pp_keyDone'],
      ].map(([state, label]) => (
        <li key={state} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-4 w-4 rounded-[5px] border-2 ${LOOK[state]}`} />
          {t(label)}
        </li>
      ))}
    </ul>
  )
}
