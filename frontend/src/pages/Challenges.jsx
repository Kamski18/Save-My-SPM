import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Target, Timer, Trophy } from 'lucide-react'
import Markdown from '../components/Markdown'
import MathText from '../components/MathText'
import NewChallenge from '../components/NewChallenge'
import FinishDialog from '../components/trials/finish-dialog'
import { KEEP_LINES, QuestionFigures } from '../components/trials/paper-figure'
import AccountGate from '../components/ui/account-gate'
import Avatar from '../components/ui/avatar'
import PageHeader, { BackLink } from '../components/ui/page-header'
import { Choice } from '../components/ui/question'
import { useAccount } from '../lib/account'
import { challengeVerdict, formatSeconds, readPassage } from '../lib/challenge'
import { useDraft } from '../lib/draft'
import { feedError } from '../lib/feed'
import { dateLocale, useT } from '../lib/i18n'
import { marksOf, scoreSet } from '../lib/scoring'
import { setLabelIn } from '../lib/subject-name'
import { send } from '../lib/send'
import { supabase } from '../lib/supabase'

// One player's side of a challenge: who, and how many they got right.
function Player({ name, correct, total, won, end = false }) {
  const { t } = useT()
  return (
    <div className={`flex min-w-0 items-center gap-3 ${end ? 'flex-row-reverse text-right' : ''}`}>
      <span className="relative">
        <Avatar name={name} className="h-12 w-12 text-[26px]" />
        {won && (
          <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-graphite bg-highlight-yellow text-graphite">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{t('challenges_winner')}</span>
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-print text-[16.5px] leading-5 text-graphite dark:text-paper">{name}</span>
        <span className={`title-section tabular-nums ${won ? 'good' : ''}`}>
          {correct ?? '?'}
          <span className="text-[1.3rem] opacity-75">/{total}</span>
        </span>
      </span>
    </div>
  )
}

function ScoreLine({ challenge, children = null }) {
  const { t, lang } = useT()
  const verdict = challengeVerdict(challenge)
  const total = (challenge.questions || []).length
  const facts = [
    challenge.seconds_limit && { icon: Timer, label: t('challenges_limit'), value: formatSeconds(challenge.seconds_limit) },
    challenge.target_marks && { icon: Target, label: t('targetMarks'), value: `${challenge.target_marks}/${(challenge.questions || []).reduce((sum, question) => sum + marksOf(question), 0)}` },
  ].filter(Boolean)

  return (
    <div className="sheet flex h-full flex-col gap-4 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate font-print text-[16.5px] text-graphite dark:text-paper">{shownLabel(challenge, lang, t)}</span>
        <span className="shrink-0 small-print">
          {new Date(challenge.created_at).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })}
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <Player name={challenge.challenger_name} correct={challenge.challenger_correct} total={total} won={verdict.state === 'challenger'} />
        <span className="title-card opacity-75">{t(verdict.state === 'draw' ? 'challenges_draw' : 'challenges_vs')}</span>
        <Player end name={challenge.opponent_name} correct={challenge.opponent_correct} total={total} won={verdict.state === 'opponent'} />
      </div>

      {(facts.length > 0 || verdict.reason === 'time' || children) && (
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
          {facts.map(({ icon: Icon, label, value }) => (
            <span key={label} title={label} className="inline-flex items-center gap-1.5 small-print tabular-nums">
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{label}</span>
              {value}
            </span>
          ))}
          {verdict.reason === 'time' && challenge.challenger_seconds != null && (
            <span className="small-print tabular-nums">
              {formatSeconds(challenge.challenger_seconds)} {t('challenges_vs')} {formatSeconds(challenge.opponent_seconds)}
            </span>
          )}
          {children}
        </div>
      )}
    </div>
  )
}

// The sender can take a challenge back until the other player answers. Two
// clicks in the row beat a browser dialog, and the table's delete policy only
// allows the sender anyway, so the buttons here are convenience, not security.
function CancelButton({ challenge, onCancelled }) {
  const { t } = useT()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    setBusy(true)
    setError('')
    const { error: deleteError } = await send(() => supabase.from('challenges').delete().eq('id', challenge.id).eq('challenger', challenge.challenger))
    setBusy(false)
    if (deleteError) {
      setError(t(feedError(deleteError)))
      setConfirming(false)
      return
    }
    onCancelled(challenge.id)
  }

  return (
    <>
      {confirming ? (
        <>
          <span className="small-print">{t('ch_cancelConfirm')}</span>
          <button type="button" onClick={remove} disabled={busy} className="tap btn btn-sm btn-quiet btn-danger">
            {t(busy ? 'ch_cancelling' : 'ch_yesCancel')}
          </button>
          <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="tap btn btn-sm btn-quiet">
            {t('keepIt')}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="tap btn btn-sm btn-quiet">
          {t('ch_cancel')}
        </button>
      )}
      {error && (
        <p role="alert" className="font-print text-[16px] bad">
          {error}
        </p>
      )}
    </>
  )
}

