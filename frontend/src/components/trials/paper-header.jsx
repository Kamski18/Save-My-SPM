import { useLocation } from 'react-router-dom'
import PlanButton from '../PlanButton'
import PageHeader, { BackLink } from '../ui/page-header'
import { trialSubjectName, trialTitle } from '../../content/trials'
import { useT } from '../../lib/i18n'
import { subjectId, subjectName } from '../../lib/subject-name'
import { paperPath } from '../../lib/trials'
import { usePaperName } from './paper-tile'

export { trialTitle }
export const trialsPath = (trial) => `/trials?subject=${encodeURIComponent(trialSubjectName(trial.subject))}`

// Back to the list the paper was opened from, filters and all, at its own row.
export function useBackToList(trial) {
  const from = useLocation().state?.from
  return `${from?.startsWith('/trials?') ? from : trialsPath(trial)}#set-${trial.id}`
}

// "40 questions, 40 marks, 1 h 15 min": what a student is about to take on.
export function PaperFacts({ paper, className = '' }) {
  const { t } = useT()
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-1 font-print text-[17px] leading-6 ${className}`}>
      {paper.kind === 'mcq' && <span>{t('trials_questionsCount', { n: paper.count })}</span>}
      <span>{t('marksCount', { n: paper.marks })}</span>
      <span>{durationText(paper.duration, t)}</span>
    </p>
  )
}

// The top of an open paper. Kept low, so the first question is on the screen and
// starting takes no extra tap: the clock waits for the first answer.
export default function PaperHeader({ trial, paper, best = null, pace = null }) {
  const { t, lang } = useT()
  const subject = subjectId(trial.subject)
  const name = usePaperName()(paper)
  const title = trialTitle(trial)
  return (
    <PageHeader
      subject={subject}
      title={`${title}, ${name}`}
      back={<BackLink to={useBackToList(trial)}>{subjectName(subject, lang)}</BackLink>}
    >
      <PaperFacts paper={paper} className="mt-2.5" />
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        {pace && (
          <div className="seg" role="group" aria-label={t('pp_pace')}>
            <button type="button" className="tap max-sm:!h-10" aria-pressed={pace.timed} onClick={() => pace.choose(true)}>
              {t('pp_timed')}
            </button>
            <button type="button" className="tap max-sm:!h-10" aria-pressed={!pace.timed} onClick={() => pace.choose(false)}>
              {t('pp_relaxed')}
            </button>
          </div>
        )}
        <PlanButton to={paperPath(trial.id, paper.id)} title={`${title}, ${name}`} subject={subject} />
        {best != null && <span className="font-print text-[17px]">{t('trials_best', { n: best })}</span>}
      </div>
    </PageHeader>
  )
}

// The data says "1 hour 15 minutes"; shown as "1 h 15 min" in either language.
function durationText(duration, t) {
  const [, hours] = /(\d+)\s*hour/.exec(duration) || []
  const [, minutes] = /(\d+)\s*min/.exec(duration) || []
  return [hours && t('hoursShort', { n: hours }), minutes && `${minutes} ${t('minutesShort')}`].filter(Boolean).join(' ')
}
