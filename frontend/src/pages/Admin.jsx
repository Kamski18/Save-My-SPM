import { useEffect, useState } from 'react'
import { Check, X, Trash2, ChevronDown, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import SectionLabel from '../components/ui/section-label'
import FinishDialog from '../components/trials/finish-dialog'
import MathText from '../components/MathText'
import Markdown from '../components/Markdown'

// Moderation queue. Reached only through a direct address: no link points here,
// and the route renders the ordinary 404 for anyone the database does not call
// an admin. The writes below would be refused by row-level security even if
// someone forced this page to render.
const FILTERS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
]

const SETUP = 'The community tables are not in this Supabase project yet — run the SQL at the end of supabase/schema.sql.'

const CHIP = {
  pending: 'border-amber-500/40 text-amber-700 dark:border-amber-400/30 dark:text-amber-300',
  approved: 'border-emerald-500/30 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300',
  rejected: 'border-red-500/30 text-red-600 dark:border-red-400/30 dark:text-red-400',
}

function ReviewCard({ item, busy, onStatus, onDelete }) {
  const [open, setOpen] = useState(false)
  const questions = item.questions || []
  const total = questions.reduce((sum, question) => sum + (Number(question.marks) || 1), 0)

  return (
    <article className="set-card border border-rule bg-surface-light dark:border-rule-dark dark:bg-surface-dark">
      <header className="flex flex-wrap items-start justify-between gap-2 border-b border-rule px-4 py-3 dark:border-rule-dark">
        <div className="min-w-0">
          <h3 className="font-serif text-[1.05rem] leading-snug text-graphite dark:text-paper">{item.title}</h3>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/45">
            {item.subject}
            {item.chapter ? ` · ${item.chapter}` : ''} · {questions.length} question
            {questions.length === 1 ? '' : 's'} · {total} marks · {item.author_name} ·{' '}
            {new Date(item.created_at).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${CHIP[item.status] || ''}`}
        >
          {item.status}
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => onStatus(item, 'approved')}
          disabled={busy || item.status === 'approved'}
          className="tap inline-flex h-8 items-center gap-1.5 border border-emerald-600/40 bg-emerald-600 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
        >
          <Check className="h-3 w-3" aria-hidden="true" />
          Approve
        </button>
        <button
          type="button"
          onClick={() => onStatus(item, 'rejected')}
          disabled={busy || item.status === 'rejected'}
          className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:border-red-500/50 hover:text-red-600 disabled:opacity-40 dark:border-rule-dark dark:text-paper/45 dark:hover:text-red-400"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          Reject
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:text-paper"
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
          {open ? 'Hide' : 'Review'}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          title="Delete for good"
          disabled={busy}
          className="tap ml-auto inline-flex h-8 items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:text-red-600 disabled:opacity-40 dark:text-paper/45 dark:hover:text-red-400"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          Delete
        </button>
      </div>

      {open && (
        <div className="divide-y divide-rule border-t border-rule dark:divide-rule-dark dark:border-rule-dark">
          {questions.map((question, index) => (
            <div key={index} className="px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-semibold tabular-nums text-graphite-muted dark:text-paper/40">
                  {index + 1}.
                </span>
                <div className="min-w-0 flex-1 font-serif text-[1rem] leading-snug text-graphite dark:text-paper">
                  <MathText>{question.q}</MathText>
                </div>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40">
                  {Number(question.marks) || 1}m
                </span>
              </div>

              {Array.isArray(question.choices) && question.choices.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {question.choices.map((choice, choiceIndex) => {
                    const isAnswer = choiceIndex === question.answer
                    return (
                      <div
                        key={choiceIndex}
                        className={`flex items-start gap-2 border px-3 py-1.5 text-[13px] ${
                          isAnswer
                            ? 'border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200'
                            : 'border-rule/70 text-graphite-soft dark:border-rule-dark/70 dark:text-paper/65'
                        }`}
                      >
                        <span className="font-semibold">{String.fromCharCode(65 + choiceIndex)}</span>
                        <span className="min-w-0 flex-1">
                          <MathText>{choice}</MathText>
                        </span>
                        {isAnswer && <Check className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />}
                      </div>
                    )
                  })}
                </div>
              ) : (
                question.model && (
                  <div className="mt-2 border-l-2 border-emerald-500/40 bg-emerald-50/60 px-3 py-2 text-[13px] leading-6 text-graphite-soft dark:border-emerald-400/30 dark:bg-emerald-400/[0.07] dark:text-paper/70">
                    <MathText>{question.model}</MathText>
                  </div>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

function NoteReviewCard({ item, busy, onStatus, onDelete }) {
  const [open, setOpen] = useState(false)

  return (
    <article className="set-card border border-rule bg-surface-light dark:border-rule-dark dark:bg-surface-dark">
      <header className="flex flex-wrap items-start justify-between gap-2 border-b border-rule px-4 py-3 dark:border-rule-dark">
        <div className="min-w-0">
          <h3 className="font-serif text-[1.05rem] leading-snug text-graphite dark:text-paper">{item.title}</h3>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/45">
            {item.subject}
            {item.chapter ? ` · ${item.chapter}` : ''} · {item.body.length} characters · {item.author_name} ·{' '}
            {new Date(item.created_at).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${CHIP[item.status] || ''}`}
        >
          {item.status}
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => onStatus(item, 'approved')}
          disabled={busy || item.status === 'approved'}
          className="tap inline-flex h-8 items-center gap-1.5 border border-emerald-600/40 bg-emerald-600 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
        >
          <Check className="h-3 w-3" aria-hidden="true" />
          Approve
        </button>
        <button
          type="button"
          onClick={() => onStatus(item, 'rejected')}
          disabled={busy || item.status === 'rejected'}
          className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:border-red-500/50 hover:text-red-600 disabled:opacity-40 dark:border-rule-dark dark:text-paper/45 dark:hover:text-red-400"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          Reject
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:text-paper"
        >
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
          {open ? 'Hide' : 'Review'}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          title="Delete for good"
          disabled={busy}
          className="tap ml-auto inline-flex h-8 items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:text-red-600 disabled:opacity-40 dark:text-paper/45 dark:hover:text-red-400"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          Delete
        </button>
      </div>

      {open && (
        <div className="border-t border-rule px-4 py-3 dark:border-rule-dark">
          <Markdown className="prose-spm max-w-none text-[13px] leading-7 text-graphite-soft dark:text-paper/70">
            {item.body}
          </Markdown>
        </div>
      )}
    </article>
  )
}

