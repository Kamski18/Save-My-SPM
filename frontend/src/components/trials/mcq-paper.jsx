import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react'
import TrialCover from './trial-cover'
import { extraFiguresOf, figureOf } from './mcq-figure'
import FinishDialog from './finish-dialog'
import Markdown from '../Markdown'
import QuizResults from '../QuizResults'
import { trialEyebrow, trialPlace, trialSubjectName } from '../../content/trials'
import { useStopwatch } from '../../lib/hooks'
import {
  fillIsCorrect,
  finishAttempt,
  formatElapsed,
  getPaperRecord,
  hasAnswerKey,
  isFillQuestion,
  isQuestionAnswered,
  parseDuration,
  resetAttempt,
  saveDraft,
} from '../../lib/trials'
import { useT } from '../../lib/i18n'

// Papers with more than four options (a gapped-text section often has eight)
// still get a letter per choice.
const letterAt = (index) => String.fromCharCode(65 + index)

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function SheetGrid({ questions, answers, index, onJump }) {
  const { t } = useT()
  return (
    <div className="grid grid-cols-6 gap-1 sm:grid-cols-8">
      {questions.map((question, position) => {
        const keyed = hasAnswerKey(question)
        const answered = isQuestionAnswered(question, answers[position])
        const current = position === index
        return (
          <button
            key={question.n}
            type="button"
            onClick={() => onJump(position)}
            aria-label={`${t('questionWord')} ${position + 1}${
              keyed ? (answered ? `, ${t('mcq_answeredLower')}` : `, ${t('mcq_unansweredLower')}`) : `, ${t('mcq_noKeyLower')}`
            }${current ? `, ${t('mcq_currentLower')}` : ''}`}
            aria-current={current ? 'true' : undefined}
            className={`tap grid min-h-11 place-items-center border text-[14.5px] font-semibold tabular-nums transition-colors sm:h-7 sm:min-h-0 ${
              current
                ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                : !keyed
                  ? 'border-dashed border-rule bg-transparent text-graphite-muted/70 hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/30 dark:hover:text-paper'
                  : answered
                    ? 'border-graphite bg-graphite text-paper hover:border-school hover:bg-school dark:border-paper/60 dark:bg-paper/60 dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light'
                    : 'border-rule bg-transparent text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/30 dark:hover:text-paper'
            }`}
          >
            {position + 1}
          </button>
        )
      })}
    </div>
  )
}

