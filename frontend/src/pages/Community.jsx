import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, ChevronDown, Eye, EyeOff, Plus, ShieldCheck, Swords, Trash2, Upload, X } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import Explained from '../components/community/explained'
import ExplanationThread from '../components/community/explanation-thread'
import Feed from '../components/community/feed'
import FriendsCard from '../components/community/friends-card'
import Leaderboard from '../components/community/leaderboard'
import ModerationNotice from '../components/community/moderation-notice'
import StreakCard from '../components/community/streak-card'
import { useModerator } from '../components/community/use-moderator'
import MathText from '../components/MathText'
import FinishDialog from '../components/trials/finish-dialog'
import PageHeader from '../components/ui/page-header'
import { Choice, letterAt } from '../components/ui/question'
import BookCover from '../components/ui/subject-art'
import { SUBJECTS, formLabel } from '../content/subjects'
import { useAccount } from '../lib/account'
import { useDraft } from '../lib/draft'
import { feedError } from '../lib/feed'
import { localized, useT } from '../lib/i18n'
import { send } from '../lib/send'
import { useRole } from '../lib/staff'
import { supabase } from '../lib/supabase'

const ACTIVE = SUBJECTS.filter((subject) => subject.active)

// Uploads store the subject's slug.
const metaOf = (slug) => SUBJECTS.find((subject) => subject.slug === slug)

function questionCount(t, count) {
  return t(count === 1 ? 'questionCountOne' : 'trials_questionsCount', { n: count })
}

function blankQuestion() {
  return { type: 'mcq', q: '', choices: ['', '', '', ''], answer: 0, model: '', marks: '1' }
}

function blankPaper() {
  return {
    subject: ACTIVE[0]?.slug || '',
    chapter: '',
    title: '',
    questions: [blankQuestion()],
  }
}

function blankNote() {
  return { subject: ACTIVE[0]?.slug || '', chapter: '', title: '', body: '' }
}

const BLANK_PAPER = blankPaper()
const BLANK_NOTE = blankNote()

function Field({ label, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block small-print">{label}</span>
      {children}
    </label>
  )
}

function FormNote({ error, status }) {
  if (error) return <p role="alert" className="font-print text-[16px] bad">{error}</p>
  if (status) {
    return (
      <p role="status" className="flex items-center gap-1.5 font-print text-[16px] good">
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
        {status}
      </p>
    )
  }
  return null
}

