import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import FinishDialog from './finish-dialog'
import FlagButton from './flag-button'
import McqResults from './mcq-results'
import { PaperBar, PaperNav } from './paper-bars'
import { useClock } from './paper-clock'
import { KEEP_LINES, QuestionFigures, preloadFigures } from './paper-figure'
import PaperHeader from './paper-header'
import { goTo, slideIn } from './paper-motion'
import { MapGrid, MapKey, MapSheet } from './question-map'
import { figureOf } from './mcq-figure'
import Markdown from '../Markdown'
import { letterAt } from '../ui/question'
import { needsTeacherCheck } from '../../content/trials/scheme-checks'
import { markPaper, questionInHash } from '../../lib/paper-results'
import {
  finishAttempt,
  getPaperRecord,
  hasAnswerKey,
  isFillQuestion,
  isQuestionAnswered,
  resetAttempt,
  sameDraft,
  saveDraft,
  useOtherTab,
} from '../../lib/trials'
import { useT } from '../../lib/i18n'

const MAP_STATES = ['done', 'blank', 'flag']

export default function McqPaper({ trial, paper, questions, passages = [], topics = [], pace }) {
  const { t } = useT()
  const { hash, key } = useLocation()
  // One arrival at this page. A changed hash can keep the key it had.
  const visit = key + hash
  const [initial] = useState(() => getPaperRecord(trial.id, paper.id))
  const draft = initial?.draft || null

  // A link to "#q12" opens that question; otherwise carry on where it was left.
  const asked = questions.findIndex((item) => item.n === questionInHash(hash))
  const [answers, setAnswers] = useState(() => draft?.answers || {})
  const [flags, setFlags] = useState(() => draft?.flags || {})
  const [index, setIndex] = useState(() => {
    if (asked >= 0) return asked
    const saved = Number(draft?.index)
    return Number.isInteger(saved) ? Math.min(Math.max(saved, 0), questions.length - 1) : 0
  })
  const [finished, setFinished] = useState(() => Boolean(draft?.finished))
  const [best, setBest] = useState(() => initial?.best ?? null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)

  const answeredCount = questions.filter((item, position) => isQuestionAnswered(item, answers[position])).length
  const clock = useClock(draft?.seconds, !finished && (answeredCount > 0 || index > 0))
  const question = questions[index]
  const picture = figureOf(question)
  const passage = question.passage ? passages.find((item) => item.id === question.passage) || null : null
  const fill = isFillQuestion(question)
  const keyedCount = questions.filter(hasAnswerKey).length
  const unkeyedCount = questions.length - keyedCount
  const unanswered = questions.length - answeredCount
  const flaggedCount = questions.filter((_, position) => flags[position]).length
  const isLast = index === questions.length - 1

  // Everything needed to come back to this exact spot. Looking at a paper
  // without answering anything leaves nothing behind.
  const touched = useRef(Boolean(draft))
  if (answeredCount > 0 || flaggedCount > 0) touched.current = true
  // Handed in from another tab: that tab sends the result to the account.
  const [elsewhere, setElsewhere] = useState(false)
  const noteSave = useOtherTab(trial.id, paper.id, (record) => {
    const next = record?.draft
    setBest(record?.best ?? null)
    // Results stay on screen while the paper is done again in another tab.
    if (finished && !next?.finished) return
    if (sameDraft([answers, flags, finished], [next?.answers || {}, next?.flags || {}, Boolean(next?.finished)])) return
    touched.current = Boolean(next)
    if (next?.finished) {
      clock.current = Number(next.seconds) || 0
      setElsewhere(true)
      setConfirmOpen(false)
      setMapOpen(false)
    }
    setAnswers(next?.answers || {})
    setFlags(next?.flags || {})
    setFinished(Boolean(next?.finished))
  })
  const save = useRef(null)
  save.current = () => {
    if (finished || !touched.current) return
    saveDraft(
      trial.id,
      paper.id,
      { answers, flags, index, seconds: clock.current, finished: false },
      { done: answeredCount, total: questions.length },
    )
    noteSave()
  }
  useEffect(() => save.current(), [answers, flags, index, finished])

  // The clock is saved on the way out: a closed tab, a locked phone, another page.
  useEffect(() => {
    const leave = () => document.visibilityState === 'hidden' && save.current()
    document.addEventListener('visibilitychange', leave)
    return () => {
      document.removeEventListener('visibilitychange', leave)
      // Read on purpose at the end: it is the newest answers that matter.
      save.current()
    }
  }, [])

  // Between questions the page goes to the top of the new one at once, and only
  // the question itself slides, so the bars and buttons never move.
  const articleRef = useRef(null)
  const bodyRef = useRef(null)
  const shownIndex = useRef(null)
  useLayoutEffect(() => {
    if (finished) return
    const from = shownIndex.current
    shownIndex.current = index
    // The first look at a fresh paper keeps its header in view.
    if (from === null && asked < 0 && !draft?.index) return
    if (from === index) return
    goTo(articleRef.current)
    if (from !== null) slideIn(bodyRef.current, Math.sign(index - from))
  }, [index, finished])

  useEffect(() => {
    preloadFigures(questions[index + 1])
    preloadFigures(questions[index - 1])
  }, [index, questions])

  // The same page opened again at another question, say from a link. The number
  // then leaves the address, so a reload carries on instead of going back to it.
  const finishedOn = useRef(null)
  useEffect(() => {
    if (asked < 0 || finished) return
    setIndex(asked)
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }, [visit])

  // A passage folded away stays folded for the rest of its questions.
  const [foldedPassage, setFoldedPassage] = useState(null)

  function choose(position) {
    setAnswers((previous) => ({ ...previous, [index]: position }))
  }

  // An empty box is an unanswered question, not an empty answer.
  function answerFill(value) {
    setAnswers((previous) => {
      const next = { ...previous }
      if (value.trim() === '') delete next[index]
      else next[index] = value
      return next
    })
  }

  function toggleFlag() {
    setFlags((previous) => {
      const next = { ...previous }
      if (next[index]) delete next[index]
      else next[index] = true
      return next
    })
  }

  function jump(position) {
    if (position === index) goTo(articleRef.current)
    else setIndex(position)
  }

  const firstBlank = questions.findIndex((item, position) => !isQuestionAnswered(item, answers[position]))

  function finishNow() {
    const correct = markPaper(questions, answers).filter((row) => row.state === 'right').length
    const done = { answers, flags, index, seconds: clock.current, finished: true, recorded: false }
    if (keyedCount > 0) setBest(finishAttempt(trial.id, paper.id, Math.round((correct / keyedCount) * 100), done))
    else saveDraft(trial.id, paper.id, done)
    noteSave()
    setElsewhere(false)
    finishedOn.current = visit
    setConfirmOpen(false)
    setMapOpen(false)
    setFinished(true)
    requestAnimationFrame(() => {
      const result = document.getElementById('paper-result')
      goTo(result)
      slideIn(result)
      result?.focus({ preventScroll: true })
    })
  }

  function requestFinish() {
    setMapOpen(false)
    if (unanswered > 0) setConfirmOpen(true)
    else finishNow()
  }

  function restart() {
    resetAttempt(trial.id, paper.id)
    noteSave()
    clock.current = 0
    touched.current = false
    shownIndex.current = null
    setAnswers({})
    setFlags({})
    setIndex(0)
    setFinished(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  // A to D (or 1 to 4) answers, the arrows move, F flags.
  useEffect(() => {
    if (finished || confirmOpen || mapOpen) return undefined
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input, textarea, select, [contenteditable], [role="dialog"]')) return
      const key = event.key.toLowerCase()
      const position = /^[a-e]$/.test(key) ? key.charCodeAt(0) - 97 : /^[1-5]$/.test(key) ? Number(key) - 1 : -1
      if (position >= 0 && !fill && position < (question.choices?.length || 0)) choose(position)
      else if (key === 'arrowright' && !isLast) setIndex(index + 1)
      else if (key === 'arrowleft' && index > 0) setIndex(index - 1)
      else if (key === 'f') toggleFlag()
      else return
      event.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const mapItems = questions.map((item, position) => ({
    key: item.n,
    n: item.n,
    index: position,
    state: isQuestionAnswered(item, answers[position]) ? 'done' : 'blank',
    flagged: Boolean(flags[position]),
    current: position === index,
  }))
  const line = `${answeredCount}/${questions.length} ${t('mcq_answeredLower')}`

  // A link to a question goes there in the results, but handing the paper in
  // always starts at the score.
  const focusOn = useMemo(
    () => (asked >= 0 && finishedOn.current !== visit ? { n: questions[asked].n } : null),
    [visit, finished],
  )

  if (finished) {
    return (
      <div>
        <PaperHeader trial={trial} paper={paper} best={best} />
        <div id="paper-start" className="page-in page-container page-pad-compact">
          <McqResults
            trial={trial}
            paper={paper}
            questions={questions}
            passages={passages}
            topics={topics}
            answers={answers}
            flags={flags}
            seconds={clock.current}
            best={best}
            focusOn={focusOn}
            recordHere={!elsewhere}
            onRestart={restart}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100svh-4.5rem)] flex-col">
      <PaperHeader trial={trial} paper={paper} best={best} pace={pace} />
      <PaperBar paper={paper} clock={clock} timed={pace.timed} done={answeredCount} total={questions.length} line={line} onFinish={requestFinish} />

      <div id="paper-start" className="page-in page-container flex-1 pb-8 sm:pt-6">
        {unkeyedCount > 0 && (
          <p className="mb-4 small-print">
            {keyedCount === 0 ? t('mcq_unkeyedAll') : t('mcq_unkeyedSome', { n: unkeyedCount, total: questions.length })}
          </p>
        )}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
          {/* On a phone the question is the page itself, not a box on it. */}
          <article
            ref={articleRef}
            id="mcq-question"
            className="scroll-mt-[4.4rem] max-sm:-mx-4 max-sm:border-b-2 max-sm:border-graphite/15 max-sm:bg-paper max-sm:px-4 max-sm:py-4 max-sm:dark:border-paper/15 max-sm:dark:bg-surface-dark sm:scroll-mt-[4.5rem] sm:rounded-[18px] sm:border-2 sm:border-graphite sm:bg-paper sm:p-6 sm:shadow-note sm:dark:border-paper/25 sm:dark:bg-surface-dark"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-3" aria-live="polite">
                <span className="sr-only">{t('questionWord')} </span>
                <span className="num num-lg">{question.n}</span>
                <span className="small-print">{t('mcq_of', { n: questions.at(-1).n })}</span>
              </h2>
              <span className="flex items-center gap-2.5">
                {!hasAnswerKey(question) && <span className="tag">{t('notMarked')}</span>}
                <FlagButton on={Boolean(flags[index])} onToggle={toggleFlag} n={question.n} />
              </span>
            </div>

            <div ref={bodyRef} className="pt-4">
              {passage && (
                <details
                  open={foldedPassage !== passage.id}
                  onToggle={(event) => {
                    const open = event.currentTarget.open
                    setFoldedPassage((folded) => (open ? (folded === passage.id ? null : folded) : passage.id))
                  }}
                  className="mb-5 rounded-[14px] border-2 border-graphite/20 dark:border-paper/15"
                >
                  <summary className="min-h-11 cursor-pointer px-3.5 py-2.5 font-print text-[17px] text-graphite dark:text-paper">{passage.title}</summary>
                  <div
                    data-lenis-prevent
                    tabIndex={0}
                    role="region"
                    aria-label={passage.title}
                    className={`max-h-[34svh] overflow-y-auto border-t-2 border-graphite/10 px-3.5 py-3 font-sans text-[16.5px] leading-7 text-graphite dark:border-paper/10 dark:text-paper/85 lg:max-h-[46svh] ${KEEP_LINES}`}
                  >
                    <Markdown>{passage.text}</Markdown>
                  </div>
                </details>
              )}

              {/* Question text is read, not sketched: a plain sans reads faster
                  than the handwriting face, same as the chapter practice.
                  KEEP_LINES keeps a label or a formula fragment on its own line; a
                  blank line still starts a new paragraph. */}
              <div className={`font-sans text-[1.2rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.35rem] ${KEEP_LINES}`}>
                <Markdown>{question.stem}</Markdown>
              </div>

              <QuestionFigures question={question} eager />

              {fill ? (
                <div className="mt-6">
                  <label htmlFor="fill-answer" className="small-print">
                    {t('mcq_yourAnswer')}
                  </label>
                  <input
                    id="fill-answer"
                    type="text"
                    value={answers[index] ?? ''}
                    onChange={(event) => answerFill(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && !isLast && setIndex(index + 1)}
                    autoComplete="off"
                    autoCapitalize="off"
                    enterKeyHint={isLast ? 'done' : 'next'}
                    spellCheck={false}
                    placeholder={t('mcq_oneWord')}
                    className="mt-2 !h-12 max-w-sm field"
                  />
                </div>
              ) : (
                <div
                  role="group"
                  aria-label={t('mcq_options', { n: question.n })}
                  className={picture.mode === 'options' ? 'mt-5 grid max-w-md grid-cols-4 gap-2.5' : 'mt-6 space-y-2.5'}
                >
                  {(question.choices || []).map((choice, position) => {
                    const selected = answers[index] === position
                    return (
                      <button
                        key={position}
                        type="button"
                        onClick={() => choose(position)}
                        aria-pressed={selected}
                        aria-label={picture.mode === 'options' ? t('mcq_option', { letter: letterAt(position) }) : undefined}
                        data-state={selected ? 'picked' : undefined}
                        className={`tap choice ${picture.mode === 'options' ? '!justify-center !px-0' : ''}`}
                      >
                        <span className="num">
                          {letterAt(position)}
                        </span>
                        {picture.mode !== 'options' && (
                          <span className="min-w-0 flex-1 pt-0.5">
                            <Markdown className="!my-0">{choice}</Markdown>
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              {needsTeacherCheck(trial.id, question.n) && (
                <p className="mt-5 small-print" data-testid="scheme-check">
                  {t('mcq_checkTeacher')}
                </p>
              )}
            </div>
          </article>

          <aside className="hidden lg:sticky lg:top-[10rem] lg:block">
            <h2 className="mb-3 title-card">{t('mcq_answerSheet')}</h2>
            <MapGrid items={mapItems} onJump={(item) => jump(item.index)} className="grid-cols-5" />
            <div className="mt-4">
              <MapKey states={MAP_STATES} />
            </div>
          </aside>
        </div>
      </div>

      <PaperNav
        onBack={index > 0 ? () => setIndex(index - 1) : null}
        onNext={isLast ? requestFinish : () => setIndex(index + 1)}
        nextLabel={isLast ? t('mcq_finish') : null}
        onMap={() => setMapOpen(true)}
        mapClassName="lg:hidden"
      >
        <span className="truncate tabular-nums">
          {answeredCount}/{questions.length} <span className="max-[430px]:sr-only">{t('mcq_answeredLower')}</span>
        </span>
      </PaperNav>

      <MapSheet open={mapOpen} onClose={() => setMapOpen(false)} items={mapItems} states={MAP_STATES} onJump={(item) => jump(item.index)}>
        {firstBlank >= 0 && (
          <button
            type="button"
            onClick={() => {
              setMapOpen(false)
              jump(firstBlank)
            }}
            className="tap btn btn-quiet flex-1"
          >
            {t('pp_goToBlank', { n: questions[firstBlank].n })}
          </button>
        )}
        <button type="button" onClick={requestFinish} className="tap btn btn-primary flex-1">
          {t('mcq_finish')}
        </button>
      </MapSheet>

      <FinishDialog
        open={confirmOpen}
        title={t(unanswered === 1 ? 'mcq_confirmTitleOne' : 'mcq_confirmTitle', { n: unanswered })}
        body={[t('mcq_confirmBody'), flaggedCount > 0 && t(flaggedCount === 1 ? 'pp_flaggedLeftOne' : 'pp_flaggedLeft', { n: flaggedCount })].filter(Boolean).join(' ')}
        cancelLabel={firstBlank >= 0 ? t('pp_goToBlank', { n: questions[firstBlank].n }) : undefined}
        onCancel={() => setConfirmOpen(false)}
        onBack={() => {
          setConfirmOpen(false)
          jump(firstBlank)
        }}
        onConfirm={finishNow}
      />
    </div>
  )
}
