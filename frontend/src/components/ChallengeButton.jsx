import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swords, Check, Timer } from 'lucide-react'
import { createChallenge, useAccount } from '../lib/account'
import { playable } from '../lib/challenge'
import { errorText } from '../lib/said-error'
import { scoreSet } from '../lib/scoring'
import { hasSupabase } from '../lib/supabase'
import { useT } from '../lib/i18n'

// "Challenge a friend" sits on the result screen because that is the moment the
// reader owns a score worth comparing. The questions and answers are copied into
// the challenge row, so the other player gets this exact set.
export default function ChallengeButton({ setKey, setLabel, questions = [], answers = {}, seconds = null }) {
  const { user } = useAccount()
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [opponent, setOpponent] = useState('')
  const [minutes, setMinutes] = useState('')
  const [byTime, setByTime] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const played = useMemo(() => playable(questions, answers), [questions, answers])
  const score = useMemo(() => scoreSet(played.questions, played.answers), [played])

  if (!hasSupabase || !setKey || !score.total) return null

  if (!user) {
    return (
      <p className="self-center small-print">
        <Link to="/account" className="text-graphite underline underline-offset-4 dark:text-paper">
          {t('signIn')}
        </Link>{' '}
        {t('challengeSignIn')}
      </p>
    )
  }

  async function send(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await createChallenge({
        opponent,
        setKey,
        setLabel,
        ...played,
        score,
        seconds,
        minutes: Number(minutes) > 0 ? Number(minutes) : null,
        byTime,
      })
      setStatus(opponent.trim().toLowerCase())
      setOpponent('')
      setMinutes('')
      setByTime(false)
      setOpen(false)
    } catch (err) {
      setError(errorText(err, t))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={open ? 'w-full' : ''}>
      {status ? (
        <p className="good inline-flex h-11 items-center gap-1.5 font-print text-[17px]">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {t('challengeSent', { name: status })}
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            data-testid="challenge-open"
            aria-expanded={open}
            className="tap btn btn-quiet"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            {t('challengeFriend')}
          </button>

          {open && (
            <form
              onSubmit={send}
              className="sheet challenge-open mt-3 max-w-md p-4"
            >
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1">
                  <span className="small-print">
                    {t('theirUsername')}
                  </span>
                  <input
                    value={opponent}
                    onChange={(event) => setOpponent(event.target.value)}
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className="mt-1 field"
                  />
                </label>

                <label className="w-24 shrink-0">
                  <span className="inline-flex items-center gap-1 small-print">
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('limit')}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    inputMode="numeric"
                    value={minutes}
                    onChange={(event) => setMinutes(event.target.value)}
                    placeholder={t('minutesShort')}
                    aria-label={t('timeLimitMinutes')}
                    className="mt-1 field"
                  />
                </label>
              </div>

              {/* Correct answers always decide a challenge; this only decides a
                  correct-for-correct tie. */}
              <label className="mt-2.5 flex cursor-pointer items-start gap-2 font-print text-[16px] leading-6 text-graphite-soft dark:text-paper/60">
                <input
                  type="checkbox"
                  checked={byTime}
                  onChange={(event) => setByTime(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-school"
                />
                <span>                  {t('countTimeToo')}
                  {seconds != null ? ` ${t('youSeconds', { n: seconds })}` : ''}.
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="tap mt-3 btn btn-primary"
              >
                {busy ? t('sending') : t('sendChallenge')}
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="bad mt-2 font-print text-[16px]">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}
