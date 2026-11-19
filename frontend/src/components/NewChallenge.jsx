import { useEffect, useState } from 'react'
import { Swords, Timer, Target, ChevronDown, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SUBJECTS, formLabel } from '../content/subjects'
import { CATALOG } from 'virtual:content-catalog'
import { TRIALS, loadTrialPaper } from '../content/trials'
import { hasChapter, loadChapter } from '../lib/content'
import { createChallenge, useAccount } from '../lib/account'
import { marksOf } from '../lib/scoring'
import { shuffleQuestions } from '../lib/quiz-choices'

// A challenge no longer has to start from a result screen. Here the challenger
// picks the questions first — a practice chapter, a trial Paper 1, or an
// approved community paper — then the optional time limit, the score to aim for
// and who to send it to. Both players sit the same copied questions; whoever
// answers more correctly wins, and the tick lets the faster player take a tie.
const SOURCES = [
  { key: 'practice', label: 'Practice' },
  { key: 'trial', label: 'Trial paper' },
  { key: 'community', label: 'Community' },
]

const ACTIVE = SUBJECTS.filter((subject) => subject.active)

// One select entry per multiple-choice trial paper. A structured paper cannot be
// marked automatically, so it would make an unfair challenge.
const PAPERS = TRIALS.flatMap((trial) =>
  trial.papers
    .filter((paper) => paper.kind === 'mcq')
    .map((paper) => ({
      value: `${trial.id}::${paper.id}`,
      trial,
      paper,
      label: `${trial.subject} · ${trial.state} ${trial.year} · ${paper.name} (${paper.count} questions)`,
    })),
)

// A subject's questions are all in one language, and the picker has to say
// which: History and Economics are Bahasa Melayu, the DLP subjects are English.
// Two subjects can share a name (History Form 4 and Form 5), so the form is
// shown too.
const languageOf = (slug) =>
  CATALOG[slug]?.language === 'bm' ? 'Bahasa Melayu' : 'English'

// The DLP question banks are English only. The Malay version that exists for
// those subjects is the notes (every chapter carries a BM title, most topics a
// BM mirror of the body), so the picker says that instead of leaving a bare
// "English" that looks like half a choice.
const hasMalayNotes = (slug) =>
  CATALOG[slug]?.language !== 'bm' &&
  (CATALOG[slug]?.chapters || []).some((chapter) => chapter.titleBm)

const subjectOption = (item) =>
  [
    item.name.en,
    formLabel(item.form),
    `${languageOf(item.slug)} questions`,
    hasMalayNotes(item.slug) ? 'BM notes' : '',
  ]
    .filter(Boolean)
    .join(' · ')

const isMcq = (question) =>
  Array.isArray(question?.choices) && question.choices.length > 1 && question.answer != null

const INPUT =
  'mt-1 h-9 w-full border border-rule bg-surface-light px-2 text-[12px] text-graphite outline-none focus:border-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper'
const LABEL = 'text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45'

