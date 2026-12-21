import { Link } from 'react-router-dom'
import PlanButton from '../PlanButton'
import ProgressRing from '../ui/progress-ring'
import BookCover from '../ui/subject-art'
import { trialPlace, trialSubjectName } from '../../content/trials'
import { useT } from '../../lib/i18n'
import { subjectId, subjectName } from '../../lib/subject-name'
import { paperPath, paperProgress } from '../../lib/trials'

// The papers are named "Paper 1" in the data.
export function usePaperName() {
  const { t } = useT()
  return (paper) => paper.name.replace(/^Paper\b/, t('paperWord'))
}

// One paper: a ring of how far it has got, the best score once there is one, and
// the button that puts it on the plan.
export function PaperRow({ trial, paper, record }) {
  const { t } = useT()
  const name = usePaperName()(paper)
  const { percent, started } = paperProgress(record, paper)
  const best = record?.best ?? null
  const working = Boolean(record?.draft && !record.draft.finished && started)

  return (
    <div className="relative flex items-center gap-3 py-2">
      <ProgressRing size={50} percent={best ?? percent} label={best != null ? t('trials_best', { n: best }) : t('trials_progress')}>
        <span className="text-[1.6rem] text-graphite dark:text-paper">{paper.name.replace(/\D+/g, '')}</span>
      </ProgressRing>
      <span className="min-w-0 flex-1">
        <Link
          to={paperPath(trial.id, paper.id)}
          data-testid={`paper-card-${trial.id}-${paper.id}`}
          className="block font-print text-[18px] leading-6 text-graphite after:absolute after:inset-0 after:content-[''] hover:underline dark:text-paper"
        >
          {name}
        </Link>
        <span className="block small-print">
          {working ? t('trials_inProgress') : best != null ? t('trials_best', { n: best }) : t('marksCount', { n: paper.marks })}
        </span>
      </span>
      <span className="relative z-[1]">
        <PlanButton
          compact
          to={paperPath(trial.id, paper.id)}
          title={`${trialPlace(trial)} ${trial.year}, ${name}`}
          subject={subjectId(trialSubjectName(trial.subject))}
        />
      </span>
    </div>
  )
}

// One school's set. `cover` adds the subject's book, for lists that mix subjects.
export default function PaperTile({ trial, records, cover = false }) {
  const { lang } = useT()
  const subject = trialSubjectName(trial.subject)
  const place = trialPlace(trial)
  const state = trial.state && trial.state !== place ? trial.state : ''
  const note = [cover && subjectName(subject, lang), state, cover && trial.year].filter(Boolean).join(', ')

  return (
    <article className="sheet flex h-full flex-col p-4" data-testid={`trial-card-${trial.id}`}>
      <div className="flex items-center gap-3">
        {cover && <BookCover mini name={subjectId(subject)} className="w-10" />}
        <div className={cover ? 'min-w-0' : 'flex min-w-0 flex-wrap items-baseline gap-x-2.5'}>
          <h3 className="title-card">{place}</h3>
          {note && <p className={cover ? 'mt-0.5 small-print' : 'small-print'}>{note}</p>}
        </div>
      </div>
      <div className="mt-1.5 divide-y-2 divide-graphite/10 dark:divide-paper/10">
        {trial.papers.map((paper) => (
          <PaperRow key={paper.id} trial={trial} paper={paper} record={records?.[trial.id]?.[paper.id]} />
        ))}
      </div>
    </article>
  )
}
