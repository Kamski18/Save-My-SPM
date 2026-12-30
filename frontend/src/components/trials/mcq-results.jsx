import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, Flag, RotateCcw } from 'lucide-react'
import AskLink from './ask-link'
import { KEEP_LINES, QuestionFigures } from './paper-figure'
import { glideTo, landOn, slideIn } from './paper-motion'
import { trialsPath } from './paper-header'
import WhyTaps from '../redo/why-taps'
import PaperTarget from './paper-target'
import { MapGrid, MapKey } from './question-map'
import ScoreCard from './score-card'
import { NextStep, WeakChapters, useNextName } from './weak-chapters'
import ChallengeButton from '../ChallengeButton'
import ExplanationThread from '../community/explanation-thread'
import Markdown from '../Markdown'
import { Choice, Explanation, markedState } from '../ui/question'
import { trialSubjectName } from '../../content/trials'
import { useAccount } from '../../lib/account'
import { chapterScores, isMissed, markPaper, weakChapters } from '../../lib/paper-results'
import { changeRedo, redoId, withoutReasons } from '../../lib/redo'
import { recordPaper } from '../../lib/record-paper'
import { nextNewPaper } from '../../lib/trial-browse'
import { formatElapsed, getPaperRecord, hasAnswerKey, isFillQuestion, isQuestionAnswered, keepDraft, paperPath, useTrialRecords } from '../../lib/trials'
import { useT } from '../../lib/i18n'

const VERDICT = { right: 'correct', wrong: 'wrong', blank: 'pp_blank', unmarked: 'notMarked' }

// The shape the account store and the challenges read questions in.
const asQuizQuestion = (item, passages) => ({
  q: item.stem,
  choices: item.choices || [],
  answer: item.answer,
  type: item.type,
  accept: item.accept,
  needsKey: !hasAnswerKey(item),
  figure: item.figure,
  figures: item.figures,
  optionFigure: item.optionFigure,
  passage: passages.find((text) => text.id === item.passage),
  a: isFillQuestion(item) && hasAnswerKey(item) ? `Answer: ${item.answer}` : item.a || '',
})

function ReviewCard({ trial, paper, question, row, chosen, flagged, passage, thread }) {
  const { t } = useT()
  const fill = isFillQuestion(question)
  const explanation = question.a && question.a.trim() !== question.choices?.[question.answer]?.trim() ? question.a : ''
  return (
    <article id={`q${row.n}`} data-testid={`result-item-${row.index}`} data-state={row.state} className="sheet scroll-mt-4 card-inset-lg">
      <div className="flex items-center gap-3">
        <h3 className="flex items-center gap-3">
          <span className="sr-only">{t('questionWord')} </span>
          <span className="num num-lg">{row.n}</span>
        </h3>
        <span className={`title-card ${row.state === 'right' ? 'good' : row.state === 'unmarked' ? 'opacity-60' : 'bad'}`}>{t(VERDICT[row.state])}</span>
        {flagged && <Flag className="ml-auto h-5 w-5 fill-doodle-red text-doodle-red" role="img" aria-label={t('pp_flagged')} />}
      </div>

      {passage && (
        <details className="sheet-quiet mt-4 px-3.5 py-2.5">
          <summary className="cursor-pointer font-print text-[16px] text-graphite dark:text-paper/80">{passage.title}</summary>
          <div className={`mt-2.5 text-[16px] leading-7 text-graphite-soft dark:text-paper/70 ${KEEP_LINES}`}>
            <Markdown>{passage.text}</Markdown>
          </div>
        </details>
      )}

      <div className={`mt-4 text-[17px] leading-relaxed text-graphite dark:text-paper ${KEEP_LINES}`}>
        <Markdown>{question.stem}</Markdown>
      </div>
      <QuestionFigures question={question} />

      {fill ? (
        <dl className="mt-4 grid gap-2 text-[17px] text-graphite dark:text-paper">
          <div className="choice" data-state={row.state === 'right' ? 'right' : row.state === 'wrong' ? 'wrong' : undefined}>
            <dt className="small-print pt-1">{t('mcq_yourAnswer')}</dt>
            <dd>{chosen || '–'}</dd>
          </div>
          {row.state !== 'right' && (
            <div className="choice" data-state="right">
              <dt className="small-print pt-1">{t('pp_answer')}</dt>
              <dd>{[question.answer, ...(question.accept || [])].filter(Boolean).filter((word, index, all) => all.indexOf(word) === index).join(' / ')}</dd>
            </div>
          )}
        </dl>
      ) : (
        <div className="mt-4 space-y-2">
          {(question.choices || []).map((choice, position) => (
            <Choice
              key={position}
              index={position}
              done={row.state !== 'unmarked'}
              state={row.state === 'unmarked' ? (position === chosen ? 'picked' : undefined) : markedState(position, chosen, question)}
            >
              {choice}
            </Choice>
          ))}
        </div>
      )}

      {explanation && <Explanation className="mt-4">{explanation}</Explanation>}
      {isMissed(row) && <WhyTaps id={redoId(thread.setKey, row.index)} className="mt-4" />}
      <AskLink trial={trial} paper={paper} n={row.n} className="mt-2" />
      {row.state !== 'unmarked' && !fill && (
        <ExplanationThread
          setKey={thread.setKey}
          index={row.index}
          question={question.stem}
          answer={question.choices?.[question.answer] || ''}
          label={thread.label}
          href={paperPath(trial.id, paper.id)}
          subject={trialSubjectName(trial.subject)}
        />
      )}
    </article>
  )
}

