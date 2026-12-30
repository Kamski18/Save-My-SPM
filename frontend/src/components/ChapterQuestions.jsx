import { useMemo } from 'react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import QuizResults, { explanationOf } from './QuizResults'
import { LevelSwitch, QuizQuestion } from './ui/question'
import { shuffleQuestions } from '../lib/quiz-choices'
import { useQuizPlace, useQuizRun } from '../lib/quiz-run'
import { shuffleWithSeed } from '../lib/shuffle'
import { LEVELS, inLang, ofLevel, topicQuestions } from '../lib/topic-questions'

// Practises the questions of a chapter, one at a time: the chapter's own bank,
// or the questions of one topic.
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

const titleIn = (topic, lang) => (lang === 'bm' && topic.titleBm) || topic.title

export default function ChapterQuestions({ questions: bank = [], topics = [], shuffleOrder = false, lang: noteLang = 'en', setMeta }) {
  const { lang } = useLanguage()
  const { subject, chapter } = setMeta
  const [place, setPlace] = useQuizPlace(`${subject}/${chapter}`)

  const topicSets = useMemo(
    () => topics.map((topic) => ({ topic, questions: topicQuestions(topic, bank) })).filter((set) => set.questions.length > 0),
    [topics, bank],
  )
  const picked = topicSets.find((set) => String(set.topic.id) === place.scope) || (bank.length ? null : topicSets[0])
  const topic = picked?.topic || null
  const questions = picked ? picked.questions : bank

  // Only offer the picker when at least one question is tagged.
  const available = LEVELS.filter((level) => questions.some((question) => question.difficulty === level))
  const tagged = available.length > 0
  const active = tagged ? (available.includes(place.level) ? place.level : available[0]) : 'all'
  const set = useMemo(() => ofLevel(questions, active), [questions, active])

  // One set per difficulty, so targets and challenges follow the level the
  // reader actually practised.
  const setKey = topic ? `topic/${subject}/${chapter}/${topic.id}/${active}` : `chapter/${subject}/${chapter}/${active}`
  const name = topic ? `Topic ${topic.id} · ${topic.title}` : setMeta.title || chapter
  const setLabel = `${name} · ${active}`
  const { run, update, restart } = useQuizRun(setKey, set.length)

  // Options are reordered per question (see lib/quiz-choices). MCQ sets keep
  // their authored question order unless the subject asks for a shuffled run
  // (Chemistry); an open-ended set has no choices to shuffle, so its question
  // order is the only thing that can vary. The order is worked out on the English
  // text for both languages, so switching language mid-set keeps every answer.
  const order = useMemo(() => {
    const ordered = !topic && (shuffleOrder || !set.some((question) => question.choices?.length)) ? shuffleWithSeed(set, run.seed) : set
    const positions = ordered.map((question) => ({ ...question, source: question, choices: question.choices?.map((_, index) => index) }))
    return shuffleQuestions(positions, topic ? `quiz-${topic.id}-${active}` : `chapter-${active}`)
  }, [set, topic, active, run.seed, shuffleOrder])
  const list = useMemo(
    () =>
      order.map(({ source, choices, answer }) => {
        const question = inLang(source, noteLang)
        return { ...question, choices: choices?.map((index) => question.choices[index]), answer }
      }),
    [order, noteLang],
  )

  if (!list.length) return <div className="sheet panel-inset text-sm text-graphite-muted dark:text-paper/65">{t(lang, 'noQuiz')}</div>

  const { index, answers } = run
  const question = list[index]

  return (
    <div data-testid="chapter-questions" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        {topicSets.length + (bank.length ? 1 : 0) > 1 && (
          <select
            value={topic ? String(topic.id) : ''}
            onChange={(event) => setPlace({ scope: event.target.value })}
            aria-label={t(lang, 'chooseTopic')}
            data-testid="quiz-scope"
            className="field !w-auto min-w-0 max-w-full"
          >
            {bank.length > 0 && <option value="">{t(lang, 'chapter_wholeChapter')}</option>}
            {topicSets.map((item) => (
              <option key={item.topic.id} value={String(item.topic.id)}>
                {item.topic.id} {titleIn(item.topic, noteLang)}
              </option>
            ))}
          </select>
        )}
        {tagged && <LevelSwitch value={active} has={(level) => available.includes(level)} onPick={(level) => setPlace({ level })} />}
      </div>

      {run.done ? (
        <QuizResults
          key={setKey}
          questions={list}
          answers={answers}
          onRestart={restart}
          testId="chapter-results"
          setKey={setKey}
          setLabel={setLabel}
          subject={subject}
          chapter={chapter}
          topic={topic ? name : setLabel}
          seconds={Math.round(run.spent / 1000)}
        />
      ) : (
        <QuizQuestion
          question={question}
          explanation={explanationOf(question)}
          index={index}
          total={list.length}
          selected={answers[index] ?? null}
          shown={run.shown}
          onPick={(choice) => update({ answers: { ...answers, [index]: choice } })}
          onToggle={() => update({ shown: !run.shown })}
          // Once the last question of this set is answered, show the result screen
          // instead of looping back to the first question.
          onNext={() => update(index === list.length - 1 ? { done: true } : { index: index + 1, shown: false })}
        />
      )}
    </div>
  )
}
