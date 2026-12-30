import { useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import Markdown from '../Markdown'
import AskLink from './ask-link'
import ClozePart from './cloze-part'
import { KEEP_LINES, QuestionFigures } from './paper-figure'
import { trialTitle } from './paper-header'
import ProgressRing from '../ui/progress-ring'
import { Choice, Explanation, markedState } from '../ui/question'
import { getTrial, getTrialPaper } from '../../content/trials'
import { isRightChoice, partScore } from '../../lib/trials'
import { useT } from '../../lib/i18n'

function questionMax(question) {
  return question.parts.reduce((total, part) => total + part.marks, 0)
}

// Where a question came from, above the question itself.
function QuestionHead({ question, tag, children }) {
  const { t } = useT()
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="num num-lg">{question.n}</span>
        <div className="min-w-0 pt-1">
          <h4 className="font-print text-[17px] font-normal leading-6 text-graphite dark:text-paper">
            <span className="sr-only">
              {t('questionWord')} {question.n},{' '}
            </span>
            {question.trialLabel}
          </h4>
          {children}
        </div>
      </div>
      {tag}
    </header>
  )
}

// Offered once the answer is out, so asking never spoils the question.
function AskAbout({ question, paperId }) {
  const paper = question.trial && getTrialPaper(question.trial.id, paperId)
  return paper ? <AskLink trial={question.trial} paper={paper} n={question.n} className="mt-2" /> : null
}

function McqCard({ question, picked, onPick, onTryAgain }) {
  const { t } = useT()
  const checked = picked != null
  const gotIt = checked && isRightChoice(question, picked)

  return (
    <article data-testid={`topical-p1-${question.key}`} className="sheet card-inset-lg">
      <QuestionHead question={question} />
      <div className={`mt-4 text-[1.15rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.25rem] ${KEEP_LINES}`}>
        <Markdown>{question.stem}</Markdown>
      </div>
      <QuestionFigures question={question} />

      <div className="mt-5 space-y-2.5" role="group" aria-label={t('study_answerChoices')}>
        {question.choices.map((choice, index) => (
          <Choice
            key={index}
            index={index}
            done={checked}
            state={checked ? markedState(index, picked, question) : undefined}
            onPick={() => onPick(index)}
          >
            {choice}
          </Choice>
        ))}
      </div>

      <div className={checked ? 'mt-4 flex items-center justify-between gap-3' : ''}>
        <p role="status" className={checked ? `title-card ${gotIt ? 'good' : 'bad'}` : 'sr-only'}>
          {checked && t(gotIt ? 'correct' : 'wrong')}
        </p>
        {checked && (
          <button type="button" onClick={onTryAgain} className="tap btn btn-quiet">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('tryAgain')}
          </button>
        )}
      </div>

      {checked && question.a && <Explanation className="mt-4">{question.a}</Explanation>}
      {checked && <AskAbout question={question} paperId="paper-1" />}
    </article>
  )
}

function ClozeCard({ question, values, checked, onChange, onCheck, onReset }) {
  const { t } = useT()
  return (
    <article data-testid={`topical-p2-${question.key}`} className="sheet card-inset-lg">
      <QuestionHead question={question} tag={<span className="tag">{t('marksCount', { n: questionMax(question) })}</span>}>
        {question.stimulus && (
          <div className={`mt-1 max-w-2xl text-[16px] leading-6 text-graphite-soft dark:text-paper/65 ${KEEP_LINES}`}>
            <Markdown>{question.stimulus}</Markdown>
          </div>
        )}
      </QuestionHead>

      <div className="mt-5 divide-y-2 divide-graphite/10 dark:divide-paper/10">
        {question.parts.map((part) => {
          const partKey = `${question.key}-${part.id}`
          return (
            <ClozePart
              key={partKey}
              part={part}
              alone={question.parts.length === 1}
              values={values[partKey] || []}
              checked={Boolean(checked[partKey])}
              onChange={(next) => onChange(partKey, next)}
              onCheck={() => onCheck(partKey)}
              onReset={() => onReset(partKey)}
            />
          )
        })}
      </div>
      {question.parts.some((part) => checked[`${question.key}-${part.id}`]) && <AskAbout question={question} paperId="paper-2" />}
    </article>
  )
}