export default function NewChallenge({ onSent }) {
  const { user } = useAccount()
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState('practice')
  const [subject, setSubject] = useState(ACTIVE[0]?.slug || '')
  const [chapter, setChapter] = useState('')
  const [paper, setPaper] = useState(PAPERS[0]?.value || '')
  const [community, setCommunity] = useState('')
  const [sets, setSets] = useState(null)
  const [questions, setQuestions] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [opponent, setOpponent] = useState('')
  const [minutes, setMinutes] = useState('')
  const [target, setTarget] = useState('')
  const [byTime, setByTime] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Only offer chapters this build can actually load: the title list comes from
  // the authored files, the slices from the build, and they can drift.
  const catalogChapters = CATALOG[subject]?.chapters || []
  const chapters = catalogChapters.filter((item) => hasChapter(subject, item.slug))
  const subjectName = ACTIVE.find((item) => item.slug === subject)?.name.en || subject
  const selectedChapter = chapters.find((item) => item.slug === chapter) || chapters[0] || null
  const selectedPaper = PAPERS.find((item) => item.value === paper) || PAPERS[0] || null
  const approved = (sets || []).filter((item) => (item.questions || []).some(isMcq))
  const selectedSet = approved.find((item) => item.id === community) || approved[0] || null
  const total = (questions || []).reduce((sum, question) => sum + marksOf(question), 0)

  // Approved papers are only needed once that source is picked.
  useEffect(() => {
    if (!open || source !== 'community' || sets || !supabase) return undefined
    let live = true
    supabase
      .from('community_sets')
      .select('id,title,subject,chapter,questions')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error: loadFailure }) => {
        if (!live) return
        setSets(data || [])
        if (loadFailure) setLoadError('Community papers could not be loaded.')
      })
    return () => {
      live = false
    }
  }, [open, source, sets])

  // Resolve the picked set into the copy that goes into the challenge row.
  useEffect(() => {
    if (!open) return undefined
    let live = true
    setQuestions(null)
    setLoadError('')

    const done = (list) => {
      if (live) setQuestions(list.filter(isMcq))
    }

    if (source === 'practice') {
      const slug = chapter || selectedChapter?.slug
      if (!subject || !slug) return undefined
      // A chapter chunk that fails to fetch (a redeploy rolling under an open
      // tab, a flaky phone connection) usually works on the second ask, so the
      // reader never sees the failure unless it is really broken.
      const run = (retries) => {
        loadChapter(subject, slug)
          .then((data) => done(data?.questions || []))
          .catch((error) => {
            if (!live) return
            if (retries > 0) {
              setTimeout(() => live && run(retries - 1), 400)
              return
            }
            console.warn('[challenge] chapter load failed', subject, slug, error)
            setLoadError('That chapter could not be loaded.')
          })
      }
      run(1)
    } else if (source === 'trial') {
      if (!selectedPaper) return undefined
      loadTrialPaper(selectedPaper.trial.id, selectedPaper.paper.id)
        .then((data) =>
          done(
            (data?.questions || []).map((question) => ({
              q: question.stem,
              choices: question.choices,
              answer: question.answer,
              marks: question.marks,
            })),
          ),
        )
        .catch(() => live && setLoadError('That trial paper could not be loaded.'))
    } else {
      done(selectedSet?.questions || [])
    }

    return () => {
      live = false
    }
  }, [open, source, subject, chapter, selectedChapter?.slug, selectedPaper?.value, selectedSet?.id, attempt])

  if (!user) return null

  function label() {
    if (source === 'trial' && selectedPaper) {
      return {
        key: `trial/${selectedPaper.trial.id}/${selectedPaper.paper.id}`,
        label: `${selectedPaper.trial.subject} · ${selectedPaper.trial.state} ${selectedPaper.trial.year} · ${selectedPaper.paper.name}`,
      }
    }
    if (source === 'community' && selectedSet) {
      return { key: `community/${selectedSet.id}`, label: selectedSet.title }
    }
    return {
      key: `practice/${subject}/${selectedChapter?.slug || ''}`,
      label: `${subjectName} · ${selectedChapter?.title || 'Practice'}`,
    }
  }

  async function send(event) {
    event.preventDefault()
    setError('')
    setStatus('')
    if (!questions?.length) {
      setError('Pick a set with at least one multiple-choice question.')
      return
    }
    const meta = label()
    setBusy(true)
    try {
      await createChallenge({
        opponent,
        ...meta,
        // The chapter banks were authored with the correct option as A far more
        // often than chance (Chemistry and Economics almost always), so the
        // copied set is reordered here. The seed is fresh per send: both players
        // get the same arrangement, and a rematch is in a different order.
        questions: shuffleQuestions(questions, `challenge-${meta.key}-${Date.now()}`),
        minutes: Number(minutes) > 0 ? Number(minutes) : null,
        byTime,
        targetMarks: Number(target) > 0 ? Number(target) : null,
      })
      setStatus(opponent.trim().toLowerCase())
      setOpponent('')
      setTarget('')
      setMinutes('')
      setByTime(false)
      setOpen(false)
      onSent?.()
    } catch (sendError) {
      setError(sendError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="border border-rule bg-surface-light dark:border-rule-dark dark:bg-surface-dark">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <Swords className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite dark:text-paper">
            New challenge
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {status && !open && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <Check className="h-3 w-3" aria-hidden="true" />
              Sent to {status}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(!open)
              setError('')
            }}
            aria-expanded={open}
            className="tap inline-flex h-9 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            {open ? 'Close' : 'Send a challenge'}
          </button>
        </div>
      </div>

      {open && (
        <form onSubmit={send} className="border-t border-rule px-4 py-3 dark:border-rule-dark">
          <div className="flex flex-wrap gap-1.5">
            {SOURCES.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setSource(option.key)}
                aria-pressed={source === option.key}
                className={`tap rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  source === option.key
                    ? 'border-graphite bg-graphite text-paper dark:border-paper dark:bg-paper dark:text-graphite'
                    : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-3">
            {source === 'practice' ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block">
                  <span className={LABEL}>Subject</span>
                  <select
                    value={subject}
                    onChange={(event) => {
                      setSubject(event.target.value)
                      setChapter('')
                    }}
                    className={INPUT}
                  >
                    {ACTIVE.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {subjectOption(item)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className={LABEL}>Chapter</span>
                  <select
                    value={selectedChapter?.slug || ''}
                    onChange={(event) => setChapter(event.target.value)}
                    className={INPUT}
                  >
                    {chapters.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : source === 'trial' ? (
              <label className="block">
                <span className={LABEL}>Paper 1</span>
                <select value={selectedPaper?.value || ''} onChange={(event) => setPaper(event.target.value)} className={INPUT}>
                  {PAPERS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="block">
                <span className={LABEL}>Approved paper</span>
                <select
                  value={selectedSet?.id || ''}
                  onChange={(event) => setCommunity(event.target.value)}
                  className={INPUT}
                  disabled={!approved.length}
                >
                  {approved.length ? (
                    approved.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} · {(item.questions || []).filter(isMcq).length} questions
                      </option>
                    ))
                  ) : (
                    <option value="">No approved paper has multiple-choice questions yet</option>
                  )}
                </select>
              </label>
            )}
          </div>

          <p className="mt-2 text-[11px] text-graphite-muted dark:text-paper/45">
            {loadError ? (
              <span className="text-red-600 dark:text-red-400">
                {loadError}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setLoadError('')
                    setAttempt((count) => count + 1)
                  }}
                  className="font-semibold underline underline-offset-4"
                >
                  Try again
                </button>
              </span>
            ) : source === 'practice' && !chapters.length ? (
              `This build has no practice questions for ${subjectName} — pick another subject.`
            ) : questions === null ? (
              'Loading questions…'
            ) : source === 'community' && !approved.length ? (
              'Nothing approved yet — a paper shows up here once it is approved.'
            ) : questions.length ? (
              <>
                <span className="font-semibold text-graphite dark:text-paper">{questions.length}</span> multiple-choice
                questions · {total} marks
                {source === 'practice' ? (
                  <>
                    {' '}
                    · {languageOf(subject)} questions
                    {hasMalayNotes(subject) ? ' · notes also in Bahasa Melayu' : ''}
                  </>
                ) : null}
              </>
            ) : (
              'No multiple-choice questions in that set.'
            )}
          </p>

          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_7rem_7rem]">
            <label className="block">
              <span className={LABEL}>Their username</span>
              <input
                value={opponent}
                onChange={(event) => setOpponent(event.target.value)}
                autoCapitalize="none"
                spellCheck={false}
                required
                className={INPUT}
              />
            </label>
            <label className="block">
              <span className={`${LABEL} inline-flex items-center gap-1`}>
                <Timer className="h-2.5 w-2.5" aria-hidden="true" />
                Limit
              </span>
              <span className="mt-1 flex h-9 items-center border border-rule bg-surface-light px-2 focus-within:border-school dark:border-rule-dark dark:bg-surface-dark">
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
            <label className="block">
              <span className={`${LABEL} inline-flex items-center gap-1`}>
                <Target className="h-2.5 w-2.5" aria-hidden="true" />
                Target
              </span>
              <input
                type="number"
                min="1"
                max={total || undefined}
                inputMode="numeric"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder={`/${total || '—'}`}
                aria-label="Target marks"
                className={INPUT}
              />
            </label>
          </div>

          <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[11px] leading-5 text-graphite-soft dark:text-paper/60">
            <input
              type="checkbox"
              checked={byTime}
              onChange={(event) => setByTime(event.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-school"
            />
            <span>Count time too — a tie on correct answers goes to whoever finished faster.</span>
          </label>

          {error && (
            <p role="alert" className="mt-2 text-[11px] leading-5 text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !questions?.length}
            className="tap mt-3 inline-flex h-9 items-center border border-graphite bg-graphite px-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school disabled:opacity-50 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
          >
            {busy ? 'Sending…' : 'Send challenge'}
          </button>
        </form>
      )}
    </section>
  )
}
