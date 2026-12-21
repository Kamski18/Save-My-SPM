import { useState, useEffect, useMemo } from 'react'
import { useLanguage, useStopwatch } from '../lib/hooks'
import { t } from '../lib/i18n'
import QuizResults from './QuizResults'
import { LevelSwitch, QuizQuestion } from './ui/question'
import { shuffleQuestions } from '../lib/quiz-choices'

// Multiple-choice quiz for the topics of the current chapter.
//
// Questions live on `topic.quiz[difficulty]` as `{ q, choices, answer }`, where
// `answer` is the 0-based index of the correct choice. Both the question and
// each choice may contain Markdown/LaTeX.
const DIFFICULTIES = ['easy', 'medium', 'hard']

function hasQuestions(topic, difficulty) {
  return !!topic?.quiz?.[difficulty]?.length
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
      <div className="sheet panel-inset text-sm text-graphite-muted dark:text-paper/50">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  return (
    <div data-testid="topic-quiz" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        {quizTopics.length > 1 && (
          <select
            value={topicId}
            onChange={(event) => {
              setTopicId(event.target.value)
              reset()
            }}
            aria-label={t(lang, 'chooseTopic')}
            className="field !w-auto max-w-full"
          >
            {quizTopics.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.id}. {item.title}
              </option>
            ))}
          </select>
        )}
        <LevelSwitch
          value={difficulty}
          has={(level) => hasQuestions(topic, level)}
          onPick={(level) => {
            setPicked(level)
            reset()
          }}
        />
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
        <QuizQuestion
          question={question}
          index={index}
          total={questions.length}
          selected={selected}
          onPick={pick}
          onNext={next}
        />
      )}
    </div>
  )
}
