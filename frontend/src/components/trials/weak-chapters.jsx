import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen } from 'lucide-react'
import PlanButton from '../PlanButton'
import ProgressBar from '../ui/progress-bar'
import { topicName } from './topic-form'
import { trialTitle } from './paper-header'
import { usePaperName } from './paper-tile'
import { chapterPath, practicePath } from '../../lib/study-loop'
import { subjectId } from '../../lib/subject-name'
import { paperPath } from '../../lib/trials'
import { useT } from '../../lib/i18n'

export const topicPath = (topic) => `/trials/topical/${topic.id}`

// The chapters that cost the most marks, each one tap from every past paper
// question on it. Papers without a topical index show nothing here.
export function WeakChapters({ trial, chapters }) {
  const { t, lang } = useT()
  if (!chapters.length) return null
  return (
    <section aria-labelledby="weak-chapters" className="mt-8" data-testid="weak-chapters">
      <h2 id="weak-chapters" className="mb-3 title-section">
        {t('pp_weakTitle')}
      </h2>
      <ul className="sheet divide-y-2 divide-graphite/10 px-4 dark:divide-paper/10 sm:px-5">
        {chapters.map(({ topic, earned, total }) => {
          const planTo = topic.chapterSlug ? practicePath(topic.subjectSlug, topic.chapterSlug) : topicPath(topic)
          return (
            <li key={topic.id} className="flex flex-wrap items-center gap-x-5 gap-y-2.5 py-3.5">
              <div className="min-w-0 flex-1 basis-64">
                <Link to={topicPath(topic)} className="block font-print text-[18px] leading-6 text-graphite hover:underline dark:text-paper">
                  {topic.chapter != null && `${topic.chapter}. `}
                  {topicName(topic, lang)}
                </Link>
                <span className="mt-1.5 flex items-center gap-3">
                  <ProgressBar className="flex-1" percent={(earned / total) * 100} label={topicName(topic, lang)} />
                  <span className="shrink-0 small-print tabular-nums">
                    {earned}/{total}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link to={topicPath(topic)} className="tap btn btn-quiet max-sm:h-11">
                  {t('loop_practise')}
                </Link>
                {topic.chapterSlug && (
                  <Link
                    to={chapterPath(topic.subjectSlug, topic.chapterSlug)}
                    aria-label={`${t('dash_notesTitle')}: ${topicName(topic, lang)}`}
                    className="tap btn btn-quiet w-11 !px-0"
                  >
                    <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
                  </Link>
                )}
                <PlanButton to={planTo} title={t('loop_revise', { topic: topicName(topic, lang) })} subject={subjectId(trial.subject)} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Waits at the end of the review: the weakest chapter if the paper points at
// one, otherwise the next paper. One way on, never both. It stays quiet while
// the score card above holds the main button.
export function NextStep({ weakest, next, home, main = false }) {
  const { t, lang } = useT()
  const nextName = useNextName(next)
  const to = weakest ? topicPath(weakest.topic) : next ? paperPath(next.trial.id, next.paper.id) : home
  const label = weakest ? t('pp_practiseChapter', { name: topicName(weakest.topic, lang) }) : next ? t('pp_nextPaper', { name: nextName }) : t('pp_allPapers')
  return (
    <section aria-label={t('loop_next')} data-testid="next-step" className="mt-8 sheet card-inset-lg">
      <h2 className="title-section">{t('loop_next')}</h2>
      <Link
        to={to}
        data-testid="next-after-paper"
        className={`tap btn mt-3.5 !h-auto min-h-11 max-w-full !shrink !whitespace-normal py-2 text-left !leading-5 ${main ? 'btn-primary' : 'btn-quiet'}`}
      >
        {label}
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </section>
  )
}

export function useNextName(next) {
  const paperName = usePaperName()
  return next ? `${trialTitle(next.trial)}, ${paperName(next.paper)}` : ''
}
