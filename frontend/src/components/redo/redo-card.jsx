import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import ToolCard from '../tools/ToolCard'
import BookCover from '../ui/subject-art'
import { REASON_LOOK } from './why-taps'
import { useT } from '../../lib/i18n'
import { SITTING, pileBySubject, pileOf, reasonsOf, useRedo } from '../../lib/redo'
import { subjectName } from '../../lib/subject-name'

export const redoPath = (subject = '') => (subject ? `/analysis/redo?${new URLSearchParams({ subject })}` : '/analysis/redo')

// The pile on the analysis board: how many wait, in which subjects, and what
// loses this student marks.
export default function RedoCard({ rows }) {
  const { t, lang } = useT()
  const [notes] = useRedo()
  const pile = useMemo(() => pileOf(rows, notes), [rows, notes])
  const reasons = useMemo(() => reasonsOf(rows, notes), [rows, notes])
  const subjects = pileBySubject(pile)

  return (
    <ToolCard
      id="redo"
      icon={RotateCcw}
      tint="bg-highlight-orange"
      title={t('redo_title')}
      summary={pile.length || null}
      action={
        pile.length > 0 && (
          <Link to={redoPath()} data-testid="redo-start" className="tap btn btn-sm btn-primary">
            {t('redo_start', { n: Math.min(SITTING, pile.length) })}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )
      }
    >
      {pile.length ? (
        <>
          <p className="mt-2 flex items-baseline gap-2">
            <span data-testid="redo-count" className="font-hand text-[2.6rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">
              {pile.length}
            </span>
            <span className="small-print">{t('redo_left')}</span>
          </p>
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,13.5rem),1fr))] gap-2.5">
            {subjects.map(({ subject, count }) => (
              <li key={subject}>
                <Link
                  to={redoPath(subject)}
                  aria-label={t('redo_subject', { subject: subjectName(subject, lang), n: count })}
                  data-redo-subject={subject}
                  className="tap sheet-quiet sheet-link flex items-center gap-3 p-2.5"
                >
                  <BookCover mini name={subject} className="w-9" />
                  <span className="line-clamp-2 min-w-0 flex-1 break-words pb-0.5 font-print text-[17px] leading-5 text-graphite dark:text-paper">{subjectName(subject, lang)}</span>
                  <span className="title-card tabular-nums">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 small-print">{t('redo_noneHint')}</p>
      )}
      {(pile.length > 0 || reasons.length > 0) && <Reasons reasons={reasons} />}
    </ToolCard>
  )
}

// One bar, split by reason, and what to do about the biggest part of it.
function Reasons({ reasons }) {
  const { t } = useT()
  if (!reasons.length) return <p className="mt-4 small-print">{t('redo_whyHint')}</p>
  const lead = reasons.length === 1 || reasons[0].count > reasons[1].count ? reasons[0].why : null
  return (
    <section aria-labelledby="redo-why" data-testid="redo-reasons" className="mt-5">
      <h3 id="redo-why" className="title-card">
        {t('redo_whyTitle')}
      </h3>
      <div aria-hidden="true" className="mt-2 flex h-7 gap-0.5 overflow-hidden rounded-lg border-2 border-graphite bg-graphite dark:border-paper/40">
        {reasons.map(({ why, count }) => (
          <span key={why} className={REASON_LOOK[why].fill} style={{ flex: `${count} 1 0%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        {reasons.map(({ why, count }) => (
          <li key={why} className="flex items-center gap-1.5 font-print text-[16px] text-graphite dark:text-paper">
            <span aria-hidden="true" className={`h-3.5 w-3.5 rounded border-2 border-graphite dark:border-paper/40 ${REASON_LOOK[why].fill}`} />
            {t(`redo_${why}`)} <strong className="tabular-nums">{count}</strong>
          </li>
        ))}
      </ul>
      {lead && <p className="mt-2 small-print">{t(`redo_tip_${lead}`)}</p>}
    </section>
  )
}
