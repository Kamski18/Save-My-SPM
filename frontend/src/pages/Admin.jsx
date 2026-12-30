import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronDown, Trash2, X } from 'lucide-react'
import PeoplePanel from '../components/community/people-panel'
import ReportQueue from '../components/community/report-queue'
import PageHeader, { BackLink } from '../components/ui/page-header'
import { letterAt } from '../components/ui/question'
import { SUBJECTS } from '../content/subjects'
import { feedError } from '../lib/feed'
import { dateLocale, localized, useT } from '../lib/i18n'
import { send } from '../lib/send'
import { supabase } from '../lib/supabase'
import FinishDialog from '../components/trials/finish-dialog'
import MathText from '../components/MathText'

// Moderation queue. Reached only through a direct address: no link points here,
// and the route renders the ordinary 404 for anyone the database does not call
// an admin. The writes below would be refused by row-level security even if
// someone forced this page to render.
const CHIP =
  'tap inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-graphite/25 px-3.5 font-print text-[16px] text-graphite-soft aria-pressed:border-graphite aria-pressed:bg-highlight-yellow aria-pressed:text-graphite dark:border-paper/25 dark:text-paper/70 dark:aria-pressed:text-graphite sm:h-9'

const STATUS = {
  pending: { label: 'community_pending', className: '' },
  approved: { label: 'community_approvedState', className: '!bg-highlight-green !text-graphite' },
  rejected: { label: 'community_rejected', className: '!bg-highlight-pink !text-graphite' },
}

const subjectOf = (slug, lang) => {
  const subject = SUBJECTS.find((item) => item.slug === slug)
  return subject ? localized(subject.name, lang) : slug
}

const BUTTON = 'tap btn btn-sm btn-quiet max-sm:!h-11'

// One upload waiting for a decision: `size` says how long it is, and the
// children are what a reader would see.
function ReviewCard({ item, size, busy, onStatus, onDelete, children }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false)
  const status = STATUS[item.status] || STATUS.pending

  return (
    <article className="sheet p-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-56">
          <h3 className="break-words title-card">{item.title}</h3>
          <p className="mt-1 break-words small-print">
            {[subjectOf(item.subject, lang), item.chapter, size, item.author_name, new Date(item.created_at).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short', year: 'numeric' })]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <span className={`tag ${status.className}`}>{t(status.label)}</span>
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onStatus(item, 'approved')} disabled={busy || item.status === 'approved'} className="tap btn btn-sm btn-primary max-sm:!h-11">
          <Check className="h-4 w-4" aria-hidden="true" />
          {t('ad_approve')}
        </button>
        <button type="button" onClick={() => onStatus(item, 'rejected')} disabled={busy || item.status === 'rejected'} className={BUTTON}>
          <X className="h-4 w-4" aria-hidden="true" />
          {t('ad_reject')}
        </button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={BUTTON}>
          <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          {t(open ? 'ad_close' : 'ad_read')}
        </button>
        <button type="button" onClick={() => onDelete(item)} disabled={busy} className={`${BUTTON} btn-danger ml-auto`}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('delete')}
        </button>
      </div>

      {open && <div className="mt-4 border-t-2 border-rule pt-4 dark:border-rule-dark">{children}</div>}
    </article>
  )
}

function Questions({ questions }) {
  const { t } = useT()
  return (
    <ol className="grid gap-5">
      {questions.map((question, index) => (
        <li key={index} className="text-[16.5px] leading-7 text-graphite dark:text-paper">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums small-print">{index + 1}.</span>
            <div className="min-w-0 flex-1 break-words">
              <MathText>{question.q}</MathText>
            </div>
            <span className="shrink-0 small-print">{t('marksCount', { n: Number(question.marks) || 1 })}</span>
          </div>
          {Array.isArray(question.choices) && question.choices.length > 0 ? (
            <ul className="mt-2 grid gap-1">
              {question.choices.map((choice, choiceIndex) => {
                const isAnswer = choiceIndex === question.answer
                return (
                  <li key={choiceIndex} className={`flex items-start gap-2 rounded-lg px-3 py-1.5 ${isAnswer ? 'bg-highlight-green/60 dark:bg-highlight-green/15' : ''}`}>
                    <span className="font-semibold">{letterAt(choiceIndex)}</span>
                    <span className="min-w-0 flex-1 break-words">
                      <MathText>{choice}</MathText>
                    </span>
                    {isAnswer && <Check className="mt-1.5 h-4 w-4 shrink-0" role="img" aria-label={t('community_correct')} />}
                  </li>
                )
              })}
            </ul>
          ) : (
            question.model && (
              <div className="mt-2 break-words rounded-lg bg-highlight-green/40 px-3 py-2 dark:bg-highlight-green/10">
                <MathText>{question.model}</MathText>
              </div>
            )
          )}
        </li>
      ))}
    </ol>
  )
}

