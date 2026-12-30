import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CATALOG } from 'virtual:content-catalog'
import PlanButton from '../components/PlanButton'
import { bandOf, topicName } from '../components/ui/analysis-charts'
import { Crosshair, FileText, Gauge, Target } from 'lucide-react'
import TileBoard, { useWide } from '../components/tools/TileBoard'
import ToolCard from '../components/tools/ToolCard'
import { useStoredState } from '../components/tools/storage'
import { cleanLayoutFor, isDefaultLayout } from '../lib/dashboard-layout'
import PageHeader, { CoverFan, PageMessage } from '../components/ui/page-header'
import ProgressRing from '../components/ui/progress-ring'
import BookCover from '../components/ui/subject-art'
import { SUBJECTS } from '../content/subjects'
import { useStudyHistory } from '../lib/attempt-rows'
import { MIN_ATTEMPTS, STRONG_AT, summariseAttempts } from '../lib/scoring'
import { subjectId } from '../lib/subject-name'
import { useLastChapter } from '../lib/study-loop'
import { useSetup } from '../lib/setup'
import { chaptersOf } from '../lib/shelf'
import { hasSupabase } from '../lib/supabase'
import { paperPath } from '../lib/trials'
import { breakdownOf, paperTrackerOf } from '../lib/insights'
import { PaperTracker, StruggleMap } from '../components/analysis/insight-parts'
import ExamMarks, { useExamMarks } from '../components/analysis/exam-marks'
import RedoCard from '../components/redo/redo-card'
import { useT } from '../lib/i18n'

const REVISE = 4

// The analysis page is a board of tiles like the dashboard: the student can
// move, fold and resize them on a computer, and a click opens one full size.
const ANALYSIS_KEY = 'sms-analysis-layout'
const ANALYSIS_LAYOUT = {
  order: ['marks', 'overview', 'redo', 'revise', 'stuck', 'papers'],
  closed: [],
  sizes: {},
  widths: { marks: 4, overview: 2, redo: 4, revise: 2, stuck: 6, papers: 6 },
}
const cleanAnalysisLayout = cleanLayoutFor(ANALYSIS_LAYOUT)

// The chapter or paper a topic's questions came from, when it can be opened.
function sourceOf(topic) {
  const [kind, group, item] = topic.setKey.split('/')
  if (kind === 'trial') return { to: paperPath(group, item), subject: subjectId(topic.subject) }
  const meta = SUBJECTS.find((subject) => subject.slug === group)
  const chapter = CATALOG[group]?.chapters.find((row) => row.slug === item)
  return meta && chapter ? { to: `/subject/${group}/${item}`, subject: meta.name.en } : null
}

// The topic's name, in Malay where its chapter has one.
function nameOf({ setKey, label }, lang) {
  const [, group, item, id] = setKey.split('/')
  const chapter = lang === 'ms' && CATALOG[group]?.chapters.find((row) => row.slug === item)
  return (chapter && chapter.quizTopicsBm?.[id]) || topicName(label)
}

// Signed out, everything here comes from this browser. One quiet line says so.
function DeviceNote({ className = '' }) {
  const { t } = useT()
  return (
    <p data-testid="device-note" className={`small-print ${className}`}>
      {t('flow_deviceNote')}
      {hasSupabase && (
        <>
          {' '}
          <Link to="/account" className="tap-row inline-block py-1 text-graphite underline decoration-highlight-orange decoration-2 underline-offset-4 dark:text-paper">
            {t('flow_deviceSignIn')}
          </Link>
        </>
      )}
    </p>
  )
}

// Nothing finished yet: one short thing to do. The chapter opened last, or the
// first of the student's own subjects, or else a past paper.
function NoScores({ onMarks }) {
  const { t } = useT()
  const last = useLastChapter()
  const setup = useSetup()
  const subject = last && SUBJECTS.find((item) => item.slug === last.subject)?.name.en
  const chapter =
    (subject && chaptersOf(subject).find((item) => item.practice && item.subject === last.subject && item.slug === last.chapter)) ||
    setup.subjects.flatMap((name) => chaptersOf(name, { form: setup.form })).find((item) => item.practice)
  return (
    <PageMessage
      art={<CoverFan names={['Mathematics', 'Additional Mathematics', 'Science']} />}
      title={t('flow_analysisEmpty')}
      actions={
        <>
          <Link to={chapter?.practice || '/trials'} data-testid="analysis-start" className="tap btn btn-primary">
            {t(chapter ? 'flow_shortPractice' : 'flow_pickPaper')}
          </Link>
          <button type="button" onClick={onMarks} data-testid="analysis-marks" className="tap btn btn-quiet">
            {t('marks_addFirst')}
          </button>
        </>
      }
    />
  )
}

export default function Analysis() {
  const { rows, records, loading, signedIn } = useStudyHistory()
  const [marks] = useExamMarks()
  // Someone with nothing here yet chose to type in their school marks first.
  const [adding, setAdding] = useState(false)

  // Rendering the summary before the query returns would show a wall of zeros.
  if (loading) return <div className="min-h-[60vh]" aria-busy="true" />

  const papers = paperTrackerOf(rows, records)
  if (!rows.length && !papers.some((paper) => paper.best != null) && !marks.exams.length && !adding) return <NoScores onMarks={() => setAdding(true)} />
  return <AnalysisView rows={rows} papers={papers} signedIn={signedIn} addMarks={adding} />
}

