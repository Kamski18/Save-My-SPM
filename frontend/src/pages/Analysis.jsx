import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATALOG } from 'virtual:content-catalog'
import PlanButton from '../components/PlanButton'
import AccountGate from '../components/ui/account-gate'
import { bandOf, topicName } from '../components/ui/analysis-charts'
import { Crosshair, FileText, Gauge, Target } from 'lucide-react'
import TileBoard from '../components/tools/TileBoard'
import ToolCard from '../components/tools/ToolCard'
import { useStoredState } from '../components/tools/storage'
import { cleanLayoutFor, isDefaultLayout } from '../lib/dashboard-layout'
import PageHeader, { CoverFan, PageMessage } from '../components/ui/page-header'
import ProgressRing from '../components/ui/progress-ring'
import BookCover from '../components/ui/subject-art'
import { SUBJECTS } from '../content/subjects'
import { useAccount } from '../lib/account'
import { MIN_ATTEMPTS, STRONG_AT, summariseAttempts } from '../lib/scoring'
import { subjectId } from '../lib/subject-name'
import { supabase } from '../lib/supabase'
import { paperPath, useTrialRecords } from '../lib/trials'
import { breakdownOf, paperTrackerOf } from '../lib/insights'
import { PaperTracker, StruggleMap } from '../components/analysis/insight-parts'
import { useT } from '../lib/i18n'

const REVISE = 4

// The analysis page is a board of tiles like the dashboard: the student can
// move, fold and resize them, and a click opens one full size.
const ANALYSIS_KEY = 'sms-analysis-layout'
const ANALYSIS_LAYOUT = {
  order: ['stuck', 'overview', 'papers', 'revise'],
  closed: [],
  sizes: {},
  widths: { stuck: 4, overview: 2, papers: 4, revise: 2 },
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

export default function Analysis() {
  const { t } = useT()
  const { ready, user } = useAccount()
  const [rows, setRows] = useState(null)
  const localRecords = useTrialRecords()

  useEffect(() => {
    if (!supabase || !user) return undefined
    let live = true
    supabase
      .from('attempts')
      .select('topic,set_key,set_label,subject,marks,correct,created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(2000)
      .then(({ data }) => {
        if (live) setRows(data || [])
      })
    return () => {
      live = false
    }
  }, [user])

  const art = <CoverFan names={['Mathematics', 'Additional Mathematics', 'Science']} />
  if (!supabase || (ready && !user)) return <AccountGate title={t('analysis_signedOut')} art={art} />

  // Rendering the summary before the query returns would show a wall of zeros.
  if (!ready || rows === null) {
    return <div className="min-h-[60vh]" aria-busy="true" />
  }

  if (!rows.length) {
    return (
      <PageMessage
        art={art}
        title={t('analysis_emptyTitle')}
        actions={
          <Link to="/home" className="tap btn btn-primary">
            {t('analysis_browse')}
          </Link>
        }
      />
    )
  }

  return <AnalysisView rows={rows} records={localRecords} />
}

function AnalysisView({ rows, records }) {
  const { t } = useT()
  const [layout, setLayout] = useStoredState(ANALYSIS_KEY, ANALYSIS_LAYOUT, cleanAnalysisLayout)
  const summary = summariseAttempts(rows)
  const subjects = breakdownOf(rows)
  const papers = paperTrackerOf(rows, records)
  const revise = summary.topics
    .filter((topic) => topic.attempts >= MIN_ATTEMPTS && topic.percentage < STRONG_AT)
    .reverse()
    .flatMap((topic) => {
      const source = sourceOf(topic)
      return source ? [{ topic, ...source }] : []
    })
    .slice(0, REVISE)

  const tiles = [
    {
      id: 'stuck',
      name: t('insight_struggleTitle'),
      node: (
        <ToolCard id="stuck" icon={Crosshair} tint="bg-highlight-pink" title={t('insight_struggleTitle')}>
          {subjects.length ? <StruggleMap subjects={subjects} /> : <p className="mt-3 small-print">{t('analysis_emptyTitle')}</p>}
        </ToolCard>
      ),
    },
    {
      id: 'overview',
      name: t('insight_overview'),
      node: (
        <ToolCard id="overview" icon={Gauge} tint="bg-highlight-blue" title={t('insight_overview')} summary={`${summary.average}%`}>
          <div className="mt-4 grid justify-items-center gap-5">
            <ProgressRing size={168} stroke={16} percent={summary.average} label={t('chart_averageLabel', { n: summary.average })}>
              <span className="grid justify-items-center text-graphite dark:text-paper">
                <span className="text-[3.4rem]">{summary.average}%</span>
                <span className="small-print font-normal">{t('analysis_average')}</span>
              </span>
            </ProgressRing>
            <dl className="grid w-full grid-cols-2 text-center">
              {[
                [t('analysis_answered'), summary.totalAnswered],
                [t('analysis_tracked'), summary.tracked],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="small-print">{label}</dt>
                  <dd className="title-section tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </ToolCard>
      ),
    },
    {
      id: 'revise',
      name: t('insight_revise'),
      node: (
        <ToolCard id="revise" icon={Target} tint="bg-highlight-orange" title={t('insight_revise')} summary={revise[0] ? topicName(revise[0].topic.label) : null}>
          {revise.length ? (
            <ul className="mt-4 grid grid-cols-1 gap-2.5">
              {revise.map(({ topic, to, subject }) => (
                <li key={topic.key} className="sheet-quiet sheet-link relative flex items-center gap-3 p-2.5">
                  <BookCover mini name={subject} className="w-9" />
                  <Link
                    to={to}
                    className="min-w-0 flex-1 truncate font-print text-[17px] leading-6 text-graphite after:absolute after:inset-0 after:content-[''] dark:text-paper"
                  >
                    {topicName(topic.label)}
                  </Link>
                  <span className={`title-card tabular-nums ${bandOf(topic.percentage, topic.attempts) === 'bad' ? 'bad' : ''}`}>
                    {topic.percentage}%
                  </span>
                  <span className="relative z-[1]">
                    <PlanButton compact to={to} title={topicName(topic.label)} subject={subject} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 small-print">{t('dash_todayDone')}</p>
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
      <PageHeader title={t('navAnalytics')} />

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
