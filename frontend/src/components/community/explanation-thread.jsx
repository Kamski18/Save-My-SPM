import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowBigDown, ArrowBigUp, Bookmark, ChevronDown, MessageSquare } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAccount } from '../../lib/account'
import {
  castVote,
  explanationKey,
  loadExplanations,
  loadMyVotes,
  postExplanation,
} from '../../lib/explanations'
import { useSaved } from '../../lib/saved'
// Reader-written text, so the formulas are rendered in the browser (MathText),
// not baked in at build time like the notes.
import MathText from '../MathText'

const COPY = {
  title: 'Community explanations',
  empty: 'Nobody has explained this one yet. Be the first.',
  loading: 'Loading…',
  sorted: 'Most liked first — scroll for the rest.',
  placeholder: 'Explain it the way you wish someone had explained it to you.',
  post: 'Post explanation',
  posting: 'Posting…',
  tooShort: 'Write at least 20 characters.',
  signIn: 'Sign in',
  signInTail: 'to add your explanation or vote on someone else’s.',
  saveQuestion: 'Save this question',
  savedQuestion: 'Question saved',
  saveExplanation: 'Save this explanation',
  savedExplanation: 'Explanation saved',
  like: 'Helpful',
  dislike: 'Not helpful',
}

// The thread under one question: who explained it, how many readers found it
// helpful, and a box to add your own. Collapsed until asked for, because a trial
// paper has up to fifty questions and each thread is a database read.
export default function ExplanationThread({
  setKey,
  index,
  question = '',
  answer = '',
  label = '',
  href = '',
  subject = '',
}) {
  const key = explanationKey(setKey, index)
  // The saved row names the paper and the question, because a bare question text
  // is hard to place weeks later.
  const savedLabel = label ? `${label} · Q${index + 1}` : ''
  const { user, username } = useAccount()
  const { has, toggle } = useSaved()

  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(null)
  const [votes, setVotes] = useState({})
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!key || !supabase) return null

  const savedQuestion = has(key)

  async function refresh() {
    const rows = await loadExplanations(key)
    setItems(rows)
    setVotes(await loadMyVotes(rows.map((row) => row.id)))
  }

  function openThread() {
    setOpen(true)
    if (items === null) refresh()
  }

  async function vote(item, value) {
    if (!user) return
    await castVote(item.id, value, votes[item.id])
    refresh()
  }

  async function post(event) {
    event.preventDefault()
    setError('')
    if (body.trim().length < 20) {
      setError(COPY.tooShort)
      return
    }
    setBusy(true)
    const { error: failure } = await postExplanation({ key, body, subject, username })
    setBusy(false)
    if (failure) {
      // 42501 is the row-level refusal; the only insert rule the form does not
      // already satisfy is the daily allowance.
      setError(
        failure.code === '42501' ? 'That is today’s limit for explanations — try again tomorrow.' : failure.message,
      )
      return
    }
    setBody('')
    refresh()
  }

  return (
    <div className="mt-3 rounded-lg border border-rule dark:border-rule-dark">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
        <button
          type="button"
          onClick={open ? () => setOpen(false) : openThread}
          aria-expanded={open}
          className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-print text-school dark:text-school-light"
        >
          <MessageSquare className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{COPY.title}</span>
          {items && items.length > 0 && (
            <span className="shrink-0 tabular-nums text-graphite-muted dark:text-paper/45">
              {items.length}
            </span>
          )}
          <ChevronDown
            className={`h-3 w-3 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() =>
            toggle({ id: key, kind: 'question', text: question, answer, label: savedLabel, href })
          }
          aria-pressed={savedQuestion}
          aria-label={savedQuestion ? COPY.savedQuestion : COPY.saveQuestion}
          title={savedQuestion ? COPY.savedQuestion : COPY.saveQuestion}
          className={`tap shrink-0 rounded-sm border p-1 transition-colors ${
            savedQuestion
              ? 'border-school text-school dark:border-school-light dark:text-school-light'
              : 'border-rule text-graphite-muted hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:text-paper'
          }`}
        >
          <Bookmark
            className={`h-3 w-3 ${savedQuestion ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-rule px-3 py-3 dark:border-rule-dark">
          {items === null ? (
            <p className="text-[12px] text-graphite-muted dark:text-paper/45">{COPY.loading}</p>
          ) : items.length === 0 ? (
            <p className="text-[12px] leading-6 text-graphite-muted dark:text-paper/45">{COPY.empty}</p>
          ) : (
            // A thread can hold fifty explanations; the pane scrolls so one long
            // question does not push the next one off the page. Sorted by likes,
            // so the best answer is the first thing in view.
            <div
              data-lenis-prevent
              className="max-h-80 space-y-3 overflow-y-auto overscroll-contain pr-1"
            >
            {items.length > 2 && (
              <p className="text-[12px] font-print text-graphite-muted dark:text-paper/40">
                {COPY.sorted}
              </p>
            )}
            {items.map((item) => {
              const mine = votes[item.id]
              const saved = has(item.id)
              return (
                <div
                  key={item.id}
                  className="border-l-2 border-school/30 pl-3 dark:border-school-light/30"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-print text-graphite-muted dark:text-paper/45">
                    <span className="font-semibold text-graphite dark:text-paper">
                      {item.author_name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>

                    <span className="ml-auto flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => vote(item, 1)}
                        disabled={!user}
                        aria-pressed={mine === 1}
                        aria-label={`${COPY.like}: ${item.author_name}`}
                        title={user ? COPY.like : `${COPY.signIn} to vote`}
                        className={`tap inline-flex items-center gap-0.5 rounded-sm border px-1 py-0.5 tabular-nums transition-colors disabled:opacity-40 ${
                          mine === 1
                            ? 'border-emerald-500/50 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300'
                            : 'border-rule hover:text-graphite dark:border-rule-dark dark:hover:text-paper'
                        }`}
                      >
                        <ArrowBigUp
                          className={`h-3.5 w-3.5 ${mine === 1 ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        {item.likes}
                      </button>
                      <button
                        type="button"
                        onClick={() => vote(item, -1)}
                        disabled={!user}
                        aria-pressed={mine === -1}
                        aria-label={`${COPY.dislike}: ${item.author_name}`}
                        title={user ? COPY.dislike : `${COPY.signIn} to vote`}
                        className={`tap inline-flex items-center gap-0.5 rounded-sm border px-1 py-0.5 tabular-nums transition-colors disabled:opacity-40 ${
                          mine === -1
                            ? 'border-red-500/50 text-red-700 dark:border-red-400/40 dark:text-red-300'
                            : 'border-rule hover:text-graphite dark:border-rule-dark dark:hover:text-paper'
                        }`}
                      >
                        <ArrowBigDown
                          className={`h-3.5 w-3.5 ${mine === -1 ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        {item.dislikes}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggle({
                            id: item.id,
                            kind: 'explanation',
                            text: item.body,
                            author: item.author_name,
                            label: savedLabel,
                            href,
                          })
                        }
                        aria-pressed={saved}
                        aria-label={saved ? COPY.savedExplanation : COPY.saveExplanation}
                        title={saved ? COPY.savedExplanation : COPY.saveExplanation}
                        className={`tap rounded-sm border p-1 transition-colors ${
                          saved
                            ? 'border-school text-school dark:border-school-light dark:text-school-light'
                            : 'border-rule hover:text-graphite dark:border-rule-dark dark:hover:text-paper'
                        }`}
                      >
                        <Bookmark
                          className={`h-3 w-3 ${saved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </span>
                  </div>

                  <div className="mt-1 text-[13px] leading-6 text-graphite-soft dark:text-paper/70">
                    <MathText>{item.body}</MathText>
                  </div>
                </div>
              )
            })}
            </div>
          )}

          {user ? (
            <form onSubmit={post}>
              <label className="block">
                <span className="sr-only">{COPY.title}</span>
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={3}
                  maxLength={4000}
                  placeholder={COPY.placeholder}
                  className="w-full border border-rule bg-surface-light px-2 py-1.5 text-[13px] leading-6 text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
                />
              </label>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-[10px] text-graphite-muted dark:text-paper/40">
                  Posted as {username}
                </span>
                <button
                  type="submit"
                  disabled={busy}
                  className="tap inline-flex h-8 items-center border border-graphite bg-graphite px-3 text-[11px] font-print text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                >
                  {busy ? COPY.posting : COPY.post}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-1.5 text-[11px] leading-5 text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
            </form>
          ) : (
            <p className="text-[12px] leading-6 text-graphite-muted dark:text-paper/45">
              <Link
                to="/account"
                className="font-semibold text-school underline-offset-4 hover:underline dark:text-school-light"
              >
                {COPY.signIn}
              </Link>{' '}
              {COPY.signInTail}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