export default function McqResults({ trial, paper, questions, passages, topics, answers, flags, seconds, best, focusOn, recordHere = true, onRestart }) {
  const { t } = useT()
  const { ready, user } = useAccount()
  const records = useTrialRecords()
  const subject = trialSubjectName(trial.subject)
  const setKey = `trial/${trial.id}/${paper.id}`
  const setLabel = `${subject} · ${paper.name}`

  const rows = useMemo(() => markPaper(questions, answers), [questions, answers])
  const quiz = useMemo(() => questions.map((item) => asQuizQuestion(item, passages)), [questions, passages])
  const missed = rows.filter(isMissed)
  const flagged = rows.filter((row) => flags[row.index])
  const earned = rows.reduce((sum, row) => sum + row.earned, 0)
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  const percentage = total ? Math.round((earned / total) * 100) : null
  const weak = weakChapters(chapterScores(topics, paper.id, rows))
  const next = nextNewPaper(trial.id, paper.id, records)
  const nextName = useNextName(next)

  const [show, setShow] = useState(missed.length ? 'missed' : 'all')
  const listRef = useRef(null)
  const shown = show === 'missed' ? missed : show === 'flagged' ? flagged : rows

  // Each finish is saved once. Handing in leaves `recorded: false` on the draft,
  // and it turns true when the save has worked, so opening the results again
  // sends nothing. Papers finished before this note existed were already sent.
  const sending = useRef(false)
  useEffect(() => {
    if (!recordHere || !ready || sending.current || getPaperRecord(trial.id, paper.id)?.draft?.recorded !== false) return
    sending.current = true
    changeRedo((notes) => withoutReasons(notes, setKey))
    recordPaper({ setKey, setLabel, subject, chapter: paper.name, topic: setLabel }, quiz, answers, Boolean(user))
      .then((kept) => {
        if (kept) keepDraft(trial.id, paper.id, { recorded: true })
      })
      .catch(() => {})
      .finally(() => {
        sending.current = false
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id])

  // A question asked for by number, from the map or a link, is always in "all".
  const [target, setTarget] = useState(focusOn)
  useEffect(() => setTarget(focusOn), [focusOn])
  useEffect(() => {
    if (!target) return
    if (show !== 'all') return setShow('all')
    landOn(document.getElementById(`q${target.n}`))
    setTarget(null)
  }, [target, show])

  function pick(value) {
    setShow(value)
    requestAnimationFrame(() => slideIn(listRef.current))
  }

  const readMissed = () => {
    setShow('missed')
    requestAnimationFrame(() => glideTo(document.getElementById('review')))
  }

  const tabs = [
    missed.length > 0 && { id: 'missed', label: t('pp_missedTab', { n: missed.length }) },
    flagged.length > 0 && { id: 'flagged', label: t('pp_flaggedTab', { n: flagged.length }) },
    { id: 'all', label: t('pp_allTab', { n: rows.length }) },
  ].filter(Boolean)

  return (
    <div data-testid="trial-mcq-results">
      <ScoreCard
        id="paper-result"
        percentage={percentage}
        facts={[
          total > 0 && { label: t('community_marks'), value: `${earned}/${total}` },
          seconds > 0 && { label: t('pp_time'), value: formatElapsed(seconds) },
          best != null && best > percentage && { label: t('summary_best'), value: `${best}%` },
        ]}
        actions={
          <>
            {missed.length > 0 ? (
              <button type="button" onClick={readMissed} data-testid="review-missed" className="tap btn btn-primary">
                {t(missed.length === 1 ? 'pp_reviewOne' : 'pp_review', { n: missed.length })}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              next && (
                <Link to={paperPath(next.trial.id, next.paper.id)} className="tap btn btn-primary">
                  {t('pp_nextPaper', { name: nextName })}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )
            )}
            <button type="button" onClick={onRestart} data-testid="quiz-try-again" className="tap btn btn-quiet">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('mcq_retake')}
            </button>
            <ChallengeButton setKey={setKey} setLabel={setLabel} questions={quiz} answers={answers} seconds={seconds} />
          </>
        }
      >
        <MapGrid
          items={rows.map((row) => ({
            key: row.n,
            n: row.n,
            state: row.state === 'right' ? 'right' : row.state === 'wrong' ? 'wrong' : isQuestionAnswered(questions[row.index], answers[row.index]) ? 'done' : 'blank',
            flagged: Boolean(flags[row.index]),
          }))}
          onJump={(item) => setTarget({ n: item.n })}
          className="mt-6 grid-cols-6 sm:grid-cols-10 lg:grid-cols-[repeat(20,minmax(0,1fr))]"
        />
        <div className="mt-3">
          <MapKey states={[...(total ? ['right', 'wrong'] : []), ...(rows.some((row) => row.state === 'unmarked') ? ['done'] : []), 'blank']} />
        </div>
        <PaperTarget setKey={setKey} setLabel={setLabel} earned={earned} total={total} />
      </ScoreCard>

      <WeakChapters trial={trial} chapters={weak} />

      <section id="review" aria-labelledby="review-title" className="mt-8 scroll-mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="review-title" className="title-section">
            {t('review')}
          </h2>
          {tabs.length > 1 && (
            <div className="seg" role="group" aria-label={t('review')}>
              {tabs.map((tab) => (
                <button key={tab.id} type="button" className="tap max-sm:!h-10" aria-pressed={show === tab.id} onClick={() => pick(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div ref={listRef} className="space-y-3.5">
          {shown.map((row) => (
            <ReviewCard
              key={row.n}
              trial={trial}
              paper={paper}
              question={questions[row.index]}
              row={row}
              chosen={answers[row.index]}
              flagged={Boolean(flags[row.index])}
              passage={passages.find((item) => item.id === questions[row.index].passage)}
              thread={{ setKey, label: setLabel }}
            />
          ))}
        </div>
      </section>

      {missed.length > 0 && <NextStep weakest={weak[0]} next={next} home={trialsPath(trial)} />}
    </div>
  )
}
