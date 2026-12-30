import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, RotateCw } from 'lucide-react'
import TopicalStudy from '../components/trials/topical-study'
import { loadFigureSizes } from '../components/trials/paper-figure'
import { formLabelOf, topicName } from '../components/trials/topic-form'
import PageHeader, { BackLink, PageMessage } from '../components/ui/page-header'
import { getTrial, loadTrialPaper, trialSubjectName } from '../content/trials'
import {
  getCombinedTopic,
  topicQuestionCount,
} from '../content/trials/topics'
import { useT } from '../lib/i18n'
import { subjectId, subjectName } from '../lib/subject-name'

// Matematik sets are Paper 1 only, so their topics skip the Paper 2 load.
function hasPaper2(trialId) {
  return Boolean(getTrial(trialId)?.papers.some((paper) => paper.id === 'paper-2'))
}

export default function TopicalTopic() {
  const { t, lang } = useT()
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

    const papers = Promise.all(
      topic.sources.map((source) =>
        Promise.all([
          loadTrialPaper(source.trialId, 'paper-1'),
          hasPaper2(source.trialId) ? loadTrialPaper(source.trialId, 'paper-2') : null,
        ]).then(([paper1, paper2]) => ({
          trialId: source.trialId,
          paper1Numbers: source.paper1,
          paper2Numbers: source.paper2,
          paper1,
          paper2,
        })),
      ),
    )
    Promise.all([papers, loadFigureSizes()])
      .then(([sources]) => {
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
      <PageMessage
        title={t('topical_notFound')}
        actions={
          <Link to="/trials" className="tap btn btn-primary">
            {t('navPastPapers')}
          </Link>
        }
      />
    )
  }

  const raw = getTrial(topic.sources[0].trialId).subject
  const papers = `/trials?subject=${encodeURIComponent(trialSubjectName(raw))}&view=topic`
  const total = topicQuestionCount(topic)

  return (
    <div className="page-in">
      <PageHeader
        subject={subjectId(raw)}
        title={topicName(topic, lang)}
        back={
          <BackLink to={papers}>
            {subjectName(raw, lang)}, {formLabelOf(topic.form, lang)}
          </BackLink>
        }
      >
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          {topic.chapterSlug && (
            <Link to={`/subject/${topic.subjectSlug}/${topic.chapterSlug}`} className="tap btn btn-quiet">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('dash_notesTitle')}
            </Link>
          )}
          <span className="small-print">{t(total === 1 ? 'questionCountOne' : 'trials_questionsCount', { n: total })}</span>
        </div>
      </PageHeader>

      <div id="topical-start" className="page-container-narrow pb-14 pt-6 sm:pt-8">
        {error ? (
          <div role="alert">
            <h2 className="title-section">{t('topical_loadFailed')}</h2>
            <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="tap mt-4 btn btn-primary">
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {t('tryAgain')}
            </button>
          </div>
        ) : !data ? (
          <div aria-busy="true" className="space-y-4">
            <div className="sheet-quiet h-40 animate-pulse motion-reduce:animate-none" />
            <div className="sheet-quiet h-40 animate-pulse motion-reduce:animate-none" />
            <p className="sr-only" role="status">
              {t('topical_loading')}
            </p>
          </div>
        ) : (
          <div data-testid="topical-study">
            <TopicalStudy topic={topic} sources={data} />
          </div>
        )}
      </div>
    </div>
  )
}
