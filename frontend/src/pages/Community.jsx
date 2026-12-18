import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Upload, Lock, Check, Clock, Plus, Trash2, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAccount } from '../lib/account'
import { SUBJECTS } from '../content/subjects'
import { CATALOG } from 'virtual:content-catalog'
import MathText from '../components/MathText'
import ExplanationThread from '../components/community/explanation-thread'
import Leaderboard from '../components/community/leaderboard'
import FinishDialog from '../components/trials/finish-dialog'
import SectionLabel from '../components/ui/section-label'
import NotConfigured from '../components/ui/not-configured'
import { PageDoodles } from '../components/ui/doodles'

// PostgREST answers a missing table with its own wording, which reads like a
// client bug. Say what is actually wrong.
const SETUP = 'The community tables are not in this Supabase project yet. Run the SQL at the end of supabase/schema.sql.'

const COPY = {
  overline: 'Community questions',
  title: 'Papers written by readers.',
  lead: 'Upload a whole paper at once (Paper 1 multiple-choice, Paper 2 written, or both) or send in notes you wrote yourself. Choices are yours to write, so a question is not limited to four options. Every upload is held for approval before it appears here.',
  formTitle: 'Upload a paper',
  subject: 'Subject',
  chapter: 'Chapter',
  chapterAny: 'Whole subject',
  titleLabel: 'Paper title',
  titleHint: 'How it appears in the list, e.g. "Form 4 · Chapter 2 set A".',
  question: 'Question',
  promptHint: 'Markdown and LaTeX allowed, exactly like the notes.',
  choices: 'Choices',
  addChoice: 'Add a choice',
  removeChoice: 'Remove',
  correct: 'Correct choice',
  model: 'Model answer',
  modelHint: 'What a full-mark answer looks like.',
  marks: 'Marks',
  submit: 'Send for approval',
  sending: 'Sending…',
  sent: 'Sent. The paper appears below once approved.',
  mine: 'My uploads',
  approved: 'Approved papers',
  empty: 'Nothing approved yet.',
  showAnswer: 'Show answers',
  hideAnswer: 'Hide answers',
  signInLead: 'Sign in to upload a paper.',
  pending: 'Pending',
  approvedState: 'Approved',
  rejected: 'Rejected',
  addQuestion: 'Add question',
  removeQuestion: 'Remove question',
  mcq: 'Multiple choice',
  written: 'Paper 2 · written',
  paper1: 'Paper 1',
  paper2: 'Paper 2',
  mixed: 'Paper 1 + 2',
  totalMarks: 'marks',
  questionWord: 'Question',
  kind: 'What are you uploading?',
  kindPaper: 'Question paper',
  kindNote: 'Notes',
  noteFormTitle: 'Upload notes',
  noteLead: 'A summary, a method or a set of formulas you wrote yourself. Markdown and LaTeX are allowed, exactly like the site notes.',
  noteTitleLabel: 'Note title',
  noteTitleHint: 'How it appears in the list, e.g. "Quadratics, the short way".',
  noteBody: 'Note',
  noteBodyHint: 'Markdown and LaTeX are allowed, so headings, lists, tables and $x^2$ all render.',
  noteSubmit: 'Send note for approval',
  noteSent: 'Sent. The note appears below once approved.',
  notesTitle: 'Notes from readers',
  notesEmpty: 'No notes approved yet.',
  noteWord: 'note',
  readNote: 'Read note',
  hideNote: 'Hide note',
}

const ACTIVE = SUBJECTS.filter((subject) => subject.active)

