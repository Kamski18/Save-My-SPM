import { useEffect, useMemo, useState } from 'react'
import { useLanguage, useStopwatch } from '../lib/hooks'
import { t } from '../lib/i18n'
import QuizResults, { explanationOf } from './QuizResults'
import { LevelSwitch, QuizQuestion } from './ui/question'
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
      <div className="sheet panel-inset text-sm text-graphite-muted dark:text-paper/50">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  const question = list[index] || list[0]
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
      {tagged && (
        <LevelSwitch
          value={active}
          has={(level) => available.includes(level)}
          onPick={setDifficulty}
        />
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
        <QuizQuestion
          question={question}
          explanation={explanationOf(question)}
          index={index}
          total={list.length}
          selected={selected}
          shown={show}
          onPick={pick}
          onToggle={() => setShow((value) => !value)}
          onNext={next}
        />
      )}
    </div>
  )
}
