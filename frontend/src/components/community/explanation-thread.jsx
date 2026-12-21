import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, ChevronDown, MessageSquare, ThumbsDown, ThumbsUp } from 'lucide-react'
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
// Reader-written text, so formulas render in the browser.
import MathText from '../MathText'
import { dateLocale, useT } from '../../lib/i18n'
import Avatar from '../ui/avatar'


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
  const { t, lang } = useT()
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
      setError(t('explain_tooShort'))
      return
    }
    setBusy(true)
    const { error: failure } = await postExplanation({ key, body, subject, username })
    setBusy(false)
    if (failure) {
      // 42501 is the row-level refusal; the only insert rule the form does not
      // already satisfy is the daily allowance.
      setError(
        failure.code === '42501' ? t('explain_dailyLimit') : failure.message,
      )
      return
    }
    setBody('')
    refresh()
  }

  return (
    <div className="mt-4 sheet-quiet">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={open ? () => setOpen(false) : openThread}
          aria-expanded={open}
          className="tap inline-flex min-h-9 min-w-0 items-center gap-2 font-print text-[16.5px] text-graphite dark:text-paper"
        >
          <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t('explain_title')}</span>
          {items?.length > 0 && <span className="shrink-0 tabular-nums opacity-60">{items.length}</span>}
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        <SaveMark
          saved={savedQuestion}
          label={t(savedQuestion ? 'explain_savedQuestion' : 'explain_saveQuestion')}
          onClick={() => toggle({ id: key, kind: 'question', text: question, answer, label: savedLabel, href })}
        />
      </div>

      {open && (
        <div className="grid gap-4 border-t-2 border-graphite/10 p-3 dark:border-paper/10">
          {items === null ? (
            <p className="small-print">{t('explain_loading')}</p>
          ) : items.length === 0 ? (
            <p className="small-print">{t('explain_empty')}</p>
          ) : (
            // A thread can hold fifty explanations; the pane scrolls so one long
            // question does not push the next one off the page. Sorted by likes,
            // so the best answer is the first thing in view.
            <ul data-lenis-prevent className="grid max-h-96 gap-5 overflow-y-auto overscroll-contain pr-1">
              {items.map((item) => {
                const mine = votes[item.id]
                const saved = has(item.id)
                return (
                  <li key={item.id} className="flex items-start gap-3">
                    <Avatar name={item.author_name} className="h-9 w-9 text-[18px]" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-baseline gap-2 font-print text-[16.5px] leading-6 text-graphite dark:text-paper">
                        <span className="truncate">{item.author_name}</span>
                        <span className="shrink-0 small-print">
                          {new Date(item.created_at).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })}
                        </span>
                      </p>
                      <div className="mt-0.5 text-[16px] leading-7 text-graphite-soft dark:text-paper/75">
                        <MathText>{item.body}</MathText>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Vote
                          icon={ThumbsUp}
                          count={item.likes}
                          on={mine === 1}
                          tint="!bg-highlight-green !text-graphite"
                          label={`${t('explain_like')}: ${item.author_name}`}
                          disabled={!user}
                          onClick={() => vote(item, 1)}
                        />
                        <Vote
                          icon={ThumbsDown}
                          count={item.dislikes}
                          on={mine === -1}
                          tint="!bg-highlight-pink !text-graphite"
                          label={`${t('explain_dislike')}: ${item.author_name}`}
                          disabled={!user}
                          onClick={() => vote(item, -1)}
                        />
                        <span className="ml-auto">
                          <SaveMark
                            saved={saved}
                            label={t(saved ? 'explain_savedExplanation' : 'explain_saveExplanation')}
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
                          />
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {user ? (
            <form onSubmit={post} className="grid gap-2">
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={3}
                maxLength={4000}
                aria-label={t('explain_title')}
                placeholder={t('explain_placeholder')}
                className="field"
              />
              <div className="flex items-center justify-between gap-3">
                {error ? (
                  <p role="alert" className="font-print text-[16px] bad">
                    {error}
                  </p>
                ) : (
                  <span className="truncate small-print">{username}</span>
                )}
                <button type="submit" disabled={busy} className="tap btn btn-sm btn-primary shrink-0">
                  {t(busy ? 'explain_posting' : 'explain_post')}
                </button>
              </div>
            </form>
          ) : (
            <Link to="/account" className="tap btn btn-sm btn-quiet justify-self-start">
              {t('explain_signIn')}
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

function SaveMark({ saved, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className="tap grid h-9 w-9 shrink-0 place-items-center rounded-lg text-graphite-muted hover:bg-highlight-yellow/50 hover:text-graphite dark:text-paper/60 dark:hover:bg-white/10 dark:hover:text-paper"
    >
      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current text-doodle-blue' : ''}`} aria-hidden="true" />
    </button>
  )
}

function Vote({ icon: Icon, count, on, tint, label, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`tap btn btn-sm btn-quiet tabular-nums ${on ? tint : ''}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {count}
    </button>
  )
}