function AnalysisView({ rows, papers, signedIn, addMarks }) {
  const { t, lang } = useT()
  const [savedLayout, setLayout] = useStoredState(ANALYSIS_KEY, ANALYSIS_LAYOUT, cleanAnalysisLayout)
  const layout = useWide() ? savedLayout : ANALYSIS_LAYOUT
  const summary = summariseAttempts(rows)
  const subjects = breakdownOf(rows)
  const revise = summary.topics
    .filter((topic) => topic.attempts >= MIN_ATTEMPTS && topic.percentage < STRONG_AT)
    .reverse()
    .flatMap((topic) => {
      const source = sourceOf(topic)
      return source ? [{ topic, ...source }] : []
    })
    .slice(0, REVISE)

  // Papers finished before results were kept one answer at a time only have
  // their best score, so that is what the ring shows, and says.
  const scored = papers.filter((paper) => paper.best != null)
  const hasPractice = rows.length > 0 || scored.length > 0
  const average = rows.length ? summary.average : Math.round(scored.reduce((sum, paper) => sum + paper.best, 0) / scored.length)
  const facts = rows.length
    ? [
        [t('analysis_answered'), summary.totalAnswered],
        [t('analysis_tracked'), summary.tracked],
      ]
    : [[t('flow_papersDone'), scored.length]]

  const tiles = [
    {
      id: 'marks',
      name: t('marks_title'),
      node: <ExamMarks practice={subjects} startOpen={addMarks} />,
    },
    {
      id: 'redo',
      name: t('redo_title'),
      node: <RedoCard rows={rows} />,
    },
    {
      id: 'stuck',
      name: t('insight_struggleTitle'),
      node: (
        <ToolCard id="stuck" icon={Crosshair} tint="bg-highlight-pink" title={t('insight_struggleTitle')}>
          {subjects.length ? <StruggleMap subjects={subjects} /> : <p className="mt-3 small-print">{t('flow_stuckNone')}</p>}
        </ToolCard>
      ),
    },
    {
      id: 'overview',
      name: t('insight_overview'),
      node: (
        <ToolCard id="overview" icon={Gauge} tint="bg-highlight-blue" title={t('insight_overview')} summary={hasPractice ? `${average}%` : null}>
          {!hasPractice && (
            <div className="mt-3">
              <p className="small-print">{t('flow_analysisEmpty')}</p>
              <Link to="/trials" className="tap mt-3 btn btn-quiet">
                {t('flow_pickPaper')}
              </Link>
            </div>
          )}
          {hasPractice && (
            <div className="mt-4 grid justify-items-center gap-5">
              <ProgressRing size={168} stroke={16} percent={average} label={t('chart_averageLabel', { n: average })}>
                <span className="grid justify-items-center text-graphite dark:text-paper">
                  <span className="text-[3.4rem]">{average}%</span>
                  {rows.length > 0 && <span className="small-print font-normal">{t('analysis_average')}</span>}
                </span>
              </ProgressRing>
              {!rows.length && <p className="-mt-2 small-print">{t('flow_paperAverage')}</p>}
              <dl className="grid w-full auto-cols-fr grid-flow-col text-center">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="small-print">{label}</dt>
                    <dd className="title-section tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </ToolCard>
      ),
    },
    {
      id: 'revise',
      name: t('insight_revise'),
      node: (
        <ToolCard id="revise" icon={Target} tint="bg-highlight-orange" title={t('insight_revise')} summary={revise[0] ? nameOf(revise[0].topic, lang) : null}>
          {revise.length ? (
            <ul className="mt-4 grid grid-cols-1 gap-2.5">
              {revise.map(({ topic, to, subject }) => (
                <li key={topic.key} className="sheet-quiet sheet-link relative flex items-center gap-3 p-2.5">
                  <BookCover mini name={subject} className="w-9" />
                  <Link
                    to={to}
                    className="min-w-0 flex-1 break-words font-print text-[17px] leading-5 text-graphite after:absolute after:inset-0 after:content-[''] dark:text-paper"
                  >
                    {nameOf(topic, lang)}
                  </Link>
                  <span className={`title-card tabular-nums ${bandOf(topic.percentage, topic.attempts) === 'bad' ? 'bad' : ''}`}>
                    {topic.percentage}%
                  </span>
                  <span className="relative z-[1]">
                    <PlanButton compact iconOnPhone to={to} title={nameOf(topic, lang)} subject={subject} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 small-print">{t('flow_reviseNone')}</p>
          )}
        </ToolCard>
      ),
    },
    {
      id: 'papers',
      name: t('navPastPapers'),
      node: (
        <ToolCard id="papers" icon={FileText} tint="bg-highlight-yellow" title={t('navPastPapers')}>
          <PaperTracker papers={papers} />
        </ToolCard>
      ),
    },
  ]

  return (
    <div className="page-in">
      <PageHeader title={t('navAnalytics')}>{!signedIn && <DeviceNote className="mt-3" />}</PageHeader>

      <div className="page-container pb-14 pt-3">
        <TileBoard tiles={tiles} layout={layout} setLayout={setLayout} stacked />
        {!isDefaultLayout(layout, ANALYSIS_LAYOUT) && (
          <p className="mt-5 text-center">
            <button type="button" onClick={() => setLayout(ANALYSIS_LAYOUT)} className="tap btn btn-sm btn-quiet">
              {t('dash_resetLayout')}
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