export default function Admin() {
  const [sets, setSets] = useState(null)
  const [notes, setNotes] = useState(null)
  // Reported posts open first when any are waiting, unless a tab was picked.
  const [picked, setKind] = useState('')
  const [filter, setFilter] = useState('pending')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(null)
  const { t } = useT()
  const [reports, setReports] = useState(null)
  const kind = picked || (reports > 0 ? 'feed' : 'papers')
  const countReports = useCallback((count) => setReports(count), [])

  useEffect(() => {
    let live = true
    Promise.all([
      supabase.from('community_sets').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('community_notes').select('*').order('created_at', { ascending: false }).limit(200),
    ]).then(([setsResult, notesResult]) => {
      if (!live) return
      const failure = setsResult.error || notesResult.error
      setError(failure ? (failure.code === 'PGRST205' ? 'ad_setup' : 'ad_loadFailed') : '')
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
    const { error: updateError } = await send(() => supabase.from(table).update({ status }).eq('id', item.id))
    setBusy(false)
    if (updateError) {
      setError(feedError(updateError, 'feed_failed'))
      return
    }
    apply((previous) => previous.map((row) => (row.id === item.id ? { ...row, status } : row)))
  }

  async function remove(item) {
    setBusy(true)
    setError('')
    const { error: deleteError } = await send(() => supabase.from(table).delete().eq('id', item.id))
    setBusy(false)
    if (deleteError) {
      setError(feedError(deleteError, 'feed_failed'))
      return
    }
    apply((previous) => previous.filter((row) => row.id !== item.id))
  }

  const shown = (rows || []).filter((item) => item.status === filter)

  return (
    <div className="page-in">
      <PageHeader title={t('st_moderation')} back={<BackLink to="/community">{t('navCommunity')}</BackLink>}>
        <p className="mt-3 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/75">{t('ad_lead')}</p>
      </PageHeader>

      <div className="page-container pb-14 pt-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('st_moderation')}>
          {[
            { key: 'papers', label: t('community_papers'), count: (sets || []).filter((item) => item.status === 'pending').length },
            { key: 'notes', label: t('ad_notes'), count: (notes || []).filter((item) => item.status === 'pending').length },
            { key: 'feed', label: t('cm_queue'), count: reports },
            { key: 'people', label: t('st_people') },
          ].map((option) => (
            <button key={option.key} type="button" onClick={() => setKind(option.key)} aria-pressed={kind === option.key} className={CHIP}>
              {option.label}
              {option.count > 0 && <span className="tabular-nums opacity-90">{option.count}</span>}
            </button>
          ))}
        </div>

        {/* Always mounted, so its count shows on the tab while papers are open. */}
        <div hidden={kind !== 'feed'}>
          <ReportQueue onCount={countReports} />
        </div>

        {kind === 'people' && <PeoplePanel />}

        <div hidden={kind === 'feed' || kind === 'people'}>
          <div className="seg mt-4" role="group" aria-label={t('ad_status')}>
            {Object.keys(STATUS).map((key) => (
              <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key} className="tap max-sm:!h-11">
                {t(STATUS[key].label)}
                <span className="tabular-nums opacity-90">{(rows || []).filter((item) => item.status === key).length}</span>
              </button>
            ))}
          </div>

          {error && (
            <p role="alert" className="mt-4 font-print text-[16px] bad">
              {t(error)}
            </p>
          )}

          <div className="mt-4 grid gap-3.5">
            {rows === null ? (
              <div className="h-24 animate-pulse rounded-2xl bg-graphite/5 motion-reduce:animate-none dark:bg-white/[0.04]" />
            ) : shown.length ? (
              shown.map((item) => {
                const questions = item.questions || []
                const total = questions.reduce((sum, question) => sum + (Number(question.marks) || 1), 0)
                const size =
                  kind === 'notes'
                    ? t('ad_letters', { n: String(item.body || '').length })
                    : `${t(questions.length === 1 ? 'questionCountOne' : 'trials_questionsCount', { n: questions.length })} · ${t('marksCount', { n: total })}`
                return (
                  <ReviewCard key={item.id} item={item} size={size} busy={busy} onStatus={setStatus} onDelete={setConfirming}>
                    {kind === 'notes' ? (
                      <div className="prose-spm max-w-none text-[16.5px] leading-7 text-graphite-soft dark:text-paper">
                        <MathText>{item.body}</MathText>
                      </div>
                    ) : (
                      <Questions questions={questions} />
                    )}
                  </ReviewCard>
                )
              })
            ) : (
              !error && <p className="title-card">{t(`ad_none_${filter}`)}</p>
            )}
          </div>
        </div>
      </div>

      <FinishDialog
        open={Boolean(confirming)}
        title={t(kind === 'notes' ? 'ad_deleteNote' : 'ad_deletePaper')}
        body={confirming ? t('ad_deleteBody', { title: confirming.title, name: confirming.author_name }) : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('keepIt')}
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
