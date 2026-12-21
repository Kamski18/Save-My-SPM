import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, CalendarPlus, CircleCheck, RotateCcw } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t, useT } from '../lib/i18n'
import Markdown from './Markdown'
import MarkDial from './ui/mark-dial'
import ProgressRing from './ui/progress-ring'
import { Choice, Explanation, markedState } from './ui/question'
import ChallengeButton from './ChallengeButton'
import ExplanationThread from './community/explanation-thread'
import { loadTarget, recordSet, saveTarget, useAccount } from '../lib/account'
import { explanationKey } from '../lib/explanations'
import { marksOf, scoreSet } from '../lib/scoring'
import { planIt } from '../lib/plan'
import { SUBJECTS } from '../content/subjects'
import { finishPractice, placeOfSet, revisePath, tomorrow } from '../lib/study-loop'

// Shared end-of-quiz result screen, used by every subject's quiz tab so the
// behaviour is identical everywhere: once the last question of the current set
// is answered, "View result" opens a score card plus a review of each question.
export function isMcqQuestion(question) {
  return Array.isArray(question?.choices) && question.choices.length > 0 && question.answer != null
}

// The answer is often just the correct option text; don't repeat it as an
// explanation panel when it already is the option the reader can see. An
// open-ended question has no options, so its `a` is the answer itself and is
// already shown by the reveal block.
export function explanationOf(question) {
  if (!isMcqQuestion(question) || !question?.a) return ''
  const correct = question.choices?.[question.answer] || ''
  return question.a.trim() !== correct.trim() ? question.a : ''
}

