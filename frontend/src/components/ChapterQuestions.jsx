import { useEffect, useMemo, useState } from 'react'
import { Check, X, Eye, EyeOff, ChevronRight } from 'lucide-react'
import { useLanguage, useStopwatch } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'
import QuizResults, { LETTERS, isMcqQuestion, explanationOf } from './QuizResults'
import { shuffleQuestions } from '../lib/quiz-choices'
import { shuffleWithSeed } from '../lib/shuffle'

// Practises the questions of a chapter, one at a time.
//
// A question is a multiple-choice question when it carries `choices` (array) and
// `answer` (0-based index of the correct choice). Both the question, the choices
// and the explanation may contain Markdown/LaTeX. Questions without `choices`
// fall back to the classic "reveal the answer" behaviour, so older chapters keep
// working while their questions are being converted.
//
// Questions may also carry `difficulty` ("easy" | "medium" | "hard"). When they
// do, a difficulty picker is shown and one set is practised at a time; sets with
// no questions are shown but disabled.
//
// After the last question of a set is answered the button becomes "View result"
// and a summary of every question, the picked answer and the correct answer is
// shown so the reader can review their mistakes.
const DIFFICULTIES = ['easy', 'medium', 'hard']

// A question may carry a Malay mirror (`qBm`, `choicesBm`, `aBm`). The BM
// choices are authored in the same order as the English ones, so `answer`
// still points at the right option in either language.
function inLang(question, lang) {
  if (lang !== 'bm' || !question.qBm) return question
  return {
    ...question,
    q: question.qBm,
    choices: question.choicesBm || question.choices,
    a: question.aBm || question.a,
  }
}

function optionClass(active, disabled = false) {
  const base =
    'tap inline-flex h-8 items-center rounded-lg border px-2.5 text-[12.5px] font-semibold transition-colors'
  if (disabled) {
    return `${base} cursor-not-allowed border-rule/60 text-graphite-muted/40 dark:border-rule-dark/60 dark:text-paper/20`
  }
  if (active) {
    return `${base} border-school bg-school text-white shadow-sm dark:border-school-light dark:bg-school-light dark:text-graphite`
  }
  return `${base} border-rule bg-surface-light text-graphite-soft hover:border-school/40 hover:bg-school-50 hover:text-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper/60 dark:hover:border-school-light/30 dark:hover:bg-school-light/10 dark:hover:text-school-light`
}