function questionCount(count) {
  return `${count} question${count === 1 ? '' : 's'}`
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

// Subject, chapter and title are the same for a paper and a note, so both
// forms share one set of controls.
function MetaFields({ value, onChange, titleLabel, titleHint, placeholder }) {
  const chapters = CATALOG[value.subject]?.chapters || []

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className={LABEL}>{COPY.subject}</span>
          <select
            value={value.subject}
            onChange={(event) => onChange({ ...value, subject: event.target.value, chapter: '' })}
            className={`mt-1 ${INPUT}`}
          >
            {ACTIVE.map((subject) => (
              <option key={subject.slug} value={subject.slug}>
                {subject.name.en}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={LABEL}>{COPY.chapter}</span>
          <select
            value={value.chapter}
            onChange={(event) => onChange({ ...value, chapter: event.target.value })}
            className={`mt-1 ${INPUT}`}
          >
            <option value="">{COPY.chapterAny}</option>
            {chapters.map((chapter) => (
              <option key={chapter.slug} value={chapter.title}>
                {chapter.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className={LABEL}>{titleLabel}</span>
        <input
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
          placeholder={placeholder}
          className={`mt-1 ${INPUT}`}
        />
        <span className="mt-1 block text-[13.5px] text-graphite-muted dark:text-paper/40">{titleHint}</span>
      </label>
    </>
  )
}

const INPUT =
  'h-9 w-full border border-rule bg-surface-light px-2 text-[14.5px] text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper'
const LABEL = 'text-[13.5px] font-print text-graphite-muted dark:text-paper/45'
const AREA =
  'w-full border border-rule bg-surface-light px-2 py-1.5 text-[14.5px] leading-5 text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper'

// One question inside the paper being written. A question is either Paper 1
// (choices, any number from 2 to 6, all authored here) or Paper 2 (no choices,
// a model answer worth marks).
function QuestionEditor({ index, question, onChange, onRemove, canRemove }) {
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
    <div className="border border-rule bg-paper/50 p-3 dark:border-rule-dark dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
          {COPY.questionWord} {index + 1}
          <span className="inline-flex overflow-hidden rounded-full border border-rule dark:border-rule-dark">
            {[
              { key: 'mcq', label: COPY.mcq },
              { key: 'written', label: COPY.written },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => set({ type: option.key })}
                aria-pressed={question.type === option.key}
                className={`whitespace-nowrap px-2 py-0.5 text-[13.5px] font-print transition-colors ${
                  question.type === option.key
                    ? 'bg-graphite text-paper dark:bg-paper dark:text-graphite'
                    : 'text-graphite-muted hover:text-graphite dark:text-paper/45 dark:hover:text-paper'
                }`}
              >
                {option.label}
              </button>
            ))}
          </span>
        </span>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 text-[14.5px] font-print text-graphite-muted transition-colors hover:text-red-600 dark:text-paper/45 dark:hover:text-red-400"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            {COPY.removeQuestion}
          </button>
        )}
      </div>

      <label className="mt-2 block">
        <span className={LABEL}>{COPY.question}</span>
        <textarea
          value={question.q}
          onChange={(event) => set({ q: event.target.value })}
          rows={3}
          className={`mt-1 ${AREA}`}
        />
        <span className="mt-1 block text-[13.5px] text-graphite-muted dark:text-paper/40">{COPY.promptHint}</span>
      </label>

      {mcq ? (
        <fieldset className="mt-2">
          <legend className={LABEL}>{COPY.choices}</legend>
          <div className="mt-1 space-y-1.5">
            {question.choices.map((choice, choiceIndex) => (
              <div key={choiceIndex} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${index}`}
                  checked={question.answer === choiceIndex}
                  onChange={() => set({ answer: choiceIndex })}
                  aria-label={`${COPY.correct} ${String.fromCharCode(65 + choiceIndex)}`}
                  className="h-3.5 w-3.5 shrink-0 accent-school"
                />
                <input
                  value={choice}
                  onChange={(event) => setChoice(choiceIndex, event.target.value)}
                  placeholder={`Choice ${String.fromCharCode(65 + choiceIndex)}`}
                  className="h-8 min-w-0 flex-1 border border-rule bg-surface-light px-2 text-[14.5px] text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
                />
                <button
                  type="button"
                  onClick={() => removeChoice(choiceIndex)}
                  disabled={question.choices.length <= 2}
                  aria-label={`${COPY.removeChoice} choice ${String.fromCharCode(65 + choiceIndex)}`}
                  className="grid h-7 w-7 shrink-0 place-items-center border border-rule text-graphite-muted transition-colors hover:border-red-500/50 hover:text-red-600 disabled:opacity-30 dark:border-rule-dark dark:text-paper/45 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          {question.choices.length < 6 && (
            <button
              type="button"
              onClick={() => set({ choices: [...question.choices, ''] })}
              className="mt-1.5 inline-flex items-center gap-1 text-[14.5px] font-print text-school transition-colors hover:underline dark:text-school-light"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              {COPY.addChoice}
            </button>
          )}
        </fieldset>
      ) : (
        <label className="mt-2 block">
          <span className={LABEL}>{COPY.model}</span>
          <textarea
            value={question.model}
            onChange={(event) => set({ model: event.target.value })}
            rows={3}
            className={`mt-1 ${AREA}`}
          />
          <span className="mt-1 block text-[13.5px] text-graphite-muted dark:text-paper/40">{COPY.modelHint}</span>
        </label>
      )}

      <label className="mt-2 flex items-center gap-2">
        <span className={LABEL}>{COPY.marks}</span>
        <input
          type="number"
          min="1"
          max="20"
          value={question.marks}
          onChange={(event) => set({ marks: event.target.value })}
          className="h-8 w-14 border border-rule bg-surface-light px-2 text-[14.5px] text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
        />
      </label>
    </div>
  )
}

function NoteCard({ item }) {
  const [open, setOpen] = useState(false)

  return (
    <article className="set-card border border-rule bg-surface-light dark:border-rule-dark dark:bg-surface-dark">
      <header className="flex flex-wrap items-start justify-between gap-2 border-b border-rule px-4 py-3 dark:border-rule-dark">
        <div className="min-w-0">
          <h3 className="font-serif text-[1.2rem] leading-snug text-graphite dark:text-paper">{item.title}</h3>
          <p className="mt-1 text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
            {item.subject}
            {item.chapter ? ` · ${item.chapter}` : ''} · {COPY.noteWord}
          </p>
        </div>
        <span className="shrink-0 text-[14.5px] font-print text-graphite-muted dark:text-paper/40">
          {item.author_name}
        </span>
      </header>

      {open && (
        <div className="border-b border-rule px-4 py-3 dark:border-rule-dark">
          {/* Reader Markdown: MathText escapes it and renders its $...$ in the
              browser, so a formula in an uploaded note shows as a formula. */}
          <div className="prose-spm max-w-none text-[16.5px] leading-7 text-graphite-soft dark:text-paper">
            <MathText>{item.body}</MathText>
          </div>
        </div>
      )}

      <footer className="flex items-center justify-between gap-3 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-school underline-offset-4 hover:underline dark:text-school-light"
        >
          {open ? <EyeOff className="h-3 w-3" aria-hidden="true" /> : <Eye className="h-3 w-3" aria-hidden="true" />}
          {open ? COPY.hideNote : COPY.readNote}
        </button>
        <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/35">
          {new Date(item.created_at).toLocaleDateString()}
        </span>
      </footer>
    </article>
  )
}

function SetCard({ item }) {
  const [open, setOpen] = useState(false)
  const questions = item.questions || []
  const total = questions.reduce((sum, question) => sum + (Number(question.marks) || 1), 0)

  return (
    <article className="set-card border border-rule bg-surface-light dark:border-rule-dark dark:bg-surface-dark">
      <header className="flex flex-wrap items-start justify-between gap-2 border-b border-rule px-4 py-3 dark:border-rule-dark">
        <div className="min-w-0">
          <h3 className="font-serif text-[1.2rem] leading-snug text-graphite dark:text-paper">{item.title}</h3>
          <p className="mt-1 text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
            {item.subject}
            {item.chapter ? ` · ${item.chapter}` : ''} · {questionCount(questions.length)} · {total} {COPY.totalMarks}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="border border-rule px-2 py-0.5 text-[13.5px] font-print text-graphite-muted dark:border-rule-dark dark:text-paper/45">
            {COPY[item.paper] || item.paper}
          </span>
          <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/40">
            {item.author_name}
          </span>
        </div>
      </header>

      <div className="divide-y divide-rule dark:divide-rule-dark">
        {questions.map((question, index) => (
          <div key={index} className="px-4 py-3">
            <div className="flex items-baseline gap-2">
              <span className="text-[13.5px] font-semibold tabular-nums text-graphite-muted dark:text-paper/40">
                {index + 1}.
              </span>
              <div className="min-w-0 flex-1 font-serif text-[1.15rem] leading-snug text-graphite dark:text-paper">
                <MathText>{question.q}</MathText>
              </div>
              <span className="shrink-0 text-[14.5px] font-print text-graphite-muted dark:text-paper/40">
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
                      className={`flex items-start gap-2 border px-3 py-1.5 text-[15.5px] transition-colors ${
                        open && isAnswer
                          ? 'border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200'
                          : 'border-rule/70 text-graphite-soft dark:border-rule-dark/70 dark:text-paper/65'
                      }`}
                    >
                      <span className="font-semibold">{String.fromCharCode(65 + choiceIndex)}</span>
                      <span className="min-w-0 flex-1">
                        <MathText>{choice}</MathText>
                      </span>
                      {open && isAnswer && <Check className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />}
                    </div>
                  )
                })}
              </div>
                          ) : (
                open &&
                question.model && (
                  <div className="mt-2 border-l-2 border-emerald-500/40 bg-emerald-50/60 px-3 py-2 text-[15.5px] leading-6 text-graphite-soft dark:border-emerald-400/30 dark:bg-emerald-400/[0.07] dark:text-paper/70">
                    <MathText>{question.model}</MathText>
                  </div>
                )
              )}

              {/* Hidden with the answers: an explanation gives the answer away. */}
              {open && (
                <ExplanationThread
                  setKey={`community/${item.id}`}
                  index={index}
                  question={question.q}
                  answer={
                    Array.isArray(question.choices)
                      ? question.choices[question.answer] || ''
                      : question.model || ''
                  }
                  label={item.title}
                  href="/community"
                  subject={item.subject}
                />
              )}
            </div>
          ))}
      </div>

      <footer className="flex items-center justify-between gap-3 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-school underline-offset-4 hover:underline dark:text-school-light"
        >
          {open ? <EyeOff className="h-3 w-3" aria-hidden="true" /> : <Eye className="h-3 w-3" aria-hidden="true" />}
          {open ? COPY.hideAnswer : COPY.showAnswer}
        </button>
        <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/35">
          {new Date(item.created_at).toLocaleDateString()}
        </span>
      </footer>
    </article>
  )
}

export default function Community() {
  const { ready, user, username } = useAccount()
  const [approved, setApproved] = useState([])
  const [approvedNotes, setApprovedNotes] = useState([])
  const [mine, setMine] = useState([])
  const [form, setForm] = useState(blankPaper)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [setupMissing, setSetupMissing] = useState(false)
  const [notesSetup, setNotesSetup] = useState(false)
  const [mineError, setMineError] = useState('')
  const [confirming, setConfirming] = useState(null)
  const [mode, setMode] = useState('paper')
  const [noteForm, setNoteForm] = useState(blankNote)
  const [noteStatus, setNoteStatus] = useState('')
  const [noteError, setNoteError] = useState('')
  const [noteBusy, setNoteBusy] = useState(false)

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
    const { error: deleteError } = await supabase.from(table).delete().eq('id', item.id)
    if (deleteError) {
      setMineError(deleteError.message)
      return
    }
    setMine((previous) => previous.filter((row) => row.id !== item.id))
  }

  function setQuestion(index, next) {
    setForm({ ...form, questions: form.questions.map((question, position) => (position === index ? next : question)) })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const title = form.title.trim()
    if (title.length < 3) {
      setError('Give the paper a title of at least 3 characters.')
      return
    }

    const cleaned = []
    for (const [index, question] of form.questions.entries()) {
      const prompt = question.q.trim()
      if (prompt.length < 10) {
        setError(`Question ${index + 1} needs at least 10 characters.`)
        return
      }
      const marks = Math.max(1, Number(question.marks) || 1)
      if (question.type === 'mcq') {
        const choices = question.choices.map((choice) => choice.trim()).filter(Boolean)
        if (choices.length < 2) {
          setError(`Question ${index + 1} needs at least two choices.`)
          return
        }
        if (!choices[question.answer]) {
          setError(`Pick the correct choice for question ${index + 1}.`)
          return
        }
        cleaned.push({ q: prompt, choices, answer: question.answer, marks })
      } else {
        const model = question.model.trim()
        if (!model) {
          setError(`Question ${index + 1} needs a model answer.`)
          return
        }
        cleaned.push({ q: prompt, model, marks })
      }
    }

    setBusy(true)
    const { error: insertError } = await supabase.from('community_sets').insert({
      author: user.id,
      author_name: username,
      subject: form.subject,
      chapter: form.chapter || null,
      title,
      paper,
      questions: cleaned,
    })
    setBusy(false)

    if (insertError) {
      // 42501 is the row-level security refusal, and the only insert condition
      // the form does not already guarantee is the daily allowance.
      setError(
        insertError.code === 'PGRST205'
          ? SETUP
          : insertError.code === '42501'
            ? 'That is today\u2019s upload limit \u2014 try again tomorrow.'
            : insertError.message,
      )
      return
    }
    setForm(blankPaper())
    setStatus(COPY.sent)
  }

  async function submitNote(event) {
    event.preventDefault()
    setNoteError('')
    const title = noteForm.title.trim()
    if (title.length < 3) {
      setNoteError('Give the note a title of at least 3 characters.')
      return
    }
    const body = noteForm.body.trim()
    if (body.length < 40) {
      setNoteError('Write at least 40 characters of note.')
      return
    }

    setNoteBusy(true)
    const { error: insertError } = await supabase.from('community_notes').insert({
      author: user.id,
      author_name: username,
      subject: noteForm.subject,
      chapter: noteForm.chapter || null,
      title,
      body,
    })
    setNoteBusy(false)

    if (insertError) {
      setNoteError(
        insertError.code === 'PGRST205'
          ? SETUP
          : insertError.code === '42501'
            ? 'That is today\u2019s upload limit \u2014 try again tomorrow.'
            : insertError.message,
      )
      return
    }
    setNoteForm(blankNote())
    setNoteStatus(COPY.noteSent)
  }

  if (!supabase) {
    return (
      <NotConfigured
        overline={COPY.overline}
        title="Accounts are not set up on this build."
        lead="Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env, then run the SQL in supabase/schema.sql."
      />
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

      <div className="page-container page-pad grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start">
        <div>
          <Leaderboard />

          <div className="mt-9 border-b border-rule pb-2 dark:border-rule-dark">
            <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
              {COPY.approved}
            </h2>
          </div>
          <div className="mt-3 space-y-3">
            {setupMissing ? (
              <p className="border border-red-500/30 bg-red-50 px-3 py-2 text-[14.5px] leading-5 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300">
                {SETUP}
              </p>
            ) : approved.length ? (
              approved.map((item) => <SetCard key={item.id} item={item} />)
            ) : (
              <p className="text-[15.5px] text-graphite-muted dark:text-paper/45">{COPY.empty}</p>
            )}
          </div>

          <div className="mt-9 border-b border-rule pb-2 dark:border-rule-dark">
            <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
              {COPY.notesTitle}
            </h2>
          </div>
          <div className="mt-3 space-y-3">
            {notesSetup ? (
              <p className="border border-red-500/30 bg-red-50 px-3 py-2 text-[14.5px] leading-5 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300">
                {SETUP}
              </p>
            ) : approvedNotes.length ? (
              approvedNotes.map((item) => <NoteCard key={item.id} item={item} />)
            ) : (
              <p className="text-[15.5px] text-graphite-muted dark:text-paper/45">{COPY.notesEmpty}</p>
            )}
          </div>

          {user && mine.length > 0 && (
            <section className="mt-9">
              <div className="border-b border-rule pb-2 dark:border-rule-dark">
                <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
                  {COPY.mine}
                </h2>
              </div>
              <div className="mt-3 space-y-2">
                {mine.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 border border-rule bg-surface-light p-3 dark:border-rule-dark dark:bg-surface-dark"
                  >
                    <span className="min-w-0 flex-1 truncate text-[14.5px] text-graphite-soft dark:text-paper/60">
                      {item.title} ·{' '}
                      {item.kind === 'note' ? COPY.noteWord : `${(item.questions || []).length} questions`}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[13.5px] font-print ${
                          item.status === 'approved'
                            ? 'border-emerald-500/30 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300'
                            : 'border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45'
                        }`}
                      >
                        {item.status === 'approved' ? (
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {item.status === 'approved' ? COPY.approvedState : item.status === 'rejected' ? COPY.rejected : COPY.pending}
                      </span>
                      {item.status === 'rejected' && (
                        <button
                          type="button"
                          onClick={() => setConfirming(item)}
                          className="tap inline-flex h-6 items-center gap-1 border border-rule px-1.5 text-[13.5px] font-print text-graphite-muted transition-colors hover:border-red-500/50 hover:text-red-600 dark:border-rule-dark dark:text-paper/45 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </span>
                  </div>
                ))}
                {mineError && (
                  <p role="alert" className="text-[13.5px] leading-5 text-red-600 dark:text-red-400">
                    {mineError}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="border border-rule bg-surface-light p-5 dark:border-rule-dark dark:bg-surface-dark">
          <div className="flex items-center gap-2">
            <Upload className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
            <h2 className="text-[14.5px] font-print text-graphite dark:text-paper">
              {mode === 'paper' ? COPY.formTitle : COPY.noteFormTitle}
            </h2>
          </div>

          {ready && !user ? (
            <div className="mt-4">
              <p className="text-[14.5px] leading-6 text-graphite-soft dark:text-paper/60">{COPY.signInLead}</p>
              <Link
                to="/account"
                className="tap mt-3 inline-flex h-9 items-center gap-2 border border-graphite bg-graphite px-3 text-[13.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <div
                role="group"
                aria-label={COPY.kind}
                className="mt-4 grid grid-cols-2 gap-0.5 border border-rule p-0.5 dark:border-rule-dark"
              >
                {[
                  { key: 'paper', label: COPY.kindPaper },
                  { key: 'note', label: COPY.kindNote },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={mode === option.key}
                    onClick={() => setMode(option.key)}
                    className={`tap h-8 text-[14.5px] font-print transition-colors ${
                      mode === option.key
                        ? 'bg-graphite text-paper dark:bg-paper dark:text-graphite'
                        : 'text-graphite-muted hover:text-graphite dark:text-paper/45 dark:hover:text-paper'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {mode === 'paper' ? (
              <form onSubmit={submit} className="mt-3 space-y-3">
                <MetaFields
                  value={form}
                  onChange={setForm}
                  titleLabel={COPY.titleLabel}
                  titleHint={COPY.titleHint}
                  placeholder="Form 4 · Chapter 2 set A"
                />

              <div className="flex items-center justify-between gap-2 border-t border-rule pt-3 dark:border-rule-dark">
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
                  {COPY[paper]} · {questionCount(form.questions.length)}
                </span>
              </div>

              <div className="space-y-2">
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
              </div>

              {form.questions.length < 40 && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, questions: [...form.questions, blankQuestion()] })}
                  className="tap inline-flex h-9 w-full items-center justify-center gap-1.5 border border-dashed border-rule text-[14.5px] font-print text-graphite-muted transition-colors hover:border-school hover:text-school dark:border-rule-dark dark:text-paper/45 dark:hover:border-school-light dark:hover:text-school-light"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  {COPY.addQuestion}
                </button>
              )}

              {error && (
                <p role="alert" className="text-[13.5px] leading-5 text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
              {status && (
                <p className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {status}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="tap inline-flex h-9 w-full items-center justify-center border border-graphite bg-graphite px-4 text-[15.5px] font-print text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
              >
                {busy ? COPY.sending : COPY.submit}
              </button>
              </form>
              ) : (
                <form onSubmit={submitNote} className="mt-3 space-y-3">
                  <MetaFields
                    value={noteForm}
                    onChange={setNoteForm}
                    titleLabel={COPY.noteTitleLabel}
                    titleHint={COPY.noteTitleHint}
                    placeholder="Quadratics, the short way"
                  />
                  <p className="text-[13.5px] leading-5 text-graphite-soft dark:text-paper/55">{COPY.noteLead}</p>
                  <label className="block">
                    <span className={LABEL}>{COPY.noteBody}</span>
                    <textarea
                      value={noteForm.body}
                      onChange={(event) => setNoteForm({ ...noteForm, body: event.target.value })}
                      rows={10}
                      className={`mt-1 ${AREA}`}
                    />
                    <span className="mt-1 block text-[13.5px] text-graphite-muted dark:text-paper/40">{COPY.noteBodyHint}</span>
                  </label>
                  {noteError && (
                    <p role="alert" className="text-[13.5px] leading-5 text-red-600 dark:text-red-400">
                      {noteError}
                    </p>
                  )}
                  {noteStatus && (
                    <p className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {noteStatus}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={noteBusy}
                    className="tap inline-flex h-9 w-full items-center justify-center border border-graphite bg-graphite px-4 text-[15.5px] font-print text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                  >
                    {noteBusy ? COPY.sending : COPY.noteSubmit}
                  </button>
                </form>
              )}
            </>
          )}
        </aside>
      </div>

      <FinishDialog
        open={Boolean(confirming)}
        overline={confirming?.kind === 'note' ? 'Delete note' : 'Delete upload'}
        title={confirming?.kind === 'note' ? 'Delete this note?' : 'Delete this paper?'}
        body={
          confirming
            ? confirming.kind === 'note'
              ? `"${confirming.title}" will be removed for good. This cannot be undone.`
              : `"${confirming.title}" and its ${(confirming.questions || []).length} question${
                  (confirming.questions || []).length === 1 ? '' : 's'
                } will be removed for good. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep it"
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
