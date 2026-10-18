import { useState, useEffect, useMemo } from 'react'
import { Check, X, ChevronRight } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'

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

function pill(active, disabled = false) {
  const base =
    'inline-flex items-center h-8 px-3 rounded-full text-xs font-semibold border transition-colors'
  if (disabled) {
    return `${base} border-ink-200 dark:border-ink-800 text-ink-300 dark:text-ink-600 cursor-not-allowed`
  }
  if (active) return `${base} bg-primary-700 text-white border-primary-700`
  return `${base} bg-white dark:bg-surface-dark text-ink-700 dark:text-ink-200 border-ink-200 dark:border-ink-800 hover:border-accent/60`
}

export default function TopicQuiz({ topics = [], activeTopicId = null }) {
  const { lang } = useLanguage()

  // Only topics that actually carry questions can be practised.
  const quizTopics = useMemo(
    () => topics.filter((tp) => DIFFICULTIES.some((d) => hasQuestions(tp, d))),
    [topics],
  )

  const [topicId, setTopicId] = useState('')
  const [picked, setPicked] = useState('easy')
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)

  // Follow the topic the reader is looking at in the Notes tab. They can still
  // pick another topic manually; the observer re-syncs on the next scroll.
  useEffect(() => {
    if (activeTopicId == null) return
    const id = String(activeTopicId)
    if (!quizTopics.some((tp) => String(tp.id) === id)) return
    setTopicId(id)
    setIndex(0)
    setSelected(null)
  }, [activeTopicId, quizTopics])

  // Default to the first quiz topic on first render.
  useEffect(() => {
    if (!topicId && quizTopics.length) setTopicId(String(quizTopics[0].id))
  }, [topicId, quizTopics])

  const topic = quizTopics.find((tp) => String(tp.id) === topicId) || quizTopics[0] || null
  const available = DIFFICULTIES.filter((d) => hasQuestions(topic, d))
  // If the picked difficulty is empty for this topic, fall back to one that is.
  const difficulty = available.includes(picked) ? picked : available[0]
  const questions = topic?.quiz?.[difficulty] || []
  const question = questions[index] || null
  const answered = selected !== null && question != null
  const isCorrect = answered && selected === question.answer

  function reset() {
    setIndex(0)
    setSelected(null)
  }

  function next() {
    if (questions.length < 2) {
      setSelected(null)
      return
    }
    setIndex((i) => (i + 1) % questions.length)
    setSelected(null)
  }

  if (!quizTopics.length) {
    return (
      <div className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-6 md:p-8 text-sm text-ink-500">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  return (
    <div data-testid="topic-quiz" className="space-y-4">
      {/* Topic picker — only needed when the chapter has several quiz topics */}
      {quizTopics.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mr-1">
            {t(lang, 'chooseTopic')}
          </span>
          {quizTopics.map((tp) => (
            <button
              key={tp.id}
              onClick={() => {
                setTopicId(String(tp.id))
                reset()
              }}
              className={pill(String(tp.id) === topicId)}
            >
              {tp.id} · {tp.title}
            </button>
          ))}
        </div>
      )}

      {/* Difficulty picker */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mr-1">
          {t(lang, 'difficulty')}
        </span>
        {DIFFICULTIES.map((d) => {
          const empty = !hasQuestions(topic, d)
          return (
            <button
              key={d}
              disabled={empty}
              onClick={() => {
                setPicked(d)
                reset()
              }}
              data-testid={`quiz-difficulty-${d}`}
              className={pill(d === difficulty, empty)}
            >
              {t(lang, d)}
            </button>
          )
        })}
      </div>

      {/* Question */}
      <div className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-5 md:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
            {t(lang, 'questionProgress')} {index + 1} / {questions.length}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-ink-400 font-bold">
            {t(lang, difficulty)}
          </span>
        </div>

        <div className="mt-3 font-serif text-lg md:text-xl text-ink-900 dark:text-ink-50 leading-snug">
          <Markdown>{question.q}</Markdown>
        </div>

        <div className="mt-5 space-y-2.5">
          {question.choices.map((choice, i) => {
            const isAnswer = i === question.answer
            const isPicked = i === selected
            // Base → correct (green) → wrong pick (red) → untouched (dimmed).
            let cls =
              'border-ink-200 dark:border-ink-800 hover:border-accent hover:bg-accent/5'
            let badge = 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-200'
            if (answered && isAnswer) {
              cls = 'border-green-500 bg-green-50 dark:bg-green-500/15'
              badge = 'bg-green-600 text-white'
            } else if (answered && isPicked) {
              cls = 'border-red-500 bg-red-50 dark:bg-red-500/15'
              badge = 'bg-red-600 text-white'
            } else if (answered) {
              cls = 'border-ink-200 dark:border-ink-800 opacity-55'
            }
            return (
              <div
                key={i}
                role="button"
                tabIndex={answered ? -1 : 0}
                aria-disabled={answered}
                onClick={() => {
                  if (!answered) setSelected(i)
                }}
                onKeyDown={(e) => {
                  if (!answered && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    setSelected(i)
                  }
                }}
                data-testid={`quiz-choice-${i}`}
                className={`w-full flex items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${answered ? 'cursor-default' : 'cursor-pointer'} ${cls}`}
              >
                <span
                  className={`shrink-0 inline-grid place-items-center w-7 h-7 rounded-full text-xs font-bold ${badge}`}
                >
                  {LETTERS[i]}
                </span>
                <div className="min-w-0 flex-1 text-sm md:text-base text-ink-800 dark:text-ink-100 leading-relaxed">
                  <Markdown className="!my-0">{choice}</Markdown>
                </div>
                {answered && isAnswer && (
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
                )}
                {answered && isPicked && !isAnswer && (
                  <X className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </div>
            )
          })}
        </div>

        {answered && (
          <div
            data-testid="quiz-feedback"
            className={`mt-4 rounded-xl border-l-4 p-3 text-sm font-semibold ${
              isCorrect
                ? 'border-green-500 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-300'
                : 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
            }`}
          >
            {isCorrect
              ? t(lang, 'correct')
              : `${t(lang, 'wrong')} — ${t(lang, 'correctAnswer')}: ${LETTERS[question.answer]}`}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            onClick={next}
            data-testid="quiz-next"
            disabled={!answered}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold bg-primary-700 text-white hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {t(lang, 'nextQuestion')}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
