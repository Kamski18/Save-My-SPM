import { useState, useEffect, useMemo } from 'react'
import { Check, X, ChevronRight } from 'lucide-react'
import { useLanguage, useStopwatch } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'
import QuizResults from './QuizResults'
import { shuffleQuestions } from '../lib/quiz-choices'

// Multiple-choice quiz for the topics of the current chapter.
//
// Questions live on `topic.quiz[difficulty]` as `{ q, choices, answer }`, where
// `answer` is the 0-based index of the correct choice. Both the question and
// each choice may contain Markdown/LaTeX. Difficulty sets with no questions are
// shown but disabled, so an author can fill them in one at a time.
const DIFFICULTIES = ['easy', 'medium', 'hard']
const LETTERS = ['A', 'B', 'C', 'D']

function hasQuestions(topic, difficulty) {
  return !!topic?.quiz?.[difficulty]?.length
}

function optionClass(active, disabled = false) {
  const base =
    'tap inline-flex h-8 items-center rounded-lg border px-2.5 text-[12.5px] font-semibold transition-colors active:bg-paper-warm dark:active:bg-white/5'
  if (disabled) {
    return `${base} cursor-not-allowed border-rule/60 text-graphite-muted/40 dark:border-rule-dark/60 dark:text-paper/20`
  }
  if (active) {
    return `${base} border-school bg-school text-white shadow-sm dark:border-school-light dark:bg-school-light dark:text-graphite`
  }
  return `${base} border-rule bg-surface-light text-graphite-soft hover:border-school/40 hover:bg-school-50 hover:text-school dark:border-rule-dark dark:bg-surface-dark dark:text-paper/60 dark:hover:border-school-light/30 dark:hover:bg-school-light/10 dark:hover:text-school-light`
}

