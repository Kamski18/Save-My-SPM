import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Swords, Check, Timer } from 'lucide-react'
import { createChallenge, useAccount } from '../lib/account'
import { hasSupabase } from '../lib/supabase'

// "Challenge a friend" sits on the result screen because that is the moment the
// reader owns a score worth comparing. The questions and answers are copied into
// the challenge row, so the other player gets this exact set.
export default function ChallengeButton({ setKey, setLabel, questions = [], answers = {}, score, seconds = null }) {
  const { user } = useAccount()
  const [open, setOpen] = useState(false)
  const [opponent, setOpponent] = useState('')
  const [minutes, setMinutes] = useState('')
  const [byTime, setByTime] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!hasSupabase || !setKey || !score?.total) return null

  if (!user) {
    return (
      <p className="mt-4 text-[12px] text-graphite-muted dark:text-paper/45">
        <Link to="/account" className="font-semibold text-school underline-offset-4 hover:underline dark:text-school-light">
          Sign in
        </Link>{' '}
        to challenge a friend with this set.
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
        questions,
        answers,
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
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 border-t border-rule pt-3 dark:border-rule-dark">
      {status ? (
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Challenge sent to {status}. You will see their score on the Challenges page.
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            data-testid="challenge-open"
            aria-expanded={open}
            className="tap inline-flex h-8 items-center gap-1.5 border border-graphite px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite transition-colors hover:border-school hover:bg-school hover:text-white dark:border-paper/25 dark:text-paper dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite"
          >
            <Swords className="h-3 w-3" aria-hidden="true" />
            Challenge a friend
          </button>

          {open && (
            <form
              onSubmit={send}
              className="challenge-open mt-3 max-w-md border border-rule bg-paper/60 p-3 dark:border-rule-dark dark:bg-white/[0.03]"
            >
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
                    Their username
                  </span>
                  <input
                    value={opponent}
                    onChange={(event) => setOpponent(event.target.value)}
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className="mt-1 h-8 w-full border border-rule bg-surface-light px-2 text-[12px] text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
                  />
                </label>

                <label className="w-24 shrink-0">
                  <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
                    <Timer className="h-2.5 w-2.5" aria-hidden="true" />
                    Limit
                  </span>
                  <span className="mt-1 flex h-8 items-center border border-rule bg-surface-light px-2 focus-within:border-school dark:border-rule-dark dark:bg-surface-dark">
                    <input
                      type="number"
                      min="1"
                      max="120"
                      inputMode="numeric"
                      value={minutes}
                      onChange={(event) => setMinutes(event.target.value)}
                      placeholder="—"
                      aria-label="Time limit in minutes"
                      className="w-full min-w-0 bg-transparent text-[12px] text-graphite outline-none dark:text-paper"
                    />
                    <span className="pl-1 text-[10px] text-graphite-muted dark:text-paper/40">min</span>
                  </span>
                </label>
              </div>

              {/* Correct answers always decide a challenge; this only decides a
                  correct-for-correct tie. */}
              <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[11px] leading-5 text-graphite-soft dark:text-paper/60">
                <input
                  type="checkbox"
                  checked={byTime}
                  onChange={(event) => setByTime(event.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-school"
                />
                <span>
                  Count time too — a tie on correct answers goes to whoever finished faster
                  {seconds != null ? ` (you: ${seconds}s)` : ''}.
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="tap mt-2.5 inline-flex h-8 items-center border border-graphite bg-graphite px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
              >
                {busy ? 'Sending…' : 'Send challenge'}
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="mt-2 text-[12px] text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}
