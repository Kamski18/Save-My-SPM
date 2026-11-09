import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Info, RotateCw } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import TrialCover from '../components/trials/trial-cover'
import TopicalStudy from '../components/trials/topical-study'
import { getTrial, loadTrialPaper } from '../content/trials'
import {
  getCombinedTopic,
  topicQuestionCount,
} from '../content/trials/topics'

function Message({ eyebrow, title, body, children }) {
  return (
    <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
      <div className="page-container-narrow page-pad">
        <SectionLabel>{eyebrow}</SectionLabel>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.03em] text-graphite dark:text-paper sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-7 text-graphite-soft dark:text-paper/60">
          {body}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </div>
  )
}

export default function TopicalTopic() {
  const { topicId } = useParams()
  const topic = getCombinedTopic(topicId)
  const topicKey = topic?.id

  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!topic) return undefined
    let alive = true
    setData(null)
    setError(false)

    Promise.all(
      topic.sources.map((source) =>
        Promise.all([
          loadTrialPaper(source.trialId, 'paper-1'),
          loadTrialPaper(source.trialId, 'paper-2'),
        ]).then(([paper1, paper2]) => ({
          trialId: source.trialId,
          paper1Numbers: source.paper1,
          paper2Numbers: source.paper2,
          paper1,
          paper2,
        })),
      ),
    )
      .then((sources) => {
        if (alive) setData(sources)
      })
      .catch(() => {
        if (alive) setError(true)
      })

    return () => {
      alive = false
    }
  }, [topicKey, reloadKey])

  if (!topic) {
    return (
      <Message
        eyebrow="404"
        title="Topic not found."
        body="This study set may have moved, or the topic is not part of any trial yet."
      >
        <Link
          to="/trials#topical"
          className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All topics
        </Link>
      </Message>
    )
  }

  const trials = topic.sources
    .map((source) => getTrial(source.trialId))
    .filter(Boolean)
  const coverTrial = {
    year: [...new Set(trials.map((trial) => trial.year))].join(' · '),
    code: 'Topical',
    district: trials.length === 1 ? trials[0].district : `${trials.length} trials`,
    language:
      trials.length > 0 && trials.every((trial) => trial.language === 'bm')
        ? 'bm'
        : null,
  }
  const chapterLabel = String(topic.chapter).padStart(2, '0')
  const p1Count = topic.paper1.length
  const p2Count = topic.paper2.length
  const total = topicQuestionCount(topic)

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <TrialCover
        trial={coverTrial}
        backTo="/trials#topical"
        backLabel="All topics"
        eyebrow={`Topical · ${topic.form} · Chapter ${chapterLabel}`}
        title={topic.title}
        lead="Answer every question tagged to this chapter across every trial, from both papers. Each answer is marked instantly, then you can check the explanation or marking scheme."
        meta={[
          { label: 'Form', value: topic.form },
          { label: 'Chapter', value: chapterLabel },
          { label: 'Paper 1', value: `${p1Count} ${p1Count === 1 ? 'question' : 'questions'}` },
          { label: 'Paper 2', value: `${p2Count} ${p2Count === 1 ? 'question' : 'questions'}` },
        ]}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            to={`/subject/${topic.subjectSlug}/${topic.chapterSlug}`}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-soft transition-colors hover:text-graphite dark:text-white/65 dark:hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Read the chapter
          </Link>
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-white/30">
            {total} {total === 1 ? 'question' : 'questions'} from{' '}
            {trials.length} {trials.length === 1 ? 'trial' : 'trials'}
          </span>
        </div>
      </TrialCover>

      <main
        id="topical-start"
        className="page-container-trial page-pad"
      >
        {error ? (
          <div className="border border-rule bg-paper-warm/55 card-region py-5 dark:border-rule-dark dark:bg-white/[0.03]">
            <SectionLabel>Study set</SectionLabel>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              The questions did not load.
            </h2>
            <p className="mt-2 max-w-lg text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
              This is usually a connection or cache problem. Your saved paper attempts are
              untouched.
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="tap mt-5 inline-flex min-h-9 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : !data ? (
          <div aria-busy="true">
            <div className="h-2 w-24 animate-pulse bg-rule motion-reduce:animate-none dark:bg-rule-dark" />
            <div className="mt-5 space-y-5">
              <div className="h-40 animate-pulse border border-rule bg-surface-light motion-reduce:animate-none dark:border-rule-dark dark:bg-surface-dark" />
              <div className="h-40 animate-pulse border border-rule bg-surface-light motion-reduce:animate-none dark:border-rule-dark dark:bg-surface-dark" />
            </div>
            <p className="sr-only" role="status">
              Loading study set…
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-start justify-between gap-3 border border-rule bg-paper-warm/55 card-region py-4 dark:border-rule-dark dark:bg-white/[0.025]">
              <div className="flex min-w-0 items-start gap-2.5">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-school dark:text-school-light"
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-6 text-graphite-soft dark:text-paper/60">
                  Answers are marked instantly. This session is not saved and does not change
                  any saved paper attempt.
                </p>
              </div>
              <Link
                to={`/subject/${topic.subjectSlug}/${topic.chapterSlug}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-school dark:text-paper/45 dark:hover:text-school-light"
              >
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                Chapter notes
              </Link>
            </div>

            <div data-testid="topical-study">
              <TopicalStudy topic={topic} sources={data} />
            </div>
          </>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5 dark:border-rule-dark">
          <Link
            to="/trials#topical"
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:text-graphite dark:text-paper/45 dark:hover:text-paper"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            All topics
          </Link>
          <Link
            to="/trials"
            className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-school dark:text-paper/40 dark:hover:text-school-light"
          >
            All trial papers
          </Link>
        </div>
      </main>
    </div>
  )
}
