import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import PaperHeader from '../components/trials/paper-header'
import { loadFigureSizes } from '../components/trials/paper-figure'
import { PageMessage } from '../components/ui/page-header'
import McqPaper from '../components/trials/mcq-paper'
import ClozePaper from '../components/trials/cloze-paper'
import { getTrial, getTrialPaper, loadTrialPaper } from '../content/trials'
import { usePace } from '../components/trials/paper-clock'
import { getPaperRecord } from '../lib/trials'
import { useT } from '../lib/i18n'

// Which chapter each question tests, for the results. A paper without it still
// opens; it only says less at the end.
const loadTopics = (trialId) =>
  import('../content/trials/topics')
    .then(({ TRIAL_TOPICS }) => TRIAL_TOPICS[trialId] || [])
    .catch(() => [])

export default function TrialPaper() {
  const { t } = useT()
  const { trialId, paperId } = useParams()
  const trial = getTrial(trialId)
  const paper = getTrialPaper(trialId, paperId)
  const trialKey = trial?.id
  const paperKey = paper?.id

  const pace = usePace()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!trialKey || !paperKey) return undefined
    let alive = true
    setData(null)
    setError(false)

    Promise.all([loadTrialPaper(trialKey, paperKey), loadTopics(trialKey), loadFigureSizes()])
      .then(([payload, topics]) => {
        if (alive) setData({ ...payload, topics, of: `${trialKey}/${paperKey}` })
      })
      .catch(() => {
        if (alive) setError(true)
      })

    return () => {
      alive = false
    }
  }, [trialKey, paperKey, reloadKey])

  if (!trial || !paper) {
    return (
      <PageMessage
        title={t('paper_notFound')}
        actions={
          <Link to="/trials" className="tap btn btn-primary">
            {t('navPastPapers')}
          </Link>
        }
      />
    )
  }

  if (error) {
    return (
      <PageMessage
        title={t('paper_loadFailed')}
        actions={
          <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="tap btn btn-primary">
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            {t('tryAgain')}
          </button>
        }
      />
    )
  }

  // The header needs nothing from the file, so it is there from the start.
  // Going on to the next paper keeps this page, so check whose questions these are.
  const id = `${trialKey}/${paperKey}`
  if (data?.of !== id) {
    const record = getPaperRecord(trialKey, paperKey)
    return (
      <div className="page-in">
        <PaperHeader trial={trial} paper={paper} best={record?.best ?? null} pace={record?.draft?.finished ? null : pace} />
        <div className="page-container page-pad-compact">
          <div className="sheet-quiet h-72 animate-pulse motion-reduce:animate-none" />
          <p className="sr-only" role="status">
            {t('paper_loading', { name: paper.name })}
          </p>
        </div>
      </div>
    )
  }

  if (paper.kind === 'mcq') {
    return (
      <McqPaper
        key={id}
        trial={trial}
        paper={paper}
        questions={data.questions}
        passages={data.passages || []}
        topics={data.topics}
        pace={pace}
      />
    )
  }

  return <ClozePaper key={id} trial={trial} paper={paper} data={data} topics={data.topics} pace={pace} />
}
