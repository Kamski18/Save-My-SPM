import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react'
import TrialCover from './trial-cover'
import FinishDialog from './finish-dialog'
import Markdown from '../Markdown'
import QuizResults from '../QuizResults'
import { trialEyebrow } from '../../content/trials'
import { useStopwatch } from '../../lib/hooks'
import {
  finishAttempt,
  getPaperRecord,
  resetAttempt,
  saveDraft,
} from '../../lib/trials'

const LETTERS = ['A', 'B', 'C', 'D']

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function SheetGrid({ questions, answers, index, onJump }) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {questions.map((question, position) => {
        const answered = answers[position] != null
        const current = position === index
        return (
          <button
            key={question.n}
            type="button"
            onClick={() => onJump(position)}
            aria-label={`Question ${position + 1}${answered ? ', answered' : ', unanswered'}${
              current ? ', current' : ''
            }`}
            aria-current={current ? 'true' : undefined}
            className={`tap grid h-9 place-items-center border text-[12.5px] font-semibold tabular-nums transition-colors ${
              current
                ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                : answered
                  ? 'border-graphite bg-graphite text-paper hover:border-school hover:bg-school dark:border-paper/60 dark:bg-paper/60 dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light'
                  : 'border-rule bg-transparent text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/40 dark:hover:border-paper/30 dark:hover:text-paper'
            }`}
          >
            {position + 1}
          </button>
        )
      })}
    </div>
  )
}