// A reader's own title is left as written.
const shownLabel = (challenge, lang, t) =>
  String(challenge.set_key || '').startsWith('community/') ? challenge.set_label : setLabelIn(challenge.set_label, lang, t('paperWord'))

const withoutMarker = (text) => String(text ?? '').replaceAll('\u0000', '')

// The site's own diagrams only, never a picture from somewhere else.
const ours = (figure) => (String(figure?.src || '').startsWith('/trials/') ? figure : undefined)
const siteFigures = ({ figure, figures, optionFigure }, index) => ({
  n: index + 1,
  figure: ours(figure),
  figures: Array.isArray(figures) ? figures.filter(ours) : [],
  optionFigure: ours(optionFigure),
})

// The text a question asks about: open where it is first needed, folded after.
function Passage({ passage }) {
  if (!passage) return null
  return (
    <details open={passage.first} className="mb-4 rounded-[14px] border-2 border-graphite/20 dark:border-paper/15">
      <summary className="min-h-11 cursor-pointer px-3.5 py-2.5 font-print text-[17px] text-graphite dark:text-paper">{withoutMarker(passage.title)}</summary>
      <div className={`border-t-2 border-graphite/10 px-3.5 py-3 text-[16.5px] leading-7 text-graphite dark:border-paper/10 dark:text-paper/85 ${KEEP_LINES}`}>
        <Markdown untrusted>{withoutMarker(passage.text)}</Markdown>
      </div>
    </details>
  )
}

const NOT_STARTED = { answers: {}, startedAt: 0 }

