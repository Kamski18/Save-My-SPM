import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swords, Lock, ArrowLeft, Check, Timer, Trophy, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAccount } from '../lib/account'
import { scoreSet } from '../lib/scoring'
import { challengeVerdict, formatSeconds } from '../lib/challenge'
import Markdown from '../components/Markdown'
import MathText from '../components/MathText'
import NewChallenge from '../components/NewChallenge'
import SectionLabel from '../components/ui/section-label'
import NotConfigured from '../components/ui/not-configured'

const COPY = {
  overline: 'Challenges',
  title: 'Same questions. More correct answers wins.',
  lead: 'Pick a set from practice, a trial paper or the community and send it to a username. Both players answer the same copied questions: more correct answers wins, and when the challenger asked for it, the faster player takes a tie.',
  waiting: 'Waiting for you',
  mine: 'Sent and played',
  none: 'No challenges yet. Finish any practice set and send one from its result screen.',
  noneWaiting: 'Nothing waiting for you right now.',
  play: 'Play',
  vs: 'vs',
  winner: 'Winner',
  draw: 'Draw',
  back: 'Back to challenges',
  submit: 'Submit answers',
  answered: 'answered',
  faster: 'faster',
  outOfTime: 'Time is up — your answers were submitted.',
  limit: 'Limit',
  noLimit: 'No time limit',
}

function ScoreLine({ challenge, cancel = null }) {
  const verdict = challengeVerdict(challenge)
  const total = (challenge.questions || []).length
  const winner =
    verdict.state === 'challenger'
      ? challenge.challenger_name
      : verdict.state === 'opponent'
        ? challenge.opponent_name
        : ''

  return (
    <div className="border border-rule bg-surface-light p-4 dark:border-rule-dark dark:bg-surface-dark">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-[13px] font-semibold text-graphite dark:text-paper">
          {challenge.set_label}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
          {new Date(challenge.created_at).toLocaleDateString()}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
        <span className="font-semibold text-graphite dark:text-paper">{challenge.challenger_name}</span>
        <span className="font-serif text-lg text-graphite dark:text-paper tabular-nums">
          {challenge.challenger_correct ?? '—'}
          <span className="text-[12px] text-graphite-muted dark:text-paper/40">/{total}</span>
        </span>
        <span className="text-[10px] uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">{COPY.vs}</span>
        <span className="font-serif text-lg text-graphite dark:text-paper tabular-nums">
          {challenge.opponent_correct ?? '—'}
          <span className="text-[12px] text-graphite-muted dark:text-paper/40">/{total}</span>
        </span>
        <span className="font-semibold text-graphite dark:text-paper">{challenge.opponent_name}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
        <span className="inline-flex items-center gap-1">
          <Timer className="h-2.5 w-2.5" aria-hidden="true" />
          {challenge.seconds_limit ? `${COPY.limit} ${formatSeconds(challenge.seconds_limit)}` : COPY.noLimit}
        </span>
        {challenge.by_time && <span>Time breaks a tie</span>}
        {challenge.target_marks ? (
          <span>
            Target {challenge.target_marks}/{total}
          </span>
        ) : null}
        {challenge.challenger_seconds != null && challenge.opponent_seconds != null && (
          <span className="tabular-nums">
            {formatSeconds(challenge.challenger_seconds)} · {formatSeconds(challenge.opponent_seconds)}
          </span>
        )}
      </div>

      {verdict.state === 'pending' && (
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40">
          Waiting for {challenge.challenger_correct == null ? challenge.challenger_name : challenge.opponent_name}
        </p>
      )}

      {verdict.state === 'draw' ? (
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-graphite-soft dark:text-paper/60">
          <Check className="h-3 w-3" aria-hidden="true" />
          {COPY.draw}
        </p>
      ) : (
        winner && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Trophy className="h-3 w-3" aria-hidden="true" />
            {COPY.winner}: {winner}
            {verdict.reason === 'time' && ` · ${COPY.faster}`}
          </p>
        )
      )}

      {cancel && (
        <div className="mt-3 border-t border-rule pt-2 dark:border-rule-dark">{cancel}</div>
      )}
    </div>
  )
}

