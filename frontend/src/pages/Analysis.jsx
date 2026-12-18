import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChartNoAxesColumn, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAccount } from '../lib/account'
import { summariseAttempts, MIN_ATTEMPTS } from '../lib/scoring'
import SectionLabel from '../components/ui/section-label'
import NotConfigured from '../components/ui/not-configured'
import { PageDoodles } from '../components/ui/doodles'
import { AccuracyGauge, TopicPlot } from '../components/ui/analysis-charts'

const COPY = {
  overline: 'Strength & weakness',
  title: 'Where the marks come from, and where they go.',
  lead: `Every finished practice set and trial paper is scored by topic, and only your latest run of each set counts, so practising again moves the score. A topic needs ${MIN_ATTEMPTS} answered questions before it counts, which stops one lucky guess relabelling it.`,
  answered: 'Questions answered',
  tracked: 'Topics tracked',
  emptyTitle: 'No data yet.',
  emptyLead:
    'Finish a practice set while signed in. Chapter practice, topic quizzes and trial Paper 1 all count. The analysis builds itself from there.',
  signIn: 'Sign in',
  browse: 'Start practising',
}

export default function Analysis() {
  const { ready, user } = useAccount()
  const [rows, setRows] = useState(null)

  useEffect(() => {
    if (!supabase || !user) return
    let live = true
    supabase
      .from('attempts')
      .select('topic,set_label,subject,marks,correct,created_at')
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

  if (!supabase) {
    return (
      <NotConfigured
        overline={COPY.overline}
        title="Accounts are not set up on this build."
        lead="Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env, then run the SQL in supabase/schema.sql."
      />
    )
  }

  if (ready && !user) {
    return (
      <div className="page-in">
        <header className="border-b border-rule dark:border-rule-dark">
          <div className="page-container page-pad-hero relative">
            <PageDoodles />
            <SectionLabel>{COPY.overline}</SectionLabel>
            <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
              {COPY.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
            <Link
              to="/account"
              className="tap mt-5 inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[14.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {COPY.signIn}
            </Link>
          </div>
        </header>
      </div>
    )
  }

  const summary = summariseAttempts(rows || [])

  // Rendering the summary before the query returns would show a wall of zeros.
  if (!ready || rows === null) {
    return (
      <div className="page-container page-pad" aria-busy="true">
        <div className="h-10 w-48 animate-pulse rounded bg-rule dark:bg-rule-dark" />
        <div className="mt-6 grid grid-cols-3 gap-px border border-rule bg-rule dark:border-rule-dark dark:bg-rule-dark">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-20 bg-surface-light motion-safe:animate-pulse dark:bg-surface-dark" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="page-in">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero relative">
          <PageDoodles />
          <SectionLabel>{COPY.overline}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {COPY.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
        </div>
      </header>

      <div className="page-container page-pad">
        {rows && rows.length === 0 ? (
          <div className="border-t border-rule pt-8 dark:border-rule-dark">
            <span className="grid h-10 w-10 place-items-center border border-rule text-school dark:border-rule-dark dark:text-school-light">
              <ChartNoAxesColumn className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-3xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              {COPY.emptyTitle}
            </h2>
            <p className="mt-2 max-w-md text-base leading-7 text-graphite-soft dark:text-paper/55">{COPY.emptyLead}</p>
            <Link
              to="/home"
              className="tap mt-5 inline-flex h-10 items-center border border-graphite bg-graphite px-4 text-[14.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              {COPY.browse}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start">
              <section className="border border-rule bg-surface-light p-5 dark:border-rule-dark dark:bg-surface-dark">
                <div className="flex justify-center">
                  <AccuracyGauge value={summary.average} />
                </div>

                <dl className="mt-5 divide-y divide-rule border-t border-rule dark:divide-rule-dark dark:border-rule-dark">
                  {[
                    { label: COPY.answered, value: summary.totalAnswered },
                    { label: COPY.tracked, value: summary.tracked },
                  ].map((stat) => (
                    <div key={stat.label} className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
                        {stat.label}
                      </dt>
                      <dd className="font-serif text-xl leading-none text-graphite tabular-nums dark:text-paper">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <TopicPlot topics={summary.topics || []} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