// Subject, chapter and title are the same for a paper and a note, so both
// forms share one set of controls.
function MetaFields({ value, onChange, placeholder }) {
  const { t, lang } = useT()
  const chapters = CATALOG[value.subject]?.chapters || []

  return (
    <div className="flex gap-4">
      <BookCover mini name={metaOf(value.subject)?.name.en} className="hidden w-20 self-start sm:block" />
      <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
        <Field label={t('community_subject')}>
          <select
            value={value.subject}
            onChange={(event) => onChange({ ...value, subject: event.target.value, chapter: '' })}
            className="field"
          >
            {ACTIVE.map((subject) => (
              <option key={subject.slug} value={subject.slug}>
                {localized(subject.name, lang)}, {formLabel(subject.form, lang)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('community_chapter')}>
          <select
            value={value.chapter}
            onChange={(event) => onChange({ ...value, chapter: event.target.value })}
            className="field"
          >
            <option value="">{t('community_chapterAny')}</option>
            {chapters.map((chapter) => (
              <option key={chapter.slug} value={chapter.title}>
                {(lang === 'ms' && chapter.titleBm) || chapter.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('community_titleLabel')} className="sm:col-span-2">
          <input
            value={value.title}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
            placeholder={placeholder}
            className="field"
          />
        </Field>
      </div>
    </div>
  )
}

// One question inside the paper being written. A question is either Paper 1
// (choices, any number from 2 to 6, all authored here) or Paper 2 (no choices,
// a model answer worth marks).
function QuestionEditor({ index, question, onChange, onRemove, canRemove }) {
  const { t } = useT()
  const mcq = question.type === 'mcq'

  function set(patch) {
    onChange({ ...question, ...patch })
  }

  function setChoice(choiceIndex, value) {
    const choices = [...question.choices]
    choices[choiceIndex] = value
    set({ choices })
  }

  function removeChoice(choiceIndex) {
    const choices = question.choices.filter((_, position) => position !== choiceIndex)
    const answer =
      question.answer === choiceIndex ? 0 : question.answer > choiceIndex ? question.answer - 1 : question.answer
    set({ choices, answer })
  }

  return (
    <li className="sheet-quiet grid gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="num num-lg">
          <span className="sr-only">{t('community_question')} </span>
          {index + 1}
        </span>
        <div className="seg" role="group" aria-label={t('community_question')}>
          {[
            { key: 'mcq', label: t('community_mcq') },
            { key: 'written', label: t('community_written') },
          ].map((option) => (
            <button key={option.key} type="button" className="tap" onClick={() => set({ type: option.key })} aria-pressed={question.type === option.key}>
              {option.label}
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 small-print">
          {t('community_marks')}
          <input
            type="number"
            min="1"
            max="20"
            value={question.marks}
            onChange={(event) => set({ marks: event.target.value })}
            className="field !w-16"
          />
        </label>
        {canRemove && (
          <button type="button" onClick={onRemove} aria-label={t('community_removeQuestion')} title={t('community_removeQuestion')} className="tap btn btn-sm btn-quiet btn-danger">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <textarea
        value={question.q}
        onChange={(event) => set({ q: event.target.value })}
        rows={3}
        aria-label={t('community_question')}
        placeholder={t('community_question')}
        className="field"
      />

      {mcq ? (
        <fieldset className="grid gap-2">
          <legend className="mb-1 small-print">{t('community_choices')}</legend>
          {question.choices.map((choice, choiceIndex) => {
            const letter = letterAt(choiceIndex)
            const correct = question.answer === choiceIndex
            return (
              <div key={choiceIndex} className="flex items-center gap-2">
                <label className="relative grid cursor-pointer place-items-center before:absolute before:-inset-2 before:content-['']">
                  <input
                    type="radio"
                    name={`correct-${index}`}
                    checked={correct}
                    onChange={() => set({ answer: choiceIndex })}
                    aria-label={`${t('community_correct')} ${letter}`}
                    className="peer sr-only"
                  />
                  <span className={`num peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${correct ? '!border-graphite !bg-highlight-green !text-graphite' : ''}`}>
                    {correct ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : letter}
                  </span>
                </label>
                <input
                  value={choice}
                  onChange={(event) => setChoice(choiceIndex, event.target.value)}
                  aria-label={t('community_choicePlaceholder', { letter })}
                  placeholder={t('community_choicePlaceholder', { letter })}
                  className="field min-w-0 flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeChoice(choiceIndex)}
                  disabled={question.choices.length <= 2}
                  aria-label={`${t('community_removeChoice')} ${letter}`}
                  className="tap grid h-10 w-8 shrink-0 place-items-center text-graphite-muted hover:text-doodle-red disabled:opacity-30 dark:text-paper/50"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )
          })}
          {question.choices.length < 6 && (
            <button type="button" onClick={() => set({ choices: [...question.choices, ''] })} className="tap btn btn-sm btn-quiet justify-self-start">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('community_addChoice')}
            </button>
          )}
        </fieldset>
      ) : (
        <textarea
          value={question.model}
          onChange={(event) => set({ model: event.target.value })}
          rows={3}
          aria-label={t('community_model')}
          placeholder={t('community_model')}
          className="field"
        />
      )}
    </li>
  )
}

// An upload as a closed book: its subject's cover, its title and who wrote it.
// Opening it shows what is inside.
function UploadCard({ item, tag, children }) {
  const { lang } = useT()
  const [open, setOpen] = useState(false)
  const meta = metaOf(item.subject)
  const name = meta ? localized(meta.name, lang) : item.subject

  return (
    <li className="sheet set-card min-w-0 break-words">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="tap-row flex w-full items-center gap-4 rounded-[16px] p-4 text-left"
      >
        <BookCover mini name={meta?.name.en} className="w-14" />
        <span className="min-w-0 flex-1">
          <span className="block title-card">{item.title}</span>
          <span className="mt-1.5 block truncate small-print">{item.chapter || name}</span>
          <span className="mt-0.5 block truncate small-print">{item.author_name}</span>
        </span>
        <span className="tag shrink-0">{tag}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="border-t-2 border-graphite/10 p-4 dark:border-paper/10 sm:p-5">{children}</div>}
    </li>
  )
}

function PaperQuestions({ item }) {
  const { t } = useT()
  const [shown, setShown] = useState(false)
  const questions = item.questions || []

  return (
    <>
      <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} className="tap btn btn-sm btn-quiet">
        {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        {t(shown ? 'community_hideAnswer' : 'community_showAnswer')}
      </button>

      <ol className="mt-5 space-y-8">
        {questions.map((question, index) => {
          const mcq = Array.isArray(question.choices) && question.choices.length > 0
          return (
            <li key={index}>
              <div className="flex items-start gap-3">
                <span className="num">{index + 1}</span>
                <div className="min-w-0 flex-1 pt-0.5 text-[17px] leading-7 text-graphite dark:text-paper">
                  <MathText>{question.q}</MathText>
                </div>
                <span className="shrink-0 pt-1 small-print">{t('marksCount', { n: Number(question.marks) || 1 })}</span>
              </div>

              {mcq ? (
                <div className="mt-3 grid grid-cols-1 gap-2">
                  {question.choices.map((choice, choiceIndex) => (
                    <Choice key={choiceIndex} index={choiceIndex} state={shown && choiceIndex === question.answer ? 'right' : undefined}>
                      <MathText>{choice}</MathText>
                    </Choice>
                  ))}
                </div>
              ) : (
                shown &&
                question.model && (
                  <div className="mt-3 rounded-2xl bg-highlight-green/40 p-4 text-[16px] leading-7 text-graphite dark:bg-highlight-green/10 dark:text-paper/85">
                    <MathText>{question.model}</MathText>
                  </div>
                )
              )}

              {/* Hidden with the answers: an explanation gives the answer away. */}
              {shown && (
                <ExplanationThread
                  setKey={`community/${item.id}`}
                  index={index}
                  question={question.q}
                  answer={mcq ? question.choices[question.answer] || '' : question.model || ''}
                  label={item.title}
                  href="/community"
                  subject={item.subject}
                />
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}

const STATUS = {
  approved: { label: 'community_approvedState', className: '!bg-highlight-green !text-graphite' },
  rejected: { label: 'community_rejected', className: '!bg-highlight-pink !text-graphite' },
  pending: { label: 'community_pending', className: '' },
}

export default function Community() {
  const { t } = useT()
  const { ready, user, username } = useAccount()
  const role = useRole()
  const [params, setParams] = useSearchParams()
  // Someone who came to ask something needs the box to write in, not this.
  const explained = params.get('show') === 'explanations' && !params.has('ask')
  const [approved, setApproved] = useState([])
  const [approvedNotes, setApprovedNotes] = useState([])
  const [mine, setMine] = useState([])
  const [form, setForm, forgetPaper] = useDraft('upload-paper', BLANK_PAPER)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [setupMissing, setSetupMissing] = useState(false)
  const [notesSetup, setNotesSetup] = useState(false)
  const [mineError, setMineError] = useState('')
  const [confirming, setConfirming] = useState(null)
  const [mode, setMode] = useDraft('upload-kind', 'paper')
  const [noteForm, setNoteForm, forgetNote] = useDraft('upload-note', BLANK_NOTE)
  const [noteStatus, setNoteStatus] = useState('')
  const [noteError, setNoteError] = useState('')
  const [noteBusy, setNoteBusy] = useState(false)
  const [uploading, setUploading] = useDraft('upload-open', false)
  const [view, setView] = useState('papers')
  const moderator = useModerator(mode === 'note' ? forgetNote : forgetPaper)

  async function loadApproved() {
    const [setsResult, notesResult] = await Promise.all([
      supabase
        .from('community_sets')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('community_notes')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(20),
    ])
    setSetupMissing(Boolean(setsResult.error))
    setApproved(setsResult.data || [])
    setNotesSetup(Boolean(notesResult.error))
    setApprovedNotes(notesResult.data || [])
  }

  useEffect(() => {
    if (!supabase) return
    loadApproved()
  }, [])

  useEffect(() => {
    if (!supabase || !user) {
      setMine([])
      return undefined
    }
    let live = true
    Promise.all([
      supabase
        .from('community_sets')
        .select('*')
        .eq('author', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('community_notes')
        .select('*')
        .eq('author', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
    ]).then(([setsResult, notesResult]) => {
      if (!live) return
      setMine(
        [
          ...(setsResult.data || []).map((row) => ({ ...row, kind: 'set' })),
          ...(notesResult.data || []).map((row) => ({ ...row, kind: 'note' })),
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
      )
    })
    return () => {
      live = false
    }
  }, [user, status, noteStatus])

  const allMcq = form.questions.every((question) => question.type === 'mcq')
  const allWritten = form.questions.every((question) => question.type === 'written')
  const paper = allMcq ? 'paper1' : allWritten ? 'paper2' : 'mixed'

  // A rejected paper is dead weight: only its author can remove it, and the
  // "delete own sets" policy is what actually enforces that.
  async function removeMine(item) {
    setMineError('')
    const table = item.kind === 'note' ? 'community_notes' : 'community_sets'
    const { error: deleteError } = await send(() => supabase.from(table).delete().eq('id', item.id))
    if (deleteError) {
      setMineError(t(feedError(deleteError)))
      return
    }
    setMine((previous) => previous.filter((row) => row.id !== item.id))
  }

  function setQuestion(index, next) {
    setForm({ ...form, questions: form.questions.map((question, position) => (position === index ? next : question)) })
  }

  // Whatever the notice was about, the words stay in the form.
  const sendNotice = (send) => (
    <ModerationNotice notice={moderator.notice} onEdit={moderator.clear} onAnyway={() => send(true)} anywayLabel={t('cm_modSendAnyway')} />
  )

  async function submit(sure = false) {
    setError('')
    setStatus('')
    const title = form.title.trim()
    if (title.length < 3) {
      setError(t('community_errTitle'))
      return
    }

    const cleaned = []
    for (const [index, question] of form.questions.entries()) {
      const prompt = question.q.trim()
      if (prompt.length < 10) {
        setError(t('community_errPrompt', { n: index + 1 }))
        return
      }
      const marks = Math.max(1, Number(question.marks) || 1)
      if (question.type === 'mcq') {
        const written = question.choices.map((choice) => choice.trim())
        const choices = written.filter(Boolean)
        if (choices.length < 2) {
          setError(t('community_errChoices', { n: index + 1 }))
          return
        }
        if (!written[question.answer]) {
          setError(t('community_errAnswer', { n: index + 1 }))
          return
        }
        cleaned.push({ q: prompt, choices, answer: written.slice(0, question.answer).filter(Boolean).length, marks })
      } else {
        const model = question.model.trim()
        if (!model) {
          setError(t('community_errModel', { n: index + 1 }))
          return
        }
        cleaned.push({ q: prompt, model, marks })
      }
    }

    setBusy(true)
    const words = cleaned.flatMap((question) => [question.q, ...(question.choices || []), question.model])
    if (!(await moderator.allows([title, ...words], { sure }))) {
      setBusy(false)
      return
    }
    const { error: insertError } = await send(() => supabase.from('community_sets').insert({
      author: user.id,
      author_name: username,
      subject: form.subject,
      chapter: form.chapter || null,
      title,
      paper,
      questions: cleaned,
    }))
    setBusy(false)

    if (insertError) {
      if (moderator.refused(insertError)) return
      // 42501 is the row-level security refusal, and the only insert condition
      // the form does not already guarantee is the daily allowance.
      setError(
        t(insertError.code === 'PGRST205' ? 'community_unavailable' : feedError(insertError, 'community_dailyLimit')),
      )
      return
    }
    setForm(blankPaper())
    setStatus(t('community_sent'))
  }

  async function submitNote(sure = false) {
    setNoteError('')
    setNoteStatus('')
    const title = noteForm.title.trim()
    if (title.length < 3) {
      setNoteError(t('community_errTitle'))
      return
    }
    const body = noteForm.body.trim()
    if (body.length < 40) {
      setNoteError(t('community_errNote'))
      return
    }

    setNoteBusy(true)
    if (!(await moderator.allows([title, body], { sure }))) {
      setNoteBusy(false)
      return
    }
    const { error: insertError } = await send(() => supabase.from('community_notes').insert({
      author: user.id,
      author_name: username,
      subject: noteForm.subject,
      chapter: noteForm.chapter || null,
      title,
      body,
    }))
    setNoteBusy(false)

    if (insertError) {
      if (moderator.refused(insertError)) return
      setNoteError(
        t(insertError.code === 'PGRST205' ? 'community_unavailable' : feedError(insertError, 'community_dailyLimit')),
      )
      return
    }
    setNoteForm(blankNote())
    setNoteStatus(t('community_noteSent'))
  }

  const header = (aside) => <PageHeader title={t('navCommunity')} aside={aside} />

  // Without keys the uploads cannot work, but the streak lives in this browser.
  if (!supabase) {
    return (
      <div className="page-in">
        {header(null)}
        <div className="page-container grid gap-5 pb-14 pt-6 lg:grid-cols-2 lg:items-start">
          <StreakCard />
          <FriendsCard />
        </div>
      </div>
    )
  }

  const views = [
    { key: 'papers', label: t('community_papers'), count: approved.length },
    { key: 'notes', label: t('community_kindNote'), count: approvedNotes.length },
    ...(user && mine.length ? [{ key: 'mine', label: t('community_mine'), count: mine.length }] : []),
  ]
  const missing = view === 'papers' ? setupMissing : view === 'notes' && notesSetup
  const empty = view === 'papers' ? !approved.length : view === 'notes' ? !approvedNotes.length : !mine.length

  return (
    <div className="page-in">
      {header(
        <div className="flex flex-wrap gap-2.5">
          <Link to="/challenges" className="tap btn btn-quiet">
            <Swords className="h-4 w-4" aria-hidden="true" />
            {t('challenges_overline')}
          </Link>
          {role && (
            <Link to="/admin" data-testid="to-admin" className="tap btn btn-quiet">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {t('st_moderation')}
            </Link>
          )}
          {ready && !user ? (
            <Link to="/account" className="tap btn btn-quiet">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {t('community_signInToUpload')}
            </Link>
          ) : (
            <button type="button" onClick={() => setUploading(!uploading)} aria-expanded={uploading} className="tap btn btn-quiet">
              {uploading ? <X className="h-4 w-4" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
              {t(uploading ? 'close' : 'community_upload')}
            </button>
          )}
        </div>,
      )}

      <div className="page-container space-y-10 pb-14 pt-6">
        {uploading && user && (
          <section aria-label={t('community_upload')} className="sheet max-w-3xl p-5">
            <div className="seg" role="group" aria-label={t('community_kind')}>
              {[
                { key: 'paper', label: t('community_kindPaper') },
                { key: 'note', label: t('community_kindNote') },
              ].map((option) => (
                <button key={option.key} type="button" className="tap" aria-pressed={mode === option.key}
                  onClick={() => {
                    setMode(option.key)
                    moderator.clear()
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {mode === 'paper' ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  submit()
                }}
                className="mt-5 grid gap-5">
                <MetaFields value={form} onChange={setForm} placeholder={t('community_titlePlaceholder')} />
                <ol className="grid gap-3">
                  {form.questions.map((question, index) => (
                    <QuestionEditor
                      key={index}
                      index={index}
                      question={question}
                      onChange={(next) => setQuestion(index, next)}
                      onRemove={() =>
                        setForm({
                          ...form,
                          questions: form.questions.filter((_, position) => position !== index),
                        })
                      }
                      canRemove={form.questions.length > 1}
                    />
                  ))}
                </ol>
                {sendNotice(submit)}
                <FormNote error={error} status={status} />
                <div className="flex flex-wrap justify-between gap-2.5">
                  {form.questions.length < 40 && (
                    <button type="button" onClick={() => setForm({ ...form, questions: [...form.questions, blankQuestion()] })} className="tap btn btn-quiet">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {t('community_addQuestion')}
                    </button>
                  )}
                  <button type="submit" disabled={busy} className="tap btn btn-primary">
                    {t(busy ? 'community_sending' : 'community_submit')}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  submitNote()
                }}
                className="mt-5 grid gap-5">
                <MetaFields value={noteForm} onChange={setNoteForm} placeholder={t('community_notePlaceholder')} />
                <Field label={t('community_noteBody')}>
                  <textarea
                    value={noteForm.body}
                    onChange={(event) => setNoteForm({ ...noteForm, body: event.target.value })}
                    rows={10}
                    className="field"
                  />
                </Field>
                {sendNotice(submitNote)}
                <FormNote error={noteError} status={noteStatus} />
                <button type="submit" disabled={noteBusy} className="tap btn btn-primary justify-self-end">
                  {t(noteBusy ? 'community_sending' : 'community_submit')}
                </button>
              </form>
            )}
          </section>
        )}

        {/* The feed is the page, with the explanations one tap away; streak, friends
            and the leaderboard sit beside it. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <div className="grid min-w-0 grid-cols-1 gap-5">
            <div className="seg justify-self-start" role="group" aria-label={t('navCommunity')}>
              {[
                { on: false, label: t('exp_posts') },
                { on: true, label: t('exp_title') },
              ].map((item) => (
                <button key={item.label} type="button" className="tap max-sm:!h-11" aria-pressed={explained === item.on} onClick={() => setParams(item.on ? { show: 'explanations' } : {}, { replace: true })}>
                  {item.label}
                </button>
              ))}
            </div>
            {explained ? <Explained /> : <Feed />}
          </div>
          <aside className="grid min-w-0 grid-cols-1 gap-5">
            <StreakCard userId={user?.id} />
            <FriendsCard />
            <Leaderboard />
          </aside>
        </div>

        <section aria-label={t('community_shelf')}>
          <div className="seg" role="group" aria-label={t('community_shelf')}>
            {views.map((item) => (
              <button key={item.key} type="button" className="tap" aria-pressed={view === item.key} onClick={() => setView(item.key)}>
                {item.label}
                <span className="tabular-nums opacity-60">{item.count}</span>
              </button>
            ))}
          </div>

          {missing || empty ? (
            <p className="mt-6 title-card">{t(missing ? 'community_unavailable' : 'community_empty')}</p>
          ) : (
            <ul className="mt-5 grid gap-3.5 lg:grid-cols-2 lg:items-start lg:gap-4">
              {view === 'papers' &&
                approved.map((item) => (
                  <UploadCard key={item.id} item={item} tag={questionCount(t, (item.questions || []).length)}>
                    <PaperQuestions item={item} />
                  </UploadCard>
                ))}
              {view === 'notes' &&
                approvedNotes.map((item) => (
                  <UploadCard key={item.id} item={item} tag={t('community_kindNote')}>
                    {/* Reader Markdown: MathText escapes it and renders its $...$ in
                        the browser, so a formula in an uploaded note shows as one. */}
                    <div className="prose-spm max-w-none text-[16.5px] leading-7 text-graphite-soft dark:text-paper">
                      <MathText>{item.body}</MathText>
                    </div>
                  </UploadCard>
                ))}
              {view === 'mine' &&
                mine.map((item) => {
                  const state = STATUS[item.status] || STATUS.pending
                  return (
                    <li key={item.id} className="sheet flex items-center gap-3 p-3">
                      <BookCover mini name={metaOf(item.subject)?.name.en} className="w-9" />
                      <span className="min-w-0 flex-1 truncate font-print text-[17.5px] text-graphite dark:text-paper">{item.title}</span>
                      <span className={`tag shrink-0 ${state.className}`}>{t(state.label)}</span>
                      {item.status === 'rejected' && (
                        <button
                          type="button"
                          onClick={() => setConfirming(item)}
                          aria-label={`${t('delete')} ${item.title}`}
                          title={t('delete')}
                          className="tap btn btn-sm btn-quiet btn-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </li>
                  )
                })}
            </ul>
          )}
          {mineError && <p role="alert" className="mt-3 font-print text-[16px] bad">{mineError}</p>}
        </section>
      </div>

      <FinishDialog
        open={Boolean(confirming)}
        title={t(confirming?.kind === 'note' ? 'community_deleteNoteTitle' : 'community_deletePaperTitle')}
        body={confirming ? t('community_deleteBody', { title: confirming.title }) : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('keepIt')}
        tone="danger"
        onCancel={() => setConfirming(null)}
        onConfirm={() => {
          const item = confirming
          setConfirming(null)
          if (item) removeMine(item)
        }}
      />
    </div>
  )
}
