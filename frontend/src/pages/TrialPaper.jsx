import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, RotateCw } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import McqPaper from '../components/trials/mcq-paper'
import ClozePaper from '../components/trials/cloze-paper'
import { getTrial, getTrialPaper, loadTrialPaper } from '../content/trials'

function PaperMessage({ eyebrow, title, body, children }) {
  return (
    <div className="page-in flex min-h-[65vh] flex-col justify-center bg-paper px-4 py-20 dark:bg-paper-dark sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <SectionLabel>{eyebrow}</SectionLabel>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.03em] text-graphite dark:text-paper sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-7 text-graphite-soft dark:text-paper/60">{body}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </div>
  )
}

export default function TrialPaper() {
  const { trialId, paperId } = useParams()
  const trial = getTrial(trialId)
  const paper = getTrialPaper(trialId, paperId)
  const trialKey = trial?.id
  const paperKey = paper?.id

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
      <PaperMessage
        eyebrow="404"
        title="Paper not found."
        body="This trial paper may have moved, or the address may be incomplete."
      >
        <Link
          to="/trials"
          className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All trial papers
        </Link>
      </PaperMessage>
    )
  }

  if (error) {
    return (
      <PaperMessage
        eyebrow={paper.code}
        title="The paper did not load."
        body="This is usually a connection or cache problem. Try the paper again; your saved progress has not been touched."
      >
        <button
          type="button"
          onClick={() => setReloadKey((value) => value + 1)}
          className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </button>
        <Link
          to={`/trials/${trial.id}`}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:text-graphite dark:text-paper/45 dark:hover:text-paper"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          Trial overview
        </Link>
      </PaperMessage>
    )
  }

  if (!data) {
    return (
      <div className="page-in bg-paper dark:bg-paper-dark">
        <div className="border-b border-navy-line bg-navy">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="h-2 w-24 bg-white/10" />
            <div className="mt-6 h-10 w-80 max-w-full bg-white/10 motion-reduce:animate-none" />
            <div className="mt-4 h-3 w-[28rem] max-w-full bg-white/[0.06]" />
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-4 sm:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item}>
                  <div className="h-2 w-12 bg-white/10" />
                  <div className="mt-2 h-3 w-20 bg-white/[0.07]" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8">
          <div className="h-16 animate-pulse border border-rule bg-surface-light motion-reduce:animate-none dark:border-rule-dark dark:bg-surface-dark" />
          <div className="mt-5 h-72 animate-pulse border border-rule bg-surface-light motion-reduce:animate-none dark:border-rule-dark dark:bg-surface-dark" />
          <p className="sr-only" role="status">
            Loading {paper.name}…
          </p>
        </div>
      </div>
    )
  }

  if (paper.kind === 'mcq') {
    return <McqPaper trial={trial} paper={paper} questions={data.questions} />
  }

  return <ClozePaper trial={trial} paper={paper} data={data} />
}
