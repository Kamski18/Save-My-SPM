import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PlanButton from '../components/PlanButton'
import { PaperFacts, trialTitle, trialsPath } from '../components/trials/paper-header'
import { usePaperName } from '../components/trials/paper-tile'
import PageHeader, { BackLink, PageMessage } from '../components/ui/page-header'
import ProgressBar, { percentOf } from '../components/ui/progress-bar'
import { getTrial } from '../content/trials'
import { useT } from '../lib/i18n'
import { subjectId, subjectName } from '../lib/subject-name'
import { paperStatus } from '../lib/trial-browse'
import { paperPath, useTrialRecords } from '../lib/trials'

// One paper of a set: what it asks for, how it stands and one button into it.
function PaperCard({ trial, paper, record }) {
  const { t } = useT()
  const { state: from } = useLocation()
  const name = usePaperName()(paper)
  const { state, done, total, best } = paperStatus(record, paper)
  const to = paperPath(trial.id, paper.id)
  return (
    <li className="sheet flex flex-col gap-3.5 card-inset-lg">
      <div className="flex items-start justify-between gap-3">
        <h2 className="title-section">{name}</h2>
        {best != null && <span className="tag">{t('trials_best', { n: best })}</span>}
      </div>
      <PaperFacts paper={paper} className="text-graphite-soft dark:text-paper/75" />
      {state === 'going' && <ProgressBar percent={percentOf(done, total)} label={t('trials_progress')} />}
      <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
        <Link to={to} state={from} className="tap btn btn-primary" data-testid={`start-${paper.id}`}>
          {t(state === 'going' ? 'loop_open' : state === 'done' ? 'pp_seeResult' : 'trials_start')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <PlanButton to={to} title={`${trialTitle(trial)}, ${name}`} subject={subjectId(trial.subject)} />
      </div>
    </li>
  )
}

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

  return (
    <div className="page-in">
      <PageHeader
        subject={subjectId(trial.subject)}
        title={trialTitle(trial)}
        back={<BackLink to={trialsPath(trial)}>{subjectName(trial.subject, lang)}</BackLink>}
      />
      <ul className="page-container grid gap-4 pb-14 pt-6 sm:grid-cols-2 sm:pt-8">
        {trial.papers.map((paper) => (
          <PaperCard key={paper.id} trial={trial} paper={paper} record={records?.[trial.id]?.[paper.id]} />
        ))}
      </ul>
    </div>
  )
}
