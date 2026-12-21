import PlanButton from '../PlanButton'
import PageHeader, { BackLink } from '../ui/page-header'
import { trialPlace, trialSubjectName } from '../../content/trials'
import { useT } from '../../lib/i18n'
import { subjectId, subjectName } from '../../lib/subject-name'
import { paperPath } from '../../lib/trials'
import { usePaperName } from './paper-tile'

export const trialsPath = (trial) => `/trials?subject=${encodeURIComponent(trialSubjectName(trial.subject))}`

// The top of an open paper. Kept low, so the first question is on the screen.
export default function PaperHeader({ trial, paper, best = null }) {
  const { t, lang } = useT()
  const subject = trialSubjectName(trial.subject)
  const name = usePaperName()(paper)
  const title = `${trialPlace(trial)} ${trial.year}`
  return (
    <PageHeader
      subject={subjectId(subject)}
      title={`${title}, ${name}`}
      back={<BackLink to={trialsPath(trial)}>{subjectName(subject, lang)}</BackLink>}
    >
      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <PlanButton to={paperPath(trial.id, paper.id)} title={`${title}, ${name}`} subject={subjectId(subject)} />
        <span className="small-print">{t('marksCount', { n: paper.marks })}</span>
        <span className="small-print">{durationText(paper.duration, t)}</span>
        {best != null && <span className="small-print">{t('trials_best', { n: best })}</span>}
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