export default function ChapterQuestions({
  questions = [],
  shuffleOrder = false,
  lang: noteLang = 'en',
  setMeta = null,
}) {
  const questionsInLang = useMemo(
    () => questions.map((question) => inLang(question, noteLang)),
    [questions, noteLang],
  )
  const { lang } = useLanguage()
  const [difficulty, setDifficulty] = useState(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [show, setShow] = useState(false)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)
  const seconds = useStopwatch(!showResult)
  // Random once per visit, so a shuffled set (Chemistry) changes order each
  // time but stays fixed while the reader answers.
  const [sessionSeed, setSessionSeed] = useState(() => Math.random().toString(36).slice(2))

  // Only offer the picker when at least one question is tagged.
  const available = DIFFICULTIES.filter((item) =>
    questionsInLang.some((question) => question.difficulty === item),
  )
  const tagged = available.length > 0
  const active = tagged ? (available.includes(difficulty) ? difficulty : available[0]) : null
  // Options are reordered per question (see lib/quiz-choices). MCQ sets keep
  // their authored question order unless the subject asks for a shuffled run
  // (Chemistry). An open-ended set is always shuffled below. Either way the
  // order stays fixed while answering, so the indexes in `answers` remain valid
  // for the end-of-set review.
  const list = useMemo(() => {
    const set = tagged
      ? questionsInLang.filter((question) => question.difficulty === active)
      : questionsInLang
    // Open-ended sets have no choices to shuffle, so question order is the only
    // thing that can vary. Chemistry also asks for a fresh order on each run.
    const ordered =
      shuffleOrder || !set.some((question) => question.choices?.length)
        ? shuffleWithSeed(set, sessionSeed)
        : set
    return shuffleQuestions(ordered, `chapter-${active || 'all'}`)
  }, [questionsInLang, tagged, active, sessionSeed, shuffleOrder])

  // Restart the run whenever the question set or difficulty changes.
  useEffect(() => {
    setIndex(0)
    setSelected(null)
    setShow(false)
    setAnswers({})
    setShowResult(false)
  }, [questionsInLang, active])

  if (!questionsInLang.length) {
    return (
      <div className="border border-rule bg-surface-light panel-inset text-sm text-graphite-muted dark:border-rule-dark dark:bg-surface-dark dark:text-paper/50">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  const question = list[index] || list[0]
  const mcq = isMcqQuestion(question)
  const answered = mcq ? selected !== null : show
  const isCorrect = mcq && selected === question.answer
  const explanation = explanationOf(question)
  const isLast = index === list.length - 1

  function pick(choice) {
    setSelected(choice)
    setAnswers((previous) => ({ ...previous, [index]: choice }))
  }

  function next() {
    if (isLast) {
      setShowResult(true)
      return
    }
    setIndex((current) => current + 1)
    setSelected(null)
    setShow(false)
  }

  function restart() {
    setIndex(0)
    setSelected(null)
    setShow(false)
    setAnswers({})
    setShowResult(false)
    // A retry is a new run: give a shuffled set a fresh random order.
    setSessionSeed(Math.random().toString(36).slice(2))
  }

  return (
    <div data-testid="chapter-questions" className="space-y-4">
      {/* Difficulty picker — only for questions that carry a difficulty tag */}
      {tagged && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
            {t(lang, 'difficulty')}
          </span>
          {DIFFICULTIES.map((item) => {
            const empty = !questionsInLang.some((question) => question.difficulty === item)
            return (
              <button
                key={item}
                type="button"
                disabled={empty}
                onClick={() => setDifficulty(item)}
                data-testid={`quiz-difficulty-${item}`}
                className={optionClass(item === active, empty)}
              >
                {t(lang, item)}
              </button>
            )
          })}
        </div>
      )}

      {showResult ? (
        <QuizResults
          questions={list}
          answers={answers}
          onRestart={restart}
          testId="chapter-results"
          // One set per difficulty, so targets and challenges follow the level
          // the reader actually practised.
          setKey={setMeta ? `chapter/${setMeta.subject}/${setMeta.chapter}/${active || 'all'}` : ''}
          setLabel={setMeta ? `${setMeta.title || setMeta.chapter} · ${active || 'all'}` : ''}
          subject={setMeta?.subject}
          chapter={setMeta?.chapter}
          topic={setMeta ? `${setMeta.title || setMeta.chapter} · ${active || 'all'}` : ''}
          seconds={seconds}
        />
      ) : (
        <div className="border border-rule bg-surface-light card-inset-lg shadow-card dark:border-rule-dark dark:bg-surface-dark">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
              {t(lang, 'questionProgress')} {String(index + 1).padStart(2, '0')} /{' '}
              {String(list.length).padStart(2, '0')}
            </span>
            {tagged && (
              <span className="rounded-sm border border-school/15 bg-school-50 px-2.5 py-1 text-[12.5px] font-print text-school dark:border-school-light/15 dark:bg-school-light/10 dark:text-school-light">
                {t(lang, active)}
              </span>
            )}
          </div>

          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-paper-warm dark:bg-white/10">
            <div
              className="h-full rounded-full bg-school transition-[width] duration-300 dark:bg-school-light"
              style={{ width: `${((index + 1) / list.length) * 100}%` }}
            />
          </div>

          {/* Question text is read, not sketched: a plain sans reads faster than
              the handwriting face. */}
          <div className="mt-5 font-sans text-[1.05rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.15rem]">
            <Markdown>{question.q}</Markdown>
          </div>

          {mcq ? (
            <>
              <div className="mt-5 space-y-2">
                {question.choices.map((choice, choiceIndex) => {
                  const isAnswer = choiceIndex === question.answer
                  const isPicked = choiceIndex === selected
                  let choiceClass =
                    'border-rule bg-surface-light hover:border-school/40 hover:bg-school-50/50 dark:border-rule-dark dark:bg-surface-dark dark:hover:border-school-light/30 dark:hover:bg-school-light/[0.06]'
                  let badgeClass =
                    'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
                  if (answered && isAnswer) {
                    choiceClass =
                      'border-emerald-500/40 bg-emerald-50 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    badgeClass = 'border-emerald-600 bg-emerald-600 text-white'
                  } else if (answered && isPicked) {
                    choiceClass =
                      'border-red-500/40 bg-red-50 dark:border-red-400/30 dark:bg-red-400/10'
                    badgeClass = 'border-red-600 bg-red-600 text-white'
                  } else if (answered) {
                    choiceClass = 'border-rule/60 opacity-55 dark:border-rule-dark/60'
                  }
                  return (
                    <div
                      key={choiceIndex}
                      role="button"
                      tabIndex={answered ? -1 : 0}
                      aria-disabled={answered}
                      onClick={() => {
                        if (!answered) pick(choiceIndex)
                      }}
                      onKeyDown={(event) => {
                        if (!answered && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault()
                          pick(choiceIndex)
                        }
                      }}
                      data-testid={`quiz-choice-${index}-${choiceIndex}`}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      } ${choiceClass}`}
                    >
                      <span
                        className={`inline-grid h-7 w-7 shrink-0 place-items-center rounded-md border text-[12.5px] font-bold ${badgeClass}`}
                      >
                        {LETTERS[choiceIndex]}
                      </span>
                      <div className="min-w-0 flex-1 text-[14.5px] leading-relaxed text-graphite-soft dark:text-paper/70 sm:text-sm">
                        <Markdown className="!my-0">{choice}</Markdown>
                      </div>
                      {answered && isAnswer && (
                        <Check
                          className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      )}
                      {answered && isPicked && !isAnswer && (
                        <X
                          className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  )
                })}
              </div>

              {answered && (
                <div
                  data-testid={`quiz-feedback-${index}`}
                  className={`mt-3 rounded-xl border callout-inset text-[14.5px] font-semibold ${
                    isCorrect
                      ? 'border-emerald-500/25 bg-emerald-50 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300'
                      : 'border-red-500/25 bg-red-50 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300'
                  }`}
                >
                  {isCorrect
                    ? t(lang, 'correct')
                    : `${t(lang, 'wrong')}. ${t(lang, 'correctAnswer')}: ${LETTERS[question.answer]}`}
                </div>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShow((value) => !value)}
                data-testid={`quiz-toggle-${index}`}
                className="tap mt-5 inline-flex h-9 items-center gap-2 border border-rule bg-surface-light px-3 text-[13.5px] font-semibold text-graphite-soft transition-colors hover:border-school/40 hover:text-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper/65 dark:hover:border-school-light/30 dark:hover:text-school-light"
              >
                {show ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
                {show ? t(lang, 'hideAnswer') : t(lang, 'showAnswer')}
              </button>
              {show && (
                <div className="mt-3 rounded-xl border border-rule bg-paper-warm callout-inset text-[14.5px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/70">
                  <Markdown>{question.a}</Markdown>
                </div>
              )}
            </>
          )}

          {answered && explanation && (
            <div className="mt-3 rounded-xl border border-rule bg-paper-warm callout-inset text-[14.5px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/70">
              <div className="mb-2 text-[12.5px] font-print text-school dark:text-school-light">
                {t(lang, 'explanation')}
              </div>
              <Markdown>{explanation}</Markdown>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={next}
              data-testid="quiz-next"
              disabled={!answered}
              className="tap inline-flex h-10 items-center gap-2 rounded-lg bg-school px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-school-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLast ? t(lang, 'viewResult') : t(lang, 'nextQuestion')}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