// The sender can take a challenge back until the other player answers. Two
// clicks in the row beat a browser dialog, and the table's delete policy only
// allows the sender anyway, so the buttons here are convenience, not security.
function CancelButton({ challenge, onCancelled }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    setBusy(true)
    setError('')
    const { error: deleteError } = await supabase
      .from('challenges')
      .delete()
      .eq('id', challenge.id)
      .eq('challenger', challenge.challenger)
    setBusy(false)
    if (deleteError) {
      setError(deleteError.message)
      setConfirming(false)
      return
    }
    onCancelled(challenge.id)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {confirming ? (
          <>
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
              Cancel this challenge?
            </span>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="tap inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-red-600 transition-colors hover:text-red-700 disabled:opacity-60 dark:text-red-400 dark:hover:text-red-300"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              {busy ? 'Cancelling…' : 'Yes, cancel'}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="tap text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-graphite disabled:opacity-60 dark:text-paper/40 dark:hover:text-paper"
            >
              Keep it
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="tap inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-red-600 dark:text-paper/40 dark:hover:text-red-400"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Cancel challenge
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-[11px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </>
  )
}

// An answer sheet rather than a question-at-a-time runner: the opponent has one
// job here and a single submit keeps the state small. The clock runs from the
// first render; a limit caps the attempt and submits what is on the sheet.
function PlayChallenge({ challenge, onSubmitted }) {
  const { user } = useAccount()
  const [answers, setAnswers] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [expired, setExpired] = useState(false)
  const [error, setError] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const startedAt = useRef(Date.now())
  const questions = challenge.questions || []
  // Chapter and trial questions carry LaTeX baked into HTML at build time, so
  // they go straight through Markdown. A paper uploaded by a reader does not:
  // MathText escapes its HTML and renders its formulas in the browser.
  const fromCommunity = String(challenge.set_key || '').startsWith('community/')
  const asChallenger = challenge.challenger === user.id
  const score = scoreSet(questions, answers)
  const answered = Object.keys(answers).length
  const limit = Number(challenge.seconds_limit) || 0
  const left = limit ? Math.max(0, limit - elapsed) : null

  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.round((Date.now() - startedAt.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [])

  async function submit() {
    if (busy || done) return
    setBusy(true)
    setError('')
    const seconds = limit ? Math.min(limit, Math.max(1, Math.round((Date.now() - startedAt.current) / 1000))) : Math.round((Date.now() - startedAt.current) / 1000)
    // Who played: a challenge made from this page has no scores at all, so the
    // challenger fills their own half too.
    const patch = asChallenger
      ? {
          challenger_score: score.earned,
          challenger_total: score.total,
          challenger_correct: score.correct,
          challenger_seconds: seconds,
          challenger_answers: answers,
        }
      : {
          opponent: user.id,
          opponent_score: score.earned,
          opponent_total: score.total,
          opponent_correct: score.correct,
          opponent_seconds: seconds,
        }
    const { error: updateError } = await supabase.from('challenges').update(patch).eq('id', challenge.id)

    setBusy(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setDone(true)
    onSubmitted({ ...challenge, ...patch })
  }

  // The only caller is the clock running out; a fresh submit is not needed each
  // tick because the guard above stops a second write.
  useEffect(() => {
    if (left !== 0) return
    setExpired(true)
    submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  return (
    <div className="space-y-4">
      <ScoreLine challenge={challenge} />

      <div className="flex flex-wrap items-center justify-between gap-2 border border-rule bg-paper/60 px-3 py-2 dark:border-rule-dark dark:bg-white/[0.03]">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/50">
          <Timer className="h-3 w-3" aria-hidden="true" />
          {limit ? `${formatSeconds(left)} left` : formatSeconds(elapsed)}
        </span>
        <span className="text-[11px] text-graphite-muted dark:text-paper/45">
          {answered} / {questions.length} {COPY.answered}
        </span>
      </div>

      {left != null && (
        <div className="h-0.5 w-full overflow-hidden bg-rule dark:bg-rule-dark" role="presentation">
          <div
            className={`h-full ${left <= 30 ? 'bg-red-500 dark:bg-red-400' : 'bg-school dark:bg-school-light'}`}
            style={{ width: `${limit ? (left / limit) * 100 : 0}%`, transition: 'width 500ms linear' }}
          />
        </div>
      )}

      {questions.map((question, index) => (
        <div key={index} className="border border-rule bg-surface-light p-4 dark:border-rule-dark dark:bg-surface-dark">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            Question {index + 1} · {Number(question.marks) > 0 ? question.marks : 1} mark
            {Number(question.marks) > 1 ? 's' : ''}
          </div>
          <div className="mt-2 font-serif text-[1.05rem] leading-snug text-graphite dark:text-paper">
            {fromCommunity ? <MathText>{question.q}</MathText> : <Markdown>{question.q}</Markdown>}
          </div>
          <div className="mt-3 space-y-1.5">
            {(question.choices || []).map((choice, choiceIndex) => {
              const picked = answers[index] === choiceIndex
              return (
                <button
                  key={choiceIndex}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [index]: choiceIndex }))}
                  className={`flex w-full items-start gap-2 border px-3 py-2 text-left text-[13px] transition-colors ${
                    picked
                      ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                      : 'border-rule bg-surface-light text-graphite-soft hover:border-school/40 hover:bg-school-50 dark:border-rule-dark dark:bg-surface-dark dark:text-paper/70 dark:hover:border-school-light/30 dark:hover:bg-school-light/10'
                  }`}
                >
                  <span className="mt-px font-semibold">{String.fromCharCode(65 + choiceIndex)}</span>
                  <span className="min-w-0 flex-1">
                    {fromCommunity ? <MathText>{choice}</MathText> : <Markdown>{choice}</Markdown>}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {error && (
        <p role="alert" className="text-[12px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {expired && (
        <p className="text-[12px] font-semibold text-red-600 dark:text-red-400">{COPY.outOfTime}</p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={busy || done}
        className="tap inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
      >
        {busy ? 'Sending…' : COPY.submit}
      </button>
    </div>
  )
}

export default function Challenges() {
  const { ready, user, username } = useAccount()
  const [rows, setRows] = useState(null)
  const [playing, setPlaying] = useState(null)

  const load = useCallback(async () => {
    if (!supabase || !user) return
    const { data } = await supabase
      .from('challenges')
      .select('*')
      .or(`challenger.eq.${user.id},opponent.eq.${user.id},opponent_name.eq.${username}`)
      .order('created_at', { ascending: false })
      .limit(50)
    setRows(data || [])
  }, [user, username])

  useEffect(() => {
    load()
  }, [load])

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
      <div className="page-in bg-paper dark:bg-paper-dark">
        <header className="border-b border-rule dark:border-rule-dark">
          <div className="page-container page-pad-hero">
            <SectionLabel>{COPY.overline}</SectionLabel>
            <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
              {COPY.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
            <Link
              to="/account"
              className="tap mt-5 inline-flex h-10 items-center gap-2 border border-graphite bg-graphite px-4 text-[12px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Sign in
            </Link>
          </div>
        </header>
      </div>
    )
  }

  // Two ways a challenge waits for you: you are the named opponent and have not
  // played, or you sent it from the challenges page and have not sat it yet.
  const waiting = (rows || []).filter(
    (row) =>
      (row.opponent_name === username && row.opponent == null) ||
      (row.challenger === user.id && row.challenger_correct == null),
  )
  const played = (rows || []).filter((row) => !waiting.includes(row))

  // Only the sender can delete, and only while the other player has not
  // answered — once both results are in the challenge is a record.
  const cancellable = (row) => row.challenger === user.id && row.opponent_correct == null
  const dropped = (id) => setRows((prev) => (prev || []).filter((row) => row.id !== id))

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero">
          <SectionLabel>{COPY.overline}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {COPY.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
        </div>
      </header>

      <div className="page-container page-pad">
        {playing ? (
          <>
            <button
              type="button"
              onClick={() => setPlaying(null)}
              className="mb-5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:text-graphite dark:text-paper/45 dark:hover:text-paper"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              {COPY.back}
            </button>
            <PlayChallenge
              challenge={playing}
              onSubmitted={(next) => {
                setPlaying(null)
                setRows((prev) => (prev || []).map((row) => (row.id === next.id ? next : row)))
              }}
            />
          </>
        ) : (
          <>
            <NewChallenge onSent={load} />

            <section className="mt-8">
              <div className="flex items-center gap-2 border-b border-rule pb-2 dark:border-rule-dark">
                <Swords className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite dark:text-paper">
                  {COPY.waiting}
                </h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {waiting.length ? (
                  waiting.map((row) => (
                    <div key={row.id} className="flex flex-wrap items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <ScoreLine
                          challenge={row}
                          cancel={
                            cancellable(row) ? (
                              <CancelButton challenge={row} onCancelled={dropped} />
                            ) : null
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setPlaying(row)}
                        className="tap inline-flex h-10 items-center border border-graphite bg-graphite px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                      >
                        {COPY.play}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-graphite-muted dark:text-paper/45">{COPY.noneWaiting}</p>
                )}
              </div>
            </section>

            <section className="mt-9">
              <div className="border-b border-rule pb-2 dark:border-rule-dark">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite dark:text-paper">
                  {COPY.mine}
                </h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {played.length ? (
                  played.map((row) => (
                    <ScoreLine
                      key={row.id}
                      challenge={row}
                      cancel={
                        cancellable(row) ? (
                          <CancelButton challenge={row} onCancelled={dropped} />
                        ) : null
                      }
                    />
                  ))
                ) : (
                  <p className="text-[13px] text-graphite-muted dark:text-paper/45">{COPY.none}</p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