export default function McqPaper({ trial, paper, questions }) {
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
    saveDraft(trial.id, paper.id, { answers, index, finished: false })
  }, [answers, index, finished, trial.id, paper.id])

  const question = questions[index]
  const answeredCount = questions.reduce(
    (total, _, position) => total + (answers[position] != null ? 1 : 0),
    0,
  )
  const correctCount = questions.reduce(
    (total, item, position) => total + (answers[position] === item.answer ? 1 : 0),
    0,
  )

  const review = questions.map((item) => ({
    q: item.stem,
    choices: item.choices,
    answer: item.answer,
    a: item.a || '',
  }))

  function choose(choiceIndex) {
    if (finished) return
    setAnswers((prev) => ({ ...prev, [index]: choiceIndex }))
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
    const percentage = questions.length
      ? Math.round((correctCount / questions.length) * 100)
      : 0
    const nextBest = finishAttempt(trial.id, paper.id, percentage, {
      answers,
      index,
      finished: true,
    })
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
    if (answeredCount < questions.length) {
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

  const unanswered = questions.length - answeredCount

  return (
    <div className="page-in">
      <TrialCover
        trial={trial}
        paper={paper}
        backTo={`/trials/${trial.id}`}
        backLabel="Trial overview"
        eyebrow={trialEyebrow(trial)}
        title={
          <>
            {trial.subject} <span className="text-paper/45">{paper.name}</span>
          </>
        }
        lead={paper.note}
        meta={[
          { label: 'Marks', value: String(paper.marks) },
          { label: 'Time', value: paper.duration },
          { label: 'Questions', value: String(questions.length) },
          { label: 'Best', value: best != null ? `${best}%` : 'Not set' },
        ]}
      />

      <div
        aria-label="Paper progress"
        className="sticky top-16 z-30 border-b border-rule bg-paper/95 backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95"
      >
        <div className="page-container-trial flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span className="hidden text-[12.5px] font-print text-graphite-muted dark:text-paper/40 sm:inline">
              {paper.name}
            </span>
            <span className="whitespace-nowrap text-[13px] font-print text-graphite-muted dark:text-paper/45">
              Answered{' '}
              <b className="ml-0.5 text-[13px] tabular-nums text-graphite dark:text-paper/85">
                {answeredCount}
              </b>
              /{questions.length}
            </span>
            <span className="hidden items-center gap-1.5 text-[12.5px] font-print text-graphite-muted dark:text-paper/40 lg:inline-flex">
              <span
                className={`h-2 w-2 ${
                  finished ? 'bg-emerald-500' : 'bg-school dark:bg-school-light'
                }`}
                aria-hidden="true"
              />
              {finished ? 'Marked' : unanswered === 0 ? 'Ready to score' : `${unanswered} unanswered`}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {finished ? (
              <span className="font-serif text-2xl leading-none tabular-nums text-graphite dark:text-paper">
                {correctCount}
                <span className="ml-0.5 font-sans text-[12px] font-semibold text-graphite-muted dark:text-paper/40">
                  /{questions.length}
                </span>
              </span>
            ) : (
              <span className="hidden text-[12.5px] font-print text-graphite-muted dark:text-paper/40 sm:inline">
                Unmarked
              </span>
            )}
            {finished ? (
              <button
                type="button"
                onClick={restart}
                className="tap inline-flex h-10 items-center bg-graphite px-4 text-[12.5px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
              >
                Retake
              </button>
            ) : (
              <button
                type="button"
                onClick={requestFinish}
                className="tap inline-flex h-10 items-center bg-graphite px-4 text-[12.5px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
              >
                Finish paper
              </button>
            )}
          </div>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={answeredCount}
          aria-label="Questions answered"
          className="h-1.5 w-full bg-graphite/10 dark:bg-paper/10"
        >
          <div
            className="h-full bg-school transition-[width] duration-300 motion-reduce:transition-none dark:bg-school-light"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <main id="paper-start" className="page-container-trial page-pad-compact">
        {finished ? (
          <section
            id="mcq-result"
            tabIndex={-1}
            className="scroll-mt-36 outline-none focus-visible:outline-none"
            aria-label="Paper result"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-rule bg-paper-warm/70 px-4 py-3.5 dark:border-rule-dark dark:bg-white/[0.03]">
              <p className="text-[13px] font-print text-graphite dark:text-paper/80">
                Paper 1 marked
              </p>
              <div className="flex items-center gap-4 text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                <span>
                  {correctCount} / {questions.length} correct
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {best != null ? `Best ${best}%` : 'Saved'}
                </span>
              </div>
            </div>

            <QuizResults
              questions={review}
              answers={answers}
              onRestart={restart}
              testId="trial-mcq-results"
              setKey={`trial/${trial.id}/${paper.id}`}
              setLabel={`${trial.subject} · ${paper.name}`}
              explainHref={`/trials/${trial.id}/paper/${paper.id}`}
              subject={trial.subject}
              chapter={paper.name}
              topic={`${trial.subject} · ${paper.name}`}
              seconds={seconds}
            />

            <div className="mt-6">
              <Link
                to={`/trials/${trial.id}`}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-print text-graphite-muted transition-colors hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                Trial overview
              </Link>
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
                  <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                    of {questions.length} · choose one answer
                  </span>
                </div>
                <span className="mt-0.5 shrink-0 border border-graphite/20 px-2 py-1 text-[11.5px] font-print text-graphite-muted dark:border-paper/20 dark:text-paper/50">
                  1 mark
                </span>
              </div>

              <div className="card-region py-6">
                {/* Question text is read, not sketched: a plain sans reads faster
                    than the handwriting face, same as the chapter practice. */}
                <div className="font-sans text-[1.1rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.25rem]">
                  <Markdown>{question.stem}</Markdown>
                </div>

                <div role="group" aria-label={`Question ${index + 1} options`} className="mt-7 space-y-2.5">
                  {question.choices.map((choice, choiceIndex) => {
                    const selected = answers[index] === choiceIndex
                    return (
                      <button
                        key={choiceIndex}
                        type="button"
                        onClick={() => choose(choiceIndex)}
                        aria-pressed={selected}
                        className={`tap flex w-full items-start gap-3.5 border px-4 py-3.5 text-left transition-colors ${
                          selected
                            ? 'border-school bg-school-50 dark:border-school-light/45 dark:bg-school-light/[0.08]'
                            : 'border-rule bg-surface-light hover:border-graphite/35 hover:bg-paper-warm/60 dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/30 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <span
                          className={`mt-[-0.05rem] grid h-7 w-7 shrink-0 place-items-center border text-[12px] font-bold ${
                            selected
                              ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                              : 'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
                          }`}
                          aria-hidden="true"
                        >
                          {LETTERS[choiceIndex]}
                        </span>
                        <span className="min-w-0 flex-1 text-[14px] leading-relaxed text-graphite-soft dark:text-paper/75 sm:text-[15px]">
                          <Markdown className="!my-0">{choice}</Markdown>
                        </span>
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
                  className="tap inline-flex h-10 items-center gap-1.5 border border-rule px-3.5 text-[12.5px] font-print text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite disabled:cursor-not-allowed disabled:opacity-35 dark:border-rule-dark dark:text-paper/55 dark:hover:border-paper/30 dark:hover:text-paper"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>

                <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
                  {answers[index] != null ? 'Answered' : 'Not answered'}
                </span>

                <button
                  type="button"
                  onClick={() => setIndex((current) => Math.min(questions.length - 1, current + 1))}
                  disabled={index === questions.length - 1}
                  className="tap inline-flex h-10 items-center gap-1.5 bg-graphite px-4 text-[12.5px] font-semibold text-paper transition-colors hover:bg-school disabled:cursor-not-allowed disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-40 dark:bg-paper dark:text-graphite dark:hover:bg-school-light dark:disabled:bg-transparent dark:disabled:text-paper/30"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>

            <aside className="lg:sticky lg:top-24">
              <details className="border border-rule bg-surface-light card-inset dark:border-rule-dark dark:bg-surface-dark lg:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-3 text-[13px] font-print text-graphite dark:text-paper">
                  <span>Answer sheet</span>
                  <span className="text-graphite-muted dark:text-paper/40">
                    {answeredCount} / {questions.length}
                  </span>
                </summary>
                <div className="mt-3">
                  <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
                </div>
              </details>

              <div className="hidden border border-rule bg-surface-light card-inset dark:border-rule-dark dark:bg-surface-dark lg:block">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[13px] font-print text-graphite dark:text-paper/80">Answer sheet</p>
                  <span className="text-[12.5px] font-semibold tabular-nums text-graphite-muted dark:text-paper/45">
                    {answeredCount} / {questions.length}
                  </span>
                </div>
                <div className="mt-3">
                  <SheetGrid questions={questions} answers={answers} index={index} onJump={jump} />
                </div>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-print text-graphite-muted dark:text-paper/40">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 bg-graphite dark:bg-paper/60" aria-hidden="true" />
                    Answered
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 border border-rule dark:border-rule-dark" aria-hidden="true" />
                    Empty
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 bg-school dark:bg-school-light" aria-hidden="true" />
                    Current
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 border border-rule bg-paper-warm/60 p-3 text-[12px] leading-5 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/55">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
                <span>Answers stay hidden until you finish. Your draft is saved on this device.</span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <FinishDialog
        open={confirmOpen && !finished}
        title={`${unanswered} ${unanswered === 1 ? 'question is' : 'questions are'} unanswered.`}
        body="Unanswered questions score zero. You can return to the paper or finish now and review every answer."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={finishNow}
      />
    </div>
  )
}