// One item of the end-of-set summary.
export function ResultCard({ q, index, chosen, explain = null }) {
  const { lang } = useLanguage()
  const mcq = isMcqQuestion(q)
  const hasChoices = Array.isArray(q?.choices) && q.choices.length > 0
  const unkeyed = Boolean(q?.needsKey)
  const ok = mcq && chosen === q.answer
  const explanation = explanationOf(q)

  return (
    <div data-testid={`result-item-${index}`} className="sheet card-inset-lg">
      <div className="flex items-center gap-3">
        <h3 className="flex items-center gap-3">
          <span className="sr-only">{t(lang, 'questionProgress')} </span>
          <span className="num num-lg">{index + 1}</span>
        </h3>
        {hasChoices && (
          <span className={`title-card ${unkeyed ? 'opacity-60' : ok ? 'good' : 'bad'}`}>
            {t(lang, unkeyed ? 'notMarked' : ok ? 'correct' : 'wrong')}
          </span>
        )}
        {marksOf(q) > 1 && (
          <span className="ml-auto tag">
            {marksOf(q)} {t(lang, 'marksLabel')}
          </span>
        )}
      </div>

      <div className="mt-4 text-[17px] leading-relaxed text-graphite dark:text-paper">
        <Markdown>{q.q}</Markdown>
      </div>

      {hasChoices ? (
        <div className="mt-4 space-y-2">
          {q.choices.map((choice, position) => (
            <Choice
              key={position}
              index={position}
              done={!unkeyed}
              state={unkeyed ? (position === chosen ? 'picked' : undefined) : markedState(position, chosen, mcq ? q.answer : null)}
            >
              {choice}
            </Choice>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl bg-graphite/5 p-4 text-[16px] leading-relaxed text-graphite-soft dark:bg-white/5 dark:text-paper/75">
          {typeof chosen === 'string' && chosen.trim() !== '' && (
            <p className="mb-1.5 small-print">{t(lang, 'yourAnswerIs', { answer: chosen })}</p>
          )}
          <Markdown>{q.a}</Markdown>
        </div>
      )}

      {mcq && explanation && <Explanation className="mt-4">{explanation}</Explanation>}

      {/* Trial papers and community papers get a thread; chapter practice reads
          its explanation from the notes instead. */}
      {explain && mcq && (
        <ExplanationThread
          setKey={explain.setKey}
          index={index}
          question={q.q}
          answer={q.choices?.[q.answer] || ''}
          label={explain.label}
          href={explain.href}
          subject={explain.subject}
        />
      )}
    </div>
  )
}

// One next step after a set: plan the weak topic for tomorrow, or go back to
// today's plan. Says so when the set ticked a task off.
function NextStep({ setKey, topic, subject, percentage, ticked }) {
  const { t } = useT()
  const [planned, setPlanned] = useState(false)
  const place = placeOfSet(setKey)
  const name = String(topic || '').replace(/^Topic\s+[\d.]+\s*·\s*/, '').replace(/\s*·\s*(easy|medium|hard|all)$/i, '')
  const revise = place && percentage < 80 && name

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t-2 border-dashed border-graphite/15 pt-4 dark:border-paper/15" data-testid="next-step">
      <span className="small-print">{t('loop_next')}</span>
      {revise ? (
        planned ? (
          <span className="inline-flex items-center gap-1.5 font-print text-[16px] text-doodle-green">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            {t('loop_planned')}
          </span>
        ) : (
          <button
            type="button"
            data-testid="revise-tomorrow"
            onClick={() => {
              planIt({
                to: place.topic ? revisePath(place.subject, place.chapter, place.topic) : `/subject/${place.subject}/${place.chapter}`,
                title: t('loop_revise', { topic: name }),
                subject: SUBJECTS.find((item) => item.slug === place.subject)?.name.en || subject,
                due: tomorrow(),
              })
              setPlanned(true)
            }}
            className="tap btn btn-sm btn-primary"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            {t('loop_reviseTomorrow', { topic: name })}
          </button>
        )
      ) : null}
      <Link to="/dashboard" className={`tap btn btn-sm ${revise ? 'btn-quiet' : 'btn-primary'}`}>
        {t('loop_backToPlan')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      {ticked && (
        <span className="inline-flex items-center gap-1.5 font-print text-[15px] text-graphite-soft dark:text-paper/70">
          <CircleCheck className="h-4 w-4 text-doodle-green" aria-hidden="true" />
          {t('loop_ticked')}
        </span>
      )}
    </div>
  )
}

// The one line that changes with the score.
function verdictFor(percentage) {
  if (percentage === 100) return 'resultFullTitle'
  if (percentage >= 80) return 'resultStrongTitle'
  if (percentage >= 50) return 'resultHalfTitle'
  return percentage > 0 ? 'resultStartTitle' : 'resultNoneTitle'
}

// The reader's mark target for one set. Absent until they set one, so the row
// stays a plain input until they care about it.
function TargetRow({ setKey, setLabel, score, lang }) {
  const { user } = useAccount()
  const [target, setTarget] = useState(null)
  const [value, setValue] = useState('')

  useEffect(() => {
    if (!user || !setKey) return
    let live = true
    loadTarget(setKey).then((saved) => {
      if (live && saved != null) {
        setTarget(saved)
        setValue(String(saved))
      }
    })
    return () => {
      live = false
    }
  }, [user, setKey])

  if (!setKey || !score.total) return null

  // The target is stored with the account, so an anonymous reader gets the
  // sign-in hint instead of an input that would forget their number.
  if (!user) {
    return (
      <p className="mt-5 small-print">
        <Link to="/account" className="text-graphite underline underline-offset-4 dark:text-paper">
          {t(lang, 'signIn')}
        </Link>{' '}
        {t(lang, 'targetSignIn')}
      </p>
    )
  }

  const parsed = Number(value)
  const gap = target != null ? score.earned - target : 0

  async function save(next) {
    const marks = Number(next ?? value)
    if (!Number.isFinite(marks) || marks < 0) return
    await saveTarget(setKey, setLabel, Math.round(marks))
    setTarget(Math.round(marks))
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-5 border-t-2 border-graphite/10 pt-5 dark:border-paper/10">
      <MarkDial
        value={parsed || 0}
        max={score.total}
        label={t(lang, 'targetMarks')}
        onChange={(next) => setValue(String(next))}
        onCommit={save}
      />
      <div className="min-w-0">
        <h3 className="title-card">{t(lang, 'targetMarks')}</h3>
        <p className={`mt-1 small-print ${target != null && gap >= 0 ? 'good' : ''}`}>
          {target == null
            ? t(lang, 'dialHelp')
            : gap > 0
              ? `${t(lang, 'targetMet')} +${gap}`
              : gap === 0
                ? t(lang, 'targetMet')
                : `${Math.abs(gap)} ${t(lang, Math.abs(gap) === 1 ? 'targetShortOne' : 'targetShort')}`}
        </p>
      </div>
    </div>
  )
}

export default function QuizResults({
  questions = [],
  answers = {},
  onRestart,
  testId = 'quiz-results',
  setKey = '',
  setLabel = '',
  subject = '',
  chapter = '',
  topic = '',
  record = true,
  allowChallenge = true,
  seconds = null,
  explainHref = '',
}) {
  const { lang } = useLanguage()
  const { ready } = useAccount()
  const graded = questions.some(isMcqQuestion)
  const score = scoreSet(questions, answers)
  const percentage = score.percentage

  // The set is recorded once, when this screen first appears and the account
  // store has settled: opening it again (a re-read of the review) must not
  // resubmit the same answers. Waiting for `ready` matters — the results screen
  // can mount before a stored session is applied, and the set was then dropped
  // without a trace.
  const recorded = useRef(false)
  useEffect(() => {
    if (!record || !setKey || !ready || recorded.current) return
    recorded.current = true
    recordSet({ setKey, setLabel, subject, chapter, topic }, questions, answers)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, record, setKey])

  // Finishing a set ticks its task off the plan, signed in or not.
  const [ticked, setTicked] = useState(false)
  const finished = useRef(false)
  useEffect(() => {
    if (!record || finished.current) return
    finished.current = true
    const place = placeOfSet(setKey)
    if (place) setTicked(finishPractice(place.subject, place.chapter, place.topic))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const explain = explanationKey(setKey, 0)
    ? { setKey, href: explainHref, label: setLabel, subject }
    : null

  return (
    <>
      <div data-testid={testId} className="sheet card-inset-lg">
        {graded ? (
          <>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
              <ProgressRing size={128} stroke={13} percent={percentage} label={t(lang, 'results')}>
                <span className="text-[2.4rem] text-graphite dark:text-paper">{percentage}%</span>
              </ProgressRing>
              <div className="min-w-0 flex-1 basis-56">
                <h2 className="title-section">{t(lang, verdictFor(percentage))}</h2>
                <p className="mt-2 font-print text-[18px] text-graphite-soft dark:text-paper/75">
                  {score.correct}/{score.count} {t(lang, 'resultCorrect')}
                  {score.total !== score.count && `, ${score.earned}/${score.total} ${t(lang, 'marksLabel')}`}
                </p>
                {/* One dot per question, in order: where the marks were lost. */}
                <div
                  className="mt-3.5 flex flex-wrap gap-1.5"
                  role="img"
                  aria-label={`${score.correct}/${questions.length} ${t(lang, 'resultCorrect')}`}
                >
                  {questions.map((question, index) => {
                    const chosen = answers[index]
                    const tone =
                      chosen === undefined || !isMcqQuestion(question)
                        ? 'border-graphite/25 dark:border-paper/25'
                        : chosen === question.answer
                          ? 'border-doodle-green bg-doodle-green'
                          : 'border-doodle-red bg-doodle-red'
                    return <span key={index} className={`h-3.5 w-3.5 rounded-full border-2 ${tone}`} />
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-start gap-2.5">
              <button type="button" onClick={onRestart} data-testid="quiz-try-again" className="tap btn btn-primary">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t(lang, 'tryAgain')}
              </button>
              {allowChallenge && (
                <ChallengeButton
                  setKey={setKey}
                  setLabel={setLabel}
                  questions={questions}
                  answers={answers}
                  score={score}
                  seconds={seconds}
                />
              )}
            </div>
            <TargetRow setKey={setKey} setLabel={setLabel} score={score} lang={lang} />
            {record && <NextStep setKey={setKey} topic={topic} subject={subject} percentage={percentage} ticked={ticked} />}
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="title-section">{t(lang, 'allReviewed', { n: questions.length })}</h2>
            <button type="button" onClick={onRestart} data-testid="quiz-try-again" className="tap btn btn-primary">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t(lang, 'tryAgain')}
            </button>
          </div>
        )}
      </div>

      <h2 className="mb-3 mt-8 title-section">{t(lang, 'review')}</h2>
      <div className="space-y-3.5">
        {questions.map((question, index) => (
          <ResultCard key={index} q={question} index={index} chosen={answers[index]} explain={explain} />
        ))}
      </div>
    </>
  )
}
