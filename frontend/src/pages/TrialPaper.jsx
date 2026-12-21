import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import PaperHeader from '../components/trials/paper-header'
import { PageMessage } from '../components/ui/page-header'
import McqPaper from '../components/trials/mcq-paper'
import ClozePaper from '../components/trials/cloze-paper'
import { getTrial, getTrialPaper, loadTrialPaper, nextPaperAfter } from '../content/trials'
import { useT } from '../lib/i18n'

export default function TrialPaper() {
  const { t } = useT()
  const { trialId, paperId } = useParams()
  const trial = getTrial(trialId)
  const paper = getTrialPaper(trialId, paperId)
  const trialKey = trial?.id
  const paperKey = paper?.id
  const next = nextPaperAfter(trialId, paperId)

  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!trialKey || !paperKey) return undefined
    let alive = true
    setData(null)
    setError(false)

    loadTrialPaper(trialKey, paperKey)
      .then((payload) => {
        if (alive) setData(payload)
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
  if (!data) {
    return (
      <div className="page-in">
        <PaperHeader trial={trial} paper={paper} />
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
        trial={trial}
        paper={paper}
        questions={data.questions}
        passages={data.passages || []}
        next={next}
      />
    )
  }

  return <ClozePaper trial={trial} paper={paper} data={data} next={next} />
}
