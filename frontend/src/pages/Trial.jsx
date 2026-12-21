import { Link, useParams } from 'react-router-dom'
import { PaperRow } from '../components/trials/paper-tile'
import { trialsPath } from '../components/trials/paper-header'
import PageHeader, { BackLink, PageMessage } from '../components/ui/page-header'
import { getTrial, trialPlace, trialSubjectName } from '../content/trials'
import { useT } from '../lib/i18n'
import { subjectId, subjectName } from '../lib/subject-name'
import { useTrialRecords } from '../lib/trials'

export default function Trial() {
  const { t, lang } = useT()
  const { trialId } = useParams()
  const trial = getTrial(trialId)
  const records = useTrialRecords()

  if (!trial) {
    return (
      <PageMessage
        title={t('trial_notFound')}
        actions={
          <Link to="/trials" className="tap btn btn-primary">
            {t('navPastPapers')}
          </Link>
        }
      />
    )
  }

  const subject = trialSubjectName(trial.subject)
  return (
    <div className="page-in">
      <PageHeader
        subject={subjectId(subject)}
        title={`${trialPlace(trial)} ${trial.year}`}
        back={<BackLink to={trialsPath(trial)}>{subjectName(subject, lang)}</BackLink>}
      />
      <ul className="page-container grid gap-3.5 pb-14 pt-6 sm:grid-cols-2 sm:pt-8">
        {trial.papers.map((paper) => (
          <li key={paper.id} className="sheet px-4 py-2">
            <PaperRow trial={trial} paper={paper} record={records?.[trial.id]?.[paper.id]} />
          </li>
        ))}
      </ul>
    </div>
  )
}