export default function TopicQuiz({ topics = [], activeTopicId = null, setMeta = null }) {
  const { lang } = useLanguage()

  // Only topics that actually carry questions can be practised.
  const quizTopics = useMemo(
    () => topics.filter((topic) => DIFFICULTIES.some((difficulty) => hasQuestions(topic, difficulty))),
    [topics],
  )

  const [topicId, setTopicId] = useState('')
  const [picked, setPicked] = useState('easy')
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)
  const seconds = useStopwatch(!showResult)

  // Follow the topic the reader is looking at in the Notes tab. They can still
  // pick another topic manually; the observer re-syncs on the next scroll.
  useEffect(() => {
    if (activeTopicId == null) return
    const id = String(activeTopicId)
    if (!quizTopics.some((topic) => String(topic.id) === id)) return
    setTopicId(id)
    setIndex(0)
    setSelected(null)
    setAnswers({})
    setShowResult(false)
  }, [activeTopicId, quizTopics])

  // Default to the first quiz topic on first render.
  useEffect(() => {
    if (!topicId && quizTopics.length) setTopicId(String(quizTopics[0].id))
  }, [topicId, quizTopics])

  const topic = quizTopics.find((item) => String(item.id) === topicId) || quizTopics[0] || null
  const available = DIFFICULTIES.filter((difficulty) => hasQuestions(topic, difficulty))
  // If the picked difficulty is empty for this topic, fall back to one that is.
  const difficulty = available.includes(picked) ? picked : available[0]
  // Options are reordered per question (see lib/quiz-choices). Shuffle the whole
  // set here so the indexes stored in `answers` and shown in the review match.
  const questions = useMemo(
    () => shuffleQuestions(topic?.quiz?.[difficulty] || [], `quiz-${topic?.id}-${difficulty}`),
    [topic, difficulty],
  )
  const question = questions[index] || null
  const answered = selected !== null && question != null
  const isCorrect = answered && selected === question.answer
  const isLast = index === questions.length - 1

  function reset() {
    setIndex(0)
    setSelected(null)
    setAnswers({})
    setShowResult(false)
  }

  function pick(choice) {
    setSelected(choice)
    setAnswers((previous) => ({ ...previous, [index]: choice }))
  }

  function next() {
    // Once the last question of this set is answered, show the result screen
    // instead of looping back to the first question.
    if (isLast) {
      setShowResult(true)
      return
    }
    setIndex((current) => current + 1)
    setSelected(null)
  }

  if (!quizTopics.length) {
    return (
      <div className="border border-rule bg-surface-light panel-inset text-sm text-graphite-muted dark:border-rule-dark dark:bg-surface-dark dark:text-paper/50">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  return (
    <div data-testid="topic-quiz" className="space-y-4">
      {/* Topic picker — only needed when the chapter has several quiz topics */}
      {quizTopics.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
            {t(lang, 'chooseTopic')}
          </span>
          {quizTopics.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTopicId(String(item.id))
                reset()
              }}
              className={`${optionClass(String(item.id) === topicId)} max-w-full`}
            >
              <span className="truncate">
                {item.id} · {item.title}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Difficulty picker */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
          {t(lang, 'difficulty')}
        </span>
        {DIFFICULTIES.map((item) => {
          const empty = !hasQuestions(topic, item)
          return (
            <button
              key={item}
              type="button"
              disabled={empty}
              onClick={() => {
                setPicked(item)
                reset()
              }}
              data-testid={`quiz-difficulty-${item}`}
              className={optionClass(item === difficulty, empty)}
            >
              {t(lang, item)}
            </button>
          )
        })}
      </div>

      {/* Question / result */}
      {showResult ? (
        <QuizResults
          questions={questions}
          answers={answers}
          onRestart={reset}
          testId="topic-results"
          setKey={
            setMeta ? `topic/${setMeta.subject}/${setMeta.chapter}/${topic?.id}/${difficulty}` : ''
          }
          setLabel={setMeta ? `Topic ${topic?.id} · ${topic?.title} · ${difficulty}` : ''}
          subject={setMeta?.subject}
          chapter={setMeta?.chapter}
          topic={setMeta ? `Topic ${topic?.id} · ${topic?.title}` : ''}
          seconds={seconds}
        />
      ) : (
        <div className="border border-rule bg-surface-light card-inset-lg shadow-card dark:border-rule-dark dark:bg-surface-dark">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
                {t(lang, 'topicNumber', { n: topic?.id })}
              </div>
              <div className="mt-0.5 truncate text-[14.5px] font-semibold text-graphite dark:text-paper">
                {topic?.title}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
                {t(lang, 'questionProgress')} {String(index + 1).padStart(2, '0')} /{' '}
                {String(questions.length).padStart(2, '0')}
              </span>
              <span className="rounded-sm border border-school/15 bg-school-50 px-2.5 py-1 text-[12.5px] font-print text-school dark:border-school-light/15 dark:bg-school-light/10 dark:text-school-light">
                {t(lang, difficulty)}
              </span>
            </div>
          </div>

          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-paper-warm dark:bg-white/10">
            <div
              className="h-full rounded-full bg-school transition-[width] duration-300 dark:bg-school-light"
              style={{ width: `${((index + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question text is read, not sketched: a plain sans reads faster than
              the handwriting face. */}
          <div className="mt-5 font-sans text-[1.05rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.15rem]">
            <Markdown>{question.q}</Markdown>
          </div>

          <div className="mt-5 space-y-2">
            {question.choices.map((choice, choiceIndex) => {
              const isAnswer = choiceIndex === question.answer
              const isPicked = choiceIndex === selected
              // Base → correct (green) → wrong pick (red) → untouched (dimmed).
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
                  data-testid={`quiz-choice-${choiceIndex}`}
                  className={`tap-row flex w-full items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
                    answered ? 'cursor-default' : 'cursor-pointer active:bg-paper-warm dark:active:bg-white/5'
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
                    <X className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                  )}
                </div>
              )
            })}
          </div>

          {answered && (
            <div
              data-testid="quiz-feedback"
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