// Answer-first practice: the student picks MCQ letters and completes cloze
// blanks before the explanation or marking scheme becomes available. Marks are
// session-only and never touch a saved paper attempt.
export default function TopicalStudy({ topic, sources }) {
  const { t } = useT()
  const [p1Picks, setP1Picks] = useState(() => ({}))
  const [p2Values, setP2Values] = useState(() => ({}))
  const [p2Checked, setP2Checked] = useState(() => ({}))

  useEffect(() => {
    setP1Picks({})
    setP2Values({})
    setP2Checked({})
  }, [topic.id])

  // Question numbers repeat across trials, so every question and part key is
  // namespaced by trial before it reaches state or a test id.
  const p1 = useMemo(
    () =>
      sources.flatMap((source) => {
        const trial = getTrial(source.trialId)
        const trialLabel = trial ? trialTitle(trial) : source.trialId

        return source.paper1.questions
          .filter((question) => source.paper1Numbers.includes(question.n))
          .sort((a, b) => a.n - b.n)
          .map((question) => ({
            ...question,
            key: `${source.trialId}-${question.n}`,
            trial,
            trialLabel,
          }))
      }),
    [sources],
  )

  const p2 = useMemo(
    () =>
      sources.flatMap((source) => {
        const trial = getTrial(source.trialId)
        const trialLabel = trial ? trialTitle(trial) : source.trialId

        return (source.paper2?.sections ?? [])
          .flatMap((section) =>
            section.questions.map((question) => ({ ...question, section: section.id })),
          )
          .filter((question) => source.paper2Numbers.includes(question.n))
          .sort((a, b) => a.n - b.n)
          .map((question) => ({
            ...question,
            key: `${source.trialId}-${question.n}`,
            trial,
            trialLabel,
          }))
      }),
    [sources],
  )

  const p1Keys = useMemo(() => p1.map((question) => question.key), [p1])
  const p2PartIds = useMemo(
    () => p2.flatMap((question) => question.parts.map((part) => `${question.key}-${part.id}`)),
    [p2],
  )

  const p1Answered = p1Keys.filter((key) => p1Picks[key] != null).length
  const p2CheckedCount = p2PartIds.filter((key) => p2Checked[key]).length
  const totalItems = p1Keys.length + p2PartIds.length
  const doneItems = p1Answered + p2CheckedCount
  const allDone = totalItems > 0 && doneItems === totalItems

  const p1Correct = p1.reduce(
    (total, question) => total + (isRightChoice(question, p1Picks[question.key]) ? 1 : 0),
    0,
  )
  const p2Marks = p2.reduce(
    (total, question) =>
      total +
      question.parts.reduce(
        (sum, part) => {
          const partKey = `${question.key}-${part.id}`
          return sum + (p2Checked[partKey] ? partScore(part, p2Values[partKey]) : 0)
        },
        0,
      ),
    0,
  )
  const p2TotalMarks = p2.reduce((total, question) => total + questionMax(question), 0)

  function resetSet() {
    setP1Picks({})
    setP2Values({})
    setP2Checked({})
  }

  function retryQuestion(key) {
    setP1Picks((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function changePart(partId, next) {
    setP2Values((previous) => ({ ...previous, [partId]: next }))
  }

  function checkPart(partId) {
    setP2Checked((previous) => ({ ...previous, [partId]: true }))
  }

  function resetPart(partId) {
    setP2Checked((previous) => ({ ...previous, [partId]: false }))
  }

  if (!p1.length && !p2.length) {
    return <p className="title-card">{t('study_noneTagged')}</p>
  }

  const papers = [
    p1.length > 0 && {
      id: 'topical-paper-1',
      name: 'community_paper1',
      line: `${p1Answered}/${p1.length}${p1Answered > 0 ? `, ${p1Correct} ${t('resultCorrect')}` : ''}`,
      cards: p1.map((question) => (
        <McqCard
          key={question.key}
          question={question}
          picked={p1Picks[question.key]}
          onPick={(index) => setP1Picks((previous) => ({ ...previous, [question.key]: index }))}
          onTryAgain={() => retryQuestion(question.key)}
        />
      )),
    },
    p2.length > 0 && {
      id: 'topical-paper-2',
      name: 'community_paper2',
      line: `${p2CheckedCount}/${p2PartIds.length}${p2CheckedCount > 0 ? `, ${p2Marks}/${p2TotalMarks} ${t('marksLabel')}` : ''}`,
      cards: p2.map((question) => (
        <ClozeCard
          key={question.key}
          question={question}
          values={p2Values}
          checked={p2Checked}
          onChange={changePart}
          onCheck={checkPart}
          onReset={resetPart}
        />
      )),
    },
  ].filter(Boolean)

  return (
    <div>
      <div className="flex items-center gap-4">
        <ProgressRing size={76} stroke={9} percent={(doneItems / totalItems) * 100} label={t('study_progressLabel')}>
          <span className="text-[1.5rem] text-graphite dark:text-paper">
            {doneItems}/{totalItems}
          </span>
        </ProgressRing>
        <p role="status" data-testid={allDone ? 'topical-complete' : undefined} className="title-section">
          {allDone && t('study_setComplete')}
        </p>
        <button type="button" onClick={resetSet} disabled={doneItems === 0} className="tap ml-auto btn btn-quiet">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('study_startOver')}
        </button>
      </div>

      {papers.map((paper) => (
        <section key={paper.id} aria-labelledby={paper.id} className="mt-9">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h3 id={paper.id} className="title-section">
              {t(paper.name)}
            </h3>
            <span className="small-print tabular-nums">{paper.line}</span>
          </div>
          <div className="space-y-4">{paper.cards}</div>
        </section>
      ))}
    </div>
  )
}