// An answer sheet rather than a question-at-a-time runner: the opponent has one
// job here and a single submit keeps the state small. The clock runs from the
// first render; a limit caps the attempt and submits what is on the sheet.
function PlayChallenge({ challenge, onSubmitted }) {
  const { t } = useT()
  const { user } = useAccount()
  // Kept through a reload, the clock too: starting again would be free extra time.
  const [sheet, setSheet, forget] = useDraft(`challenge-${challenge.id}`, NOT_STARTED)
  const { answers } = sheet
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [expired, setExpired] = useState(false)
  const [error, setError] = useState('')
  const [elapsed, setElapsed] = useState(() => (sheet.startedAt ? Math.round((Date.now() - sheet.startedAt) / 1000) : 0))
  const startedAt = useRef(sheet.startedAt || Date.now())
  useEffect(() => {
    if (!sheet.startedAt) setSheet((now) => ({ ...now, startedAt: startedAt.current }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // The marker for ready-made note HTML is never trusted from another account.
  const questions = useMemo(
    () => (challenge.questions || []).map((question) => ({ ...question, q: withoutMarker(question.q), choices: (question.choices || []).map(withoutMarker) })),
    [challenge.questions],
  )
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
    const { error: updateError } = await send(() => supabase.from('challenges').update(patch).eq('id', challenge.id))

    setBusy(false)
    if (updateError) {
      setError(t(feedError(updateError, 'feed_failed')))
      return
    }
    setDone(true)
    forget()
    onSubmitted({ ...challenge, ...patch })
  }

  // The only caller is the clock running out; a fresh submit is not needed each
  // tick because the guard above stops a second write.
  useEffect(() => {
    if (left !== 0) return
    setExpired(true)
    setConfirming(false)
    submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="paper-bar -mx-4 px-4 sm:-mx-0 sm:rounded-b-2xl">
        <div className="flex h-14 items-center gap-4">
          <span className="title-card inline-flex items-center gap-2 tabular-nums">
            <Timer className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{t(limit ? 'challenges_limit' : 'pp_time')} </span>
            {formatSeconds(limit ? left : elapsed)}
          </span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-graphite/10 dark:bg-paper/15" role="presentation">
            <span
              className={`block h-full rounded-full ${limit && left <= 30 ? 'bg-doodle-red' : 'bg-doodle-blue'}`}
              style={{ width: `${(limit ? left / limit : answered / Math.max(1, questions.length)) * 100}%`, transition: 'width 500ms linear' }}
            />
          </span>
          <span className="small-print tabular-nums">
            {answered}/{questions.length} {t('challenges_answered')}
          </span>
        </div>
      </div>

      {questions.map((question, index) => (
        <div key={index} className="sheet card-inset-lg">
          <Passage passage={readPassage(questions, index)} />
          <div className="flex items-start gap-3">
            <span className="num num-lg">
              <span className="sr-only">{t('questionWord')} </span>
              {index + 1}
            </span>
            <div className={`min-w-0 flex-1 pt-1.5 text-[1.1rem] leading-relaxed text-graphite dark:text-paper ${KEEP_LINES}`}>
              {fromCommunity ? <MathText>{question.q}</MathText> : <Markdown untrusted>{question.q}</Markdown>}
            </div>
          </div>
          <QuestionFigures question={siteFigures(question, index)} />
          <div className="mt-4 grid gap-2.5">
            {(question.choices || []).map((choice, choiceIndex) => (
              <Choice
                key={choiceIndex}
                index={choiceIndex}
                state={answers[index] === choiceIndex ? 'picked' : undefined}
                onPick={() => setSheet((now) => ({ ...now, answers: { ...now.answers, [index]: choiceIndex } }))}
              >
                {fromCommunity ? <MathText>{choice}</MathText> : <Markdown untrusted className="!my-0">{choice}</Markdown>}
              </Choice>
            ))}
          </div>
        </div>
      ))}

      {(error || expired) && (
        <p role="alert" className="font-print text-[17px] bad">
          {error || t('challenges_outOfTime')}
        </p>
      )}

      <button type="button" onClick={() => (answered < questions.length && !expired ? setConfirming(true) : submit())} disabled={busy || done} className="tap btn btn-primary">
        {t(busy ? 'sending' : 'challenges_submit')}
      </button>

      <FinishDialog
        open={confirming}
        title={t(questions.length - answered === 1 ? 'mcq_confirmTitleOne' : 'mcq_confirmTitle', { n: questions.length - answered })}
        body={t('mcq_confirmBody')}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false)
          submit()
        }}
      />
    </div>
  )
}

export default function Challenges() {
  const { t, lang } = useT()
  const [failed, setFailed] = useState(false)
  const { ready, user, username } = useAccount()
  const [rows, setRows] = useState(null)
  const [playing, setPlaying] = useState(null)

  const load = useCallback(async () => {
    if (!supabase || !user) return
    const { data, error } = await supabase
      .from('challenges')
      .select('*')
      .or(`challenger.eq.${user.id},opponent.eq.${user.id},opponent_name.eq.${username}`)
      .order('created_at', { ascending: false })
      .limit(50)
    setFailed(Boolean(error))
    setRows((shown) => data || shown || [])
  }, [user, username])

  useEffect(() => {
    load()
  }, [load])

  const art = (
    <span className="flex items-center gap-3" aria-hidden="true">
      <Avatar name="A" className="h-20 w-20 -rotate-6 text-[44px]" />
      <span className="title-section">{t('challenges_vs')}</span>
      <Avatar name="M" className="h-20 w-20 rotate-6 text-[44px]" />
    </span>
  )
  if (!supabase || (ready && !user)) return <AccountGate title={t('challenges_title')} art={art} />
  if (!ready || rows === null) return <div className="min-h-[60vh]" aria-busy="true" />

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

  const cancel = (row) => cancellable(row) && <CancelButton challenge={row} onCancelled={dropped} />
  const groups = [
    {
      title: t('challenges_waiting'),
      rows: waiting,
      action: (row) => (
        <button type="button" onClick={() => setPlaying(row)} className="tap btn btn-sm btn-primary ml-auto">
          {t('challenges_play')}
        </button>
      ),
    },
    { title: t('challenges_mine'), rows: played, action: () => null },
  ].filter((group) => group.rows.length > 0)

  if (playing) {
    return (
      <div className="page-in">
        <PageHeader
          title={shownLabel(playing, lang, t)}
          back={
            <button
              type="button"
              onClick={() => setPlaying(null)}
              className="tap-row mb-2 -ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1 font-print text-[16px] opacity-80 hover:underline hover:opacity-100"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('challenges_overline')}
            </button>
          }
        />
        <div className="page-container pb-14 pt-6">
          <PlayChallenge
            challenge={playing}
            onSubmitted={(next) => {
              setPlaying(null)
              setRows((prev) => (prev || []).map((row) => (row.id === next.id ? next : row)))
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page-in">
      <PageHeader title={t('challenges_overline')} back={<BackLink to="/community">{t('navCommunity')}</BackLink>} />

      <div className="page-container space-y-10 pb-14 pt-6">
        <NewChallenge onSent={load} />

        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="title-section">{group.title}</h2>
            <ul className="mt-4 grid gap-3.5 md:grid-cols-2 lg:gap-4">
              {group.rows.map((row) => (
                <li key={row.id}>
                  <ScoreLine challenge={row}>
                    {cancel(row)}
                    {group.action(row)}
                  </ScoreLine>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {failed && (
          <div role="alert" className="flex flex-wrap items-center gap-3">
            <p className="font-print text-[17px] bad">{t('challenges_failed')}</p>
            <button type="button" onClick={load} className="tap btn btn-sm btn-quiet max-sm:!h-11">
              {t('cm_retry')}
            </button>
          </div>
        )}

        {!failed && !groups.length && (
          <div className="grid justify-items-center gap-5 py-8 text-center">
            {art}
            <p className="title-card">{t('challenges_none')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
