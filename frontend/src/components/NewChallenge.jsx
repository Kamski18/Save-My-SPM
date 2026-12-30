import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Swords, Target, Timer, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SUBJECTS, formLabel } from '../content/subjects'
import { useT, localized } from '../lib/i18n'
import { CATALOG } from 'virtual:content-catalog'
import { TRIALS, loadTrialPaper, trialSubjectName } from '../content/trials'
import { hasChapter, loadChapter } from '../lib/content'
import { createChallenge, useAccount } from '../lib/account'
import { errorText } from '../lib/said-error'
import { marksOf } from '../lib/scoring'
import { shuffleQuestions } from '../lib/quiz-choices'
import { setLabelIn, subjectId } from '../lib/subject-name'
import { trialTitle } from './trials/paper-header'
import BookCover from './ui/subject-art'

// A challenge no longer has to start from a result screen. Here the challenger
// picks the questions first — a practice chapter, a trial Paper 1, or an
// approved community paper — then the optional time limit, the score to aim for
// and who to send it to. Both players sit the same copied questions; whoever
// answers more correctly wins, and the tick lets the faster player take a tie.
const SOURCES = [
  { key: 'practice', label: 'nc_practice' },
  { key: 'trial', label: 'nc_trial' },
  { key: 'community', label: 'navCommunity' },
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
      label: `${trialSubjectName(trial.subject)} · ${trialTitle(trial)} · ${paper.name}`,
    })),
)

// A subject's questions are all in one language, and the picker has to say
// which: History and Economics are Bahasa Melayu, the DLP subjects are English.
// Two subjects can share a name (History Form 4 and Form 5), so the form is
// shown too.
const languageOf = (slug) => (CATALOG[slug]?.language === 'bm' ? 'bm' : 'en')

const subjectOption = (item, t, lang) =>
  `${localized(item.name, lang)}, ${formLabel(item.form, lang)} (${t(languageOf(item.slug) === 'bm' ? 'nc_questionsBm' : 'nc_questionsEn')})`

const isMcq = (question) =>
  Array.isArray(question?.choices) && question.choices.length > 1 && question.answer != null

function Field({ label, icon: Icon = null, className = '', children }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1 flex items-center gap-1.5 small-print">
        {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
        {label}
      </span>
      {children}
    </label>
  )
}