export default function Admin() {
  const [sets, setSets] = useState(null)
  const [notes, setNotes] = useState(null)
  const [kind, setKind] = useState('papers')
  const [filter, setFilter] = useState('pending')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(null)

  useEffect(() => {
    let live = true
    Promise.all([
      supabase.from('community_sets').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('community_notes').select('*').order('created_at', { ascending: false }).limit(200),
    ]).then(([setsResult, notesResult]) => {
      if (!live) return
      const failure = setsResult.error || notesResult.error
      setError(failure ? (failure.code === 'PGRST205' ? SETUP : failure.message) : '')
      setSets(setsResult.data || [])
      setNotes(notesResult.data || [])
    })
    return () => {
      live = false
    }
  }, [])

  const table = kind === 'notes' ? 'community_notes' : 'community_sets'
  const rows = kind === 'notes' ? notes : sets
  const apply = kind === 'notes' ? setNotes : setSets

  async function setStatus(item, status) {
    setBusy(true)
    setError('')
    const { error: updateError } = await supabase.from(table).update({ status }).eq('id', item.id)
    setBusy(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    apply((previous) => previous.map((row) => (row.id === item.id ? { ...row, status } : row)))
  }

  async function remove(item) {
    setBusy(true)
    setError('')
    const { error: deleteError } = await supabase.from(table).delete().eq('id', item.id)
    setBusy(false)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    apply((previous) => previous.filter((row) => row.id !== item.id))
  }

  const shown = (rows || []).filter((item) => item.status === filter)

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero">
          <SectionLabel>Moderation</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            What readers sent in.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">
            Only approved papers and notes appear on the community page. Pending and rejected uploads stay invisible
            to everyone else, and only this account can see this queue.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Admin
          </p>
        </div>
      </header>

      <div className="page-container page-pad">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'papers', label: 'Papers' },
            { key: 'notes', label: 'Notes' },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setKind(option.key)}
              aria-pressed={kind === option.key}
              className={`tap rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                kind === option.key
                  ? 'border-school bg-school text-white'
                  : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {FILTERS.map((option) => {
            const count = (rows || []).filter((item) => item.status === option.key).length
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setFilter(option.key)}
                aria-pressed={filter === option.key}
                className={`tap rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  filter === option.key
                    ? 'border-graphite bg-graphite text-paper dark:border-paper dark:bg-paper dark:text-graphite'
                    : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
                }`}
              >
                {option.label} <span className="tabular-nums opacity-60">{count}</span>
              </button>
            )
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 border border-red-500/30 bg-red-50 px-3 py-2 text-[12px] leading-5 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="mt-4 space-y-3">
          {rows === null ? (
            <div className="h-24 animate-pulse border border-rule bg-surface-light/60 dark:border-rule-dark dark:bg-white/[0.03]" />
          ) : shown.length ? (
            shown.map((item) =>
              kind === 'notes' ? (
                <NoteReviewCard
                  key={item.id}
                  item={item}
                  busy={busy}
                  onStatus={setStatus}
                  onDelete={setConfirming}
                />
              ) : (
                <ReviewCard
                  key={item.id}
                  item={item}
                  busy={busy}
                  onStatus={setStatus}
                  onDelete={setConfirming}
                />
              ),
            )
          ) : (
            <p className="text-[13px] text-graphite-muted dark:text-paper/45">
              Nothing {filter} right now.
            </p>
          )}
        </div>
      </div>

      <FinishDialog
        open={Boolean(confirming)}
        overline={kind === 'notes' ? 'Delete note' : 'Delete paper'}
        title={kind === 'notes' ? 'Delete this note?' : 'Delete this paper?'}
        body={
          confirming
            ? `"${confirming.title}" by ${confirming.author_name} will be removed for good, for every reader. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep it"
        tone="danger"
        onCancel={() => setConfirming(null)}
        onConfirm={() => {
          const item = confirming
          setConfirming(null)
          if (item) remove(item)
        }}
      />
    </div>
  )
}
