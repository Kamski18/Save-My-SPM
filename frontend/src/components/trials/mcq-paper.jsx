import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import PaperHeader, { trialsPath } from './paper-header'
import { usePaperName } from './paper-tile'
import { extraFiguresOf, figureOf } from './mcq-figure'
import FinishDialog from './finish-dialog'
import Markdown from '../Markdown'
import { letterAt } from '../ui/question'
import QuizResults from '../QuizResults'
import { trialPlace, trialSubjectName } from '../../content/trials'
import { needsTeacherCheck } from '../../content/trials/scheme-checks'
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

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function SheetGrid({ questions, answers, index, onJump }) {
  const { t } = useT()
  return (
    <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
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
            className={`tap grid h-11 place-items-center rounded-xl border-2 font-print text-[16px] leading-none tabular-nums transition-colors sm:h-9 ${
              current
                ? 'border-graphite bg-highlight-yellow text-graphite'
                : answered
                  ? 'border-graphite bg-graphite text-paper dark:border-paper/60 dark:bg-paper/70 dark:text-graphite'
                  : `${keyed ? '' : 'border-dashed '}border-graphite/25 text-graphite hover:border-graphite dark:border-paper/25 dark:text-paper/75 dark:hover:border-paper/60`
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
  const paperName = usePaperName()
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
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (finished) return
    const done = questions.filter((item, position) => isQuestionAnswered(item, answers[position])).length
    saveDraft(
      trial.id,
      paper.id,
      { answers, index, finished: false },
      { done, total: questions.length },
    )
  }, [answers, index, finished, trial.id, paper.id, questions])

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
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const unanswered = keyedCount - answeredCount

  return (
    <div className="page-in">
      <PaperHeader trial={trial} paper={paper} best={best} />

      <div role="region" aria-label={t('mcq_paperProgress')} className="paper-bar">
        <div className="page-container flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-print text-[18px] tabular-nums text-graphite dark:text-paper"
              aria-label={t('mcq_elapsed', { time: formatElapsed(seconds) })}
            >
              <Clock3 className={`h-4 w-4 ${timeUp && !finished ? 'bad' : 'opacity-60'}`} aria-hidden="true" />
              {formatElapsed(seconds)}
            </span>
            {timeUp && !finished && <span className="bad whitespace-nowrap font-print text-[16px]">{t('mcq_timeUp')}</span>}
            <span className="truncate small-print">
              {finished
                ? keyedCount > 0
                  ? t('mcq_marked')
                  : t('notMarked')
                : keyedCount > 0
                  ? `${answeredCount}/${keyedCount} ${t('mcq_answeredLower')}`
                  : t('mcq_noKey')}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {finished && keyedCount > 0 && (
              <span className="title-card tabular-nums">
                {correctCount}/{keyedCount}
              </span>
            )}
            <button type="button" onClick={finished ? restart : requestFinish} className="tap btn btn-primary">
              {finished ? t('mcq_retake') : t('mcq_finish')}
            </button>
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
            className="h-full bg-doodle-blue transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${keyedCount ? (answeredCount / keyedCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      <main id="paper-start" className="page-container page-pad-compact">
        {unkeyedCount > 0 && (
          <p className="mb-4 small-print">
            {keyedCount === 0
              ? t('mcq_unkeyedAll')
              : t('mcq_unkeyedSome', { n: unkeyedCount, total: questions.length })}
          </p>
        )}
        {finished ? (
          <section
            id="mcq-result"
            tabIndex={-1}
            className="scroll-mt-36 outline-none focus-visible:outline-none"
            aria-label={t('summary_paperResult')}
          >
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
              <Link to={trialsPath(trial)} className="tap btn btn-quiet">
                {t('navPastPapers')}
              </Link>
              {next && (
                <Link
                  to={`/trials/${next.trial.id}/paper/${next.paper.id}`}
                  className="tap btn btn-primary"
                >
                  {t('mcq_next')}{' '}
                  {next.trial.id === trial.id ? paperName(next.paper) : `${trialPlace(next.trial)} ${next.trial.year}`}
                </Link>
              )}
            </div>
          </section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
            <article
              id="mcq-question"
              className="sheet scroll-mt-36"
            >
              <div className="flex items-center justify-between gap-3 card-region pt-5">
                <h2 className="flex items-center gap-3">
                  <span className="sr-only">{t('questionWord')} </span>
                  <span className="num num-lg">{index + 1}</span>
                  <span className="small-print">{t('mcq_of', { n: questions.length })}</span>
                </h2>
                {!keyed && <span className="tag">{t('notMarked')}</span>}
              </div>

              <div className="card-region py-5">
                {passage && (
                  <details
                    open
                    className="sheet-quiet mb-5 p-3.5"
                  >
                    <summary className="cursor-pointer small-print">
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
                  <figure className="mt-5 rounded-[14px] bg-white p-2">
                    <img
                      src={picture.diagram.src}
                      alt={picture.diagram.alt}
                      loading="lazy"
                      className="mx-auto block h-auto max-h-[26rem] w-auto max-w-full"
                    />
                  </figure>
                )}

                {picture.mode !== 'none' && (
                  <figure className="mt-5 rounded-[14px] bg-white p-2">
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
                    className="mt-3 rounded-[14px] bg-white p-2"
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
                      className="small-print"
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
                      className="mt-2 max-w-xs field"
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
                        data-state={selected ? 'picked' : undefined}
                        className={`tap choice ${picture.mode === 'options' ? '!w-auto' : ''}`}
                      >
                        <span className="num" aria-hidden="true">
                          {letterAt(choiceIndex)}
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

                {needsTeacherCheck(trial.id, question.n) && (
                  <p className="mt-5 small-print" data-testid="scheme-check">
                    {t('mcq_checkTeacher')}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-graphite/10 card-region py-4 dark:border-paper/10">
                <button
                  type="button"
                  onClick={() => setIndex((current) => Math.max(0, current - 1))}
                  disabled={index === 0}
                  className="tap btn btn-quiet"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t('prev')}
                </button>

                <button
                  type="button"
                  onClick={() => setIndex((current) => Math.min(questions.length - 1, current + 1))}
                  disabled={index === questions.length - 1}
                  className="tap btn btn-primary"
                >
                  {t('next')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>

            <aside className="lg:sticky lg:top-36">
              <details className="sheet card-inset lg:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-3 font-print text-[17px] text-graphite dark:text-paper">
                  <span>{t('mcq_answerSheet')}</span>
                  <span className="small-print tabular-nums">
                    {answeredCount}/{keyedCount}
                  </span>
                </summary>
                <div className="mt-3">
                  <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
                </div>
              </details>

              <div className="hidden lg:block">
                <h2 className="mb-2.5 title-card">{t('mcq_answerSheet')}</h2>
                <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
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