export default function NewChallenge({ onSent }) {
  const { t, lang } = useT()
  const { user } = useAccount()
  // A friend's Challenge button links here with ?with=username, form open.
  const [params] = useSearchParams()
  const [open, setOpen] = useState(() => params.has('with'))
  const [source, setSource] = useState('practice')
  const [subject, setSubject] = useState(ACTIVE[0]?.slug || '')
  const [chapter, setChapter] = useState('')
  const [paper, setPaper] = useState(PAPERS[0]?.value || '')
  const [community, setCommunity] = useState('')
  const [sets, setSets] = useState(null)
  const [questions, setQuestions] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [opponent, setOpponent] = useState(() => params.get('with') || '')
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
        if (loadFailure) setLoadError(t('nc_communityLoadFailed'))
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
            setLoadError(t('nc_chapterLoadFailed'))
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
              figure: question.figure,
              figures: question.figures,
              optionFigure: question.optionFigure,
              passage: data.passages?.find((item) => item.id === question.passage),
            })),
          ),
        )
        .catch(() => live && setLoadError('trial-load-failed'))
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
        setKey: `trial/${selectedPaper.trial.id}/${selectedPaper.paper.id}`,
        setLabel: `${trialSubjectName(selectedPaper.trial.subject)} · ${trialTitle(selectedPaper.trial)} · ${selectedPaper.paper.name}`,
      }
    }
    if (source === 'community' && selectedSet) {
      return { setKey: `community/${selectedSet.id}`, setLabel: selectedSet.title }
    }
    return {
      setKey: `practice/${subject}/${selectedChapter?.slug || ''}`,
      setLabel: `${subjectName} · ${selectedChapter?.title || 'Practice'}`,
    }
  }

  async function send(event) {
    event.preventDefault()
    setError('')
    setStatus('')
    if (!questions?.length) {
      setError(t('nc_pickSet'))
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
        // A trial paper keeps its printed order: its pictures are labelled A to D.
        questions: source === 'trial' ? questions : shuffleQuestions(questions, `challenge-${meta.setKey}-${Date.now()}`),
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
      setError(errorText(sendError, t))
    } finally {
      setBusy(false)
    }
  }

  // The subject whose book leads the form, whichever kind of set is picked.
  const cover =
    source === 'trial'
      ? subjectId(trialSubjectName(selectedPaper?.trial.subject))
      : source === 'community'
        ? SUBJECTS.find((item) => item.slug === selectedSet?.subject)?.name.en
        : subjectName

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => {
            setOpen(true)
            setError('')
          }}
          className="tap btn btn-primary"
        >
          <Swords className="h-4 w-4" aria-hidden="true" />
          {t('nc_send')}
        </button>
        {status && (
          <span role="status" className="inline-flex items-center gap-1.5 font-print text-[16.5px] good">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            {t('nc_sentTo', { name: status })}
          </span>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={send} aria-label={t('nc_send')} className="sheet max-w-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="group" aria-label={t('questionWord')}>
          {SOURCES.map((option) => (
            <button key={option.key} type="button" className="tap" onClick={() => setSource(option.key)} aria-pressed={source === option.key}>
              {t(option.label)}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label={t('close')} title={t('close')} className="tap btn btn-sm btn-quiet">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 flex gap-4">
        <BookCover mini name={cover} className="hidden w-20 self-start sm:block" />
        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
          {source === 'practice' ? (
            <>
              <Field label={t('community_subject')}>
                <select
                  value={subject}
                  onChange={(event) => {
                    setSubject(event.target.value)
                    setChapter('')
                  }}
                  className="field"
                >
                  {ACTIVE.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {subjectOption(item, t, lang)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t('community_chapter')}>
                <select value={selectedChapter?.slug || ''} onChange={(event) => setChapter(event.target.value)} className="field">
                  {chapters.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {(lang === 'ms' && item.titleBm) || item.title}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          ) : source === 'trial' ? (
            <Field label={t('community_paper1')} className="sm:col-span-2">
              <select value={selectedPaper?.value || ''} onChange={(event) => setPaper(event.target.value)} className="field">
                {PAPERS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {setLabelIn(item.label, lang, t('paperWord'))}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <Field label={t('nc_approvedPaper')} className="sm:col-span-2">
              <select
                value={selectedSet?.id || ''}
                onChange={(event) => setCommunity(event.target.value)}
                className="field"
                disabled={!approved.length}
              >
                {approved.length ? (
                  approved.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))
                ) : (
                  <option value="">{t('nc_noApproved')}</option>
                )}
              </select>
            </Field>
          )}
          <p role="status" className="small-print sm:col-span-2">
            {loadError ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                <span className="bad">{loadError === 'trial-load-failed' ? t('nc_trialLoadFailed') : loadError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLoadError('')
                    setAttempt((count) => count + 1)
                  }}
                  className="tap btn btn-sm btn-quiet"
                >
                  {t('tryAgain')}
                </button>
              </span>
            ) : source === 'community' && !approved.length ? null : questions === null && (source !== 'practice' || chapters.length) ? (
              t('nc_loading')
            ) : questions?.length ? (
              t('trials_questionsCount', { n: questions.length })
            ) : (
              t('nc_noMcq')
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_8rem]">
        <Field label={t('theirUsername')}>
          <input
            value={opponent}
            onChange={(event) => setOpponent(event.target.value)}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            required
            className="field"
          />
        </Field>
        <Field label={`${t('limit')} (${t('minutesShort')})`} icon={Timer}>
          <input
            type="number"
            min="1"
            max="120"
            inputMode="numeric"
            value={minutes}
            aria-label={t('timeLimitMinutes')}
            onChange={(event) => setMinutes(event.target.value)}
            className="field"
          />
        </Field>
        <Field label={t('targetMarks')} icon={Target}>
          <input
            type="number"
            min="1"
            max={total || undefined}
            inputMode="numeric"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            placeholder={total ? `/${total}` : ''}
            aria-label={t('nc_targetMarks')}
            className="field"
          />
        </Field>
      </div>

      <label className="mt-4 flex min-h-10 cursor-pointer items-center gap-2.5 font-print text-[16.5px] text-graphite dark:text-paper">
        <input type="checkbox" checked={byTime} onChange={(event) => setByTime(event.target.checked)} className="h-5 w-5 accent-school" />
        {t('countTimeToo')}
      </label>

      {error && (
        <p role="alert" className="mt-3 font-print text-[16px] bad">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy || !questions?.length} className="tap btn btn-primary mt-4">
        {t(busy ? 'sending' : 'sendChallenge')}
      </button>
    </form>
  )
}