export default function McqPaper({ trial, paper, questions, passages = [], next = null }) {
  const { t } = useT()
  const [initial] = useState(() => getPaperRecord(trial.id, paper.id))
  const draft = initial?.draft || null

  const [answers, setAnswers] = useState(() => draft?.answers || {})
  const [index, setIndex] = useState(() => {
    const saved = Number(draft?.index)
    if (!Number.isInteger(saved)) return 0
    return Math.min(Math.max(saved, 0), questions.length - 1)
  })
  const [finished, setFinished] = useState(() => Boolean(draft?.finished))
  const seconds = useStopwatch(!finished)
  const [best, setBest] = useState(() => initial?.best ?? null)
  const [last, setLast] = useState(() => initial?.last ?? null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (finished) return
    saveDraft(trial.id, paper.id, { answers, index, finished: false })
  }, [answers, index, finished, trial.id, paper.id])

  const question = questions[index]
  const picture = figureOf(question)
  const extraFigures = extraFiguresOf(question)
  const passage = question.passage
    ? passages.find((item) => item.id === question.passage) || null
    : null
  const fill = isFillQuestion(question)
  const keyed = hasAnswerKey(question)
  const keyedCount = questions.filter(hasAnswerKey).length
  const unkeyedCount = questions.length - keyedCount
  const durationSeconds = parseDuration(paper.duration)
  const timeUp = durationSeconds > 0 && seconds >= durationSeconds
  const answeredCount = questions.reduce(
    (total, item, position) =>
      total + (hasAnswerKey(item) && isQuestionAnswered(item, answers[position]) ? 1 : 0),
    0,
  )
  const correctCount = questions.reduce((total, item, position) => {
    if (!hasAnswerKey(item)) return total
    const value = answers[position]
    if (isFillQuestion(item)) return total + (fillIsCorrect(item, value) ? 1 : 0)
    return total + (value === item.answer ? 1 : 0)
  }, 0)

  const review = questions.map((item) => ({
    q: item.stem,
    choices: item.choices || [],
    answer: item.answer,
    type: item.type,
    accept: item.accept,
    needsKey: !hasAnswerKey(item),
    a:
      isFillQuestion(item) && hasAnswerKey(item)
        ? `Answer: ${item.answer}`
        : item.a || '',
  }))

  function choose(choiceIndex) {
    if (finished) return
    setAnswers((prev) => ({ ...prev, [index]: choiceIndex }))
  }

  // An empty box is an unanswered question, not an empty answer.
  function answerFill(value) {
    if (finished) return
    setAnswers((prev) => {
      const next = { ...prev }
      if (value.trim() === '') delete next[index]
      else next[index] = value
      return next
    })
  }

  function jump(position) {
    setIndex(position)
    requestAnimationFrame(() => {
      document.getElementById('mcq-question')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }

  function finishNow() {
    const percentage = keyedCount
      ? Math.round((correctCount / keyedCount) * 100)
      : 0
    let nextBest = best
    if (keyedCount > 0) {
      nextBest = finishAttempt(trial.id, paper.id, percentage, {
        answers,
        index,
        finished: true,
      })
    } else {
      saveDraft(trial.id, paper.id, { answers, index, finished: true })
    }
    setBest(nextBest)
    setLast(keyedCount > 0 ? (getPaperRecord(trial.id, paper.id)?.last ?? percentage) : last)
    setFinished(true)
    setConfirmOpen(false)
    requestAnimationFrame(() => {
      const result = document.getElementById('mcq-result')
      result?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
      result?.focus({ preventScroll: true })
    })
  }

  function requestFinish() {
    if (finished) return
    if (answeredCount < keyedCount) {
      setConfirmOpen(true)
      return
    }
    finishNow()
  }

  function restart() {
    resetAttempt(trial.id, paper.id)
    setAnswers({})
    setIndex(0)
    setFinished(false)
    setConfirmOpen(false)
    const record = getPaperRecord(trial.id, paper.id)
    setBest(record?.best ?? null)
    setLast(record?.last ?? null)
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const unanswered = keyedCount - answeredCount

  return (
    <div className="page-in">
      <TrialCover
        trial={trial}
        paper={paper}
        backTo={`/trials/${trial.id}`}
        backLabel={t('trialOverview')}
        eyebrow={trialEyebrow(trial)}
        title={
          <>
            {trialSubjectName(trial.subject)}{' '}
            <span className="text-paper/45">{paper.name}</span>
          </>
        }
        lead={paper.note}
        meta={[
          { label: t('community_marks'), value: String(paper.marks) },
          { label: t('trial_time'), value: paper.duration },
          { label: t('mcq_questions'), value: String(questions.length) },
          { label: t('summary_best'), value: best != null ? `${best}%` : t('mcq_notSet') },
        ]}
      />

      <div
        aria-label={t('mcq_paperProgress')}
        className="sticky top-16 z-30 border-b border-rule bg-paper/95 backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95"
      >
        <div className="page-container-trial flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span className="hidden text-[15px] font-print text-graphite-muted dark:text-paper/40 sm:inline">
              {paper.name}
            </span>
            {keyedCount > 0 ? (
              <span className="whitespace-nowrap text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
                {t('mcq_answered')}{' '}
                <b className="ml-0.5 text-[15.5px] tabular-nums text-graphite dark:text-paper/85">
                  {answeredCount}
                </b>
                /{keyedCount}
              </span>
            ) : (
              <span className="whitespace-nowrap text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
                {t('mcq_noKey')}
              </span>
            )}
            <span
              className="whitespace-nowrap text-[15.5px] font-print tabular-nums text-graphite-muted dark:text-paper/45"
              aria-label={t('mcq_elapsed', { time: formatElapsed(seconds) })}
            >
              {t('trial_time')} {formatElapsed(seconds)}
            </span>
            {timeUp && !finished && (
              <span className="whitespace-nowrap text-[15.5px] font-semibold text-amber-600 dark:text-amber-400">
                {t('mcq_timeUp')}
              </span>
            )}
            <span className="hidden items-center gap-1.5 text-[15px] font-print text-graphite-muted dark:text-paper/40 lg:inline-flex">
              <span
                className={`h-2 w-2 ${
                  finished ? 'bg-emerald-500' : 'bg-school dark:bg-school-light'
                }`}
                aria-hidden="true"
              />
              {finished
                ? keyedCount > 0
                  ? t('mcq_marked')
                  : t('mcq_reviewed')
                : keyedCount === 0
                  ? t('mcq_noKey')
                  : unanswered === 0
                    ? t('mcq_ready')
                    : unkeyedCount > 0
                      ? `${t('mcq_unansweredCount', { n: unanswered })} · ${t('mcq_notMarkedCount', { n: unkeyedCount })}`
                      : t('mcq_unansweredCount', { n: unanswered })}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {finished ? (
              keyedCount > 0 ? (
                <span className="font-serif text-2xl leading-none tabular-nums text-graphite dark:text-paper">
                  {correctCount}
                  <span className="ml-0.5 font-sans text-[14.5px] font-semibold text-graphite-muted dark:text-paper/40">
                    /{keyedCount}
                  </span>
                </span>
              ) : (
                <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
                  {t('notMarked')}
                </span>
              )
            ) : (
              <span className="hidden text-[15px] font-print text-graphite-muted dark:text-paper/40 sm:inline">
                {t('mcq_unmarked')}
              </span>
            )}
            {finished ? (
              <button
                type="button"
                onClick={restart}
                className="tap inline-flex h-10 items-center bg-graphite px-4 text-[15px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
              >
                {t('mcq_retake')}
              </button>
            ) : (
              <button
                type="button"
                onClick={requestFinish}
                className="tap inline-flex h-10 items-center bg-graphite px-4 text-[15px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
              >
                {t('mcq_finish')}
              </button>
            )}
          </div>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={keyedCount}
          aria-valuenow={answeredCount}
          aria-label={t('analysis_answered')}
          className="h-1.5 w-full bg-graphite/10 dark:bg-paper/10"
        >
          <div
            className="h-full bg-school transition-[width] duration-300 motion-reduce:transition-none dark:bg-school-light"
            style={{ width: `${keyedCount ? (answeredCount / keyedCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      <main id="paper-start" className="page-container-trial page-pad-compact">
        {unkeyedCount > 0 && (
          <p className="mb-5 flex items-start gap-2 border border-rule bg-paper-warm/55 px-4 py-3 text-[14.5px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.025] dark:text-paper/60">
            <Info
              className="mt-1 h-3.5 w-3.5 shrink-0 text-school dark:text-school-light"
              aria-hidden="true"
            />
            <span>
              {keyedCount === 0
                ? 'This paper has no answer key yet. Read it for practice; it is not marked.'
                : `${unkeyedCount} of ${questions.length} questions have no answer key. They are shown but not marked.`}
            </span>
          </p>
        )}
        {finished ? (
          <section
            id="mcq-result"
            tabIndex={-1}
            className="scroll-mt-36 outline-none focus-visible:outline-none"
            aria-label={t('summary_paperResult')}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-rule bg-paper-warm/70 px-4 py-3.5 dark:border-rule-dark dark:bg-white/[0.03]">
              <p className="text-[15.5px] font-print text-graphite dark:text-paper/80">
                {keyedCount > 0 ? t('mcq_p1Marked') : t('mcq_p1Reviewed')}
              </p>
              <div className="flex items-center gap-4 text-[15px] font-print text-graphite-muted dark:text-paper/45">
                <span>
                  {keyedCount > 0
                    ? `${correctCount} / ${keyedCount} ${t('resultCorrect')}`
                    : t('mcq_noKeyNotMarked')}
                </span>
                {keyedCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {best != null ? t('trials_best', { n: best }) : t('bookmarked')}
                    {last != null && ` · ${t('summary_last', { n: last })}`}
                  </span>
                )}
              </div>
            </div>

            <QuizResults
              questions={review}
              answers={answers}
              onRestart={restart}
              testId="trial-mcq-results"
              setKey={`trial/${trial.id}/${paper.id}`}
              setLabel={`${trialSubjectName(trial.subject)} · ${paper.name}`}
              explainHref={`/trials/${trial.id}/paper/${paper.id}`}
              subject={trialSubjectName(trial.subject)}
              chapter={paper.name}
              topic={`${trialSubjectName(trial.subject)} · ${paper.name}`}
              seconds={seconds}
            />

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/trials/${trial.id}`}
                className="inline-flex items-center gap-1.5 text-[15px] font-print text-graphite-muted transition-colors hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                {t('trialOverview')}
              </Link>
              {next && (
                <Link
                  to={`/trials/${next.trial.id}/paper/${next.paper.id}`}
                  className="tap inline-flex h-9 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[14.5px] font-print text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
                >
                  {t('mcq_next')}{' '}
                  {next.trial.id === trial.id
                    ? next.paper.name
                    : `${trialSubjectName(next.trial.subject)} · ${trialPlace(next.trial)}`}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
            <article
              id="mcq-question"
              className="scroll-mt-36 border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
            >
              <div className="flex items-start justify-between gap-3 border-b border-rule bg-paper-warm/45 card-region py-3.5 dark:border-rule-dark dark:bg-white/[0.025]">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-[1.7rem] leading-none tabular-nums text-graphite dark:text-paper">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                    {t('mcq_of', { n: questions.length })} · {fill ? t('mcq_writeOne') : t('mcq_chooseOne')}
                  </span>
                </div>
                <span className="mt-0.5 shrink-0 border border-graphite/20 px-2 py-1 text-[14px] font-print text-graphite-muted dark:border-paper/20 dark:text-paper/50">
                  {keyed ? t('study_oneMark') : t('notMarked')}
                </span>
              </div>

              <div className="card-region py-6">
                {passage && (
                  <details
                    open
                    className="mb-5 border border-rule bg-paper-warm/40 p-3 dark:border-rule-dark dark:bg-white/[0.02]"
                  >
                    <summary className="cursor-pointer text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
                      {passage.title}
                    </summary>
                    <div className="mt-3 whitespace-pre-line font-serif text-[16px] leading-7 text-graphite-soft dark:text-paper/70 [&_p+p]:mt-3">
                      <Markdown>{passage.text}</Markdown>
                    </div>
                  </details>
                )}

                {/* Question text is read, not sketched: a plain sans reads faster
                    than the handwriting face, same as the chapter practice. */}
                {/* whitespace-pre-line keeps a label or a formula fragment on
                    its own line; a blank line still starts a new paragraph. */}
                <div className="whitespace-pre-line font-sans text-[1.25rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.4rem] [&_p+p]:mt-3">
                  <Markdown>{question.stem}</Markdown>
                </div>

                {picture.diagram && (
                  <figure className="mt-5 border border-rule bg-paper-warm/40 p-2 dark:border-rule-dark dark:bg-white/[0.02]">
                    <img
                      src={picture.diagram.src}
                      alt={picture.diagram.alt}
                      loading="lazy"
                      className="mx-auto block h-auto max-h-[26rem] w-auto max-w-full"
                    />
                  </figure>
                )}

                {picture.mode !== 'none' && (
                  <figure className="mt-5 border border-rule bg-paper-warm/40 p-2 dark:border-rule-dark dark:bg-white/[0.02]">
                    <img
                      src={picture.src}
                      alt={picture.alt}
                      loading="lazy"
                      className="mx-auto block h-auto max-h-[26rem] w-auto max-w-full"
                    />
                  </figure>
                )}

                {extraFigures.map((item) => (
                  <figure
                    key={item.src}
                    className="mt-3 border border-rule bg-paper-warm/40 p-2 dark:border-rule-dark dark:bg-white/[0.02]"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="mx-auto block h-auto max-h-[26rem] w-auto max-w-full"
                    />
                  </figure>
                ))}

                {fill && (
                  <div className="mt-6">
                    <label
                      htmlFor="fill-answer"
                      className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60"
                    >
                      {t('mcq_yourAnswer')}
                    </label>
                    <input
                      id="fill-answer"
                      type="text"
                      value={answers[index] ?? ''}
                      onChange={(event) => answerFill(event.target.value)}
                      disabled={finished}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder={t('mcq_oneWord')}
                      className="mt-2 w-full max-w-xs border border-rule bg-surface-light px-3 py-2 font-sans text-[17.5px] text-graphite outline-none transition-colors focus:border-school disabled:opacity-60 dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:focus:border-school-light"
                    />
                  </div>
                )}

                <div
                  role="group"
                  hidden={fill}
                  aria-label={t('mcq_options', { n: index + 1 })}
                  className={picture.mode === 'options' ? 'mt-7 flex flex-wrap gap-2' : 'mt-7 space-y-2.5'}
                >
                  {(question.choices || []).map((choice, choiceIndex) => {
                    const selected = answers[index] === choiceIndex
                    return (
                      <button
                        key={choiceIndex}
                        type="button"
                        onClick={() => choose(choiceIndex)}
                        aria-pressed={selected}
                        aria-label={
                          picture.mode === 'options' ? t('mcq_option', { letter: letterAt(choiceIndex) }) : undefined
                        }
                        className={`tap flex border transition-colors ${
                          picture.mode === 'options'
                            ? 'h-12 w-12 items-center justify-center'
                            : 'w-full items-start gap-3.5 px-4 py-3.5 text-left'
                        } ${
                          selected
                            ? 'border-school bg-school-50 dark:border-school-light/45 dark:bg-school-light/[0.08]'
                            : 'border-rule bg-surface-light hover:border-graphite/35 hover:bg-paper-warm/60 dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/30 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <span
                          className={`mt-[-0.05rem] grid h-7 w-7 shrink-0 place-items-center border text-[14.5px] font-bold ${
                            selected
                              ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                              : 'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
                          }`}
                          aria-hidden="true"
                        >
                          {letterAt(choiceIndex)}
                        </span>
                        {picture.mode !== 'options' && (
                          <span className="min-w-0 flex-1 text-[16.5px] leading-relaxed text-graphite-soft dark:text-paper/75 sm:text-[17.5px]">
                            <Markdown className="!my-0">{choice}</Markdown>
                          </span>
                        )}
                        {selected && (
                          <span className="mt-0.5 shrink-0 text-school dark:text-school-light">
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule card-region py-4 dark:border-rule-dark">
                <button
                  type="button"
                  onClick={() => setIndex((current) => Math.max(0, current - 1))}
                  disabled={index === 0}
                  className="tap inline-flex h-10 items-center gap-1.5 border border-rule px-3.5 text-[15px] font-print text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite disabled:cursor-not-allowed disabled:opacity-35 dark:border-rule-dark dark:text-paper/55 dark:hover:border-paper/30 dark:hover:text-paper"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('prev')}
                </button>

                <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
                  {answers[index] != null ? t('mcq_answered') : t('notAnswered')}
                </span>

                <button
                  type="button"
                  onClick={() => setIndex((current) => Math.min(questions.length - 1, current + 1))}
                  disabled={index === questions.length - 1}
                  className="tap inline-flex h-10 items-center gap-1.5 bg-graphite px-4 text-[15px] font-semibold text-paper transition-colors hover:bg-school disabled:cursor-not-allowed disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-40 dark:bg-paper dark:text-graphite dark:hover:bg-school-light dark:disabled:bg-transparent dark:disabled:text-paper/30"
                >
                  {t('next')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>

            <aside className="lg:sticky lg:top-24">
              <details className="border border-rule bg-surface-light card-inset dark:border-rule-dark dark:bg-surface-dark lg:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-3 text-[15.5px] font-print text-graphite dark:text-paper">
                  <span>{t('mcq_answerSheet')}</span>
                  <span className="text-graphite-muted dark:text-paper/60">
                    {answeredCount} / {keyedCount}
                  </span>
                </summary>
                <div className="mt-3">
                  <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
                </div>
              </details>

              <div className="hidden border border-rule bg-surface-light card-inset dark:border-rule-dark dark:bg-surface-dark lg:block">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15.5px] font-print text-graphite dark:text-paper/80">{t('mcq_answerSheet')}</p>
                  <span className="text-[15px] font-semibold tabular-nums text-graphite-muted dark:text-paper/45">
                    {answeredCount} / {keyedCount}
                  </span>
                </div>
                <div className="mt-3">
                  <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
                </div>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 bg-graphite dark:bg-paper/60" aria-hidden="true" />
                    {t('mcq_answered')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 border border-rule dark:border-rule-dark" aria-hidden="true" />
                    {t('mcq_empty')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 bg-school dark:bg-school-light" aria-hidden="true" />
                    {t('mcq_current')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="h-2 w-2 border border-dashed border-rule dark:border-rule-dark"
                      aria-hidden="true"
                    />
                    {t('mcq_noKey')}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 border border-rule bg-paper-warm/60 p-3 text-[14.5px] leading-5 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/55">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
                <span>{t('mcq_hiddenNote')}</span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <FinishDialog
        open={confirmOpen && !finished}
        title={t(unanswered === 1 ? 'mcq_confirmTitleOne' : 'mcq_confirmTitle', { n: unanswered })}
        body={t('mcq_confirmBody')}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={finishNow}
      />
    </div>
  )
}
