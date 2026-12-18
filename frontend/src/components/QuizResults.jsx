import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X, RotateCcw, ClipboardCheck, Target } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'
import SectionLabel from './ui/section-label'
import MarkDial from './ui/mark-dial'
import ChallengeButton from './ChallengeButton'
import ExplanationThread from './community/explanation-thread'
import { loadTarget, recordSet, saveTarget, useAccount } from '../lib/account'
import { explanationKey } from '../lib/explanations'
import { marksOf, scoreSet } from '../lib/scoring'

// Shared end-of-quiz result screen, used by every subject's quiz tab so the
// behaviour is identical everywhere: once the last question of the current set
// is answered, "View result" opens a score card plus a review of each question.
export const LETTERS = ['A', 'B', 'C', 'D']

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
export function ResultCard({ q, index, chosen, lang, explain = null }) {
  const mcq = isMcqQuestion(q)
  const hasChoices = Array.isArray(q?.choices) && q.choices.length > 0
  const unkeyed = Boolean(q?.needsKey)
  const ok = mcq && chosen === q.answer
  const explanation = explanationOf(q)

  return (
    <div
      data-testid={`result-item-${index}`}
      className="border border-rule bg-surface-light card-inset shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
          {t(lang, 'questionProgress')} {String(index + 1).padStart(2, '0')}
          {' · '}
          {marksOf(q)} {t(lang, marksOf(q) > 1 ? 'marksLabel' : 'markLabel')}
        </span>
        {hasChoices && (
          <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[12.5px] font-semibold ${
              unkeyed
                ? 'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
                : ok
                  ? 'border-emerald-500/25 bg-emerald-50 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300'
                  : 'border-red-500/25 bg-red-50 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300'
            }`}
          >
            {unkeyed ? (
              'Not marked'
            ) : (
              <>
                {ok ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />}
                {ok ? t(lang, 'correct') : t(lang, 'wrong')}
              </>
            )}
          </span>
        )}
      </div>

      <div className="mt-4 text-[16.5px] font-semibold leading-snug text-graphite dark:text-paper sm:text-base">
        <Markdown>{q.q}</Markdown>
      </div>

      {hasChoices ? (
        <div className="mt-3 space-y-1.5">
          {q.choices.map((choice, choiceIndex) => {
            const isAnswer = mcq && choiceIndex === q.answer
            const isPicked = choiceIndex === chosen
            let choiceClass = 'border-rule/70 dark:border-rule-dark/70'
            let badgeClass =
              'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
            if (!unkeyed) {
              if (isAnswer) {
                choiceClass =
                  'border-emerald-500/35 bg-emerald-50 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                badgeClass = 'border-emerald-600 bg-emerald-600 text-white'
              } else if (isPicked) {
                choiceClass =
                  'border-red-500/35 bg-red-50 dark:border-red-400/30 dark:bg-red-400/10'
                badgeClass = 'border-red-600 bg-red-600 text-white'
              } else {
                choiceClass += ' opacity-55'
              }
            }
            return (
              <div
                key={choiceIndex}
                className={`flex items-start gap-2.5 border px-3 py-2.5 ${choiceClass}`}
              >
                <span
                  className={`inline-grid h-6 w-6 shrink-0 place-items-center border text-[12.5px] font-bold ${badgeClass}`}
                >
                  {String.fromCharCode(65 + choiceIndex)}
                </span>
                <div className="min-w-0 flex-1 text-[14.5px] leading-relaxed text-graphite-soft dark:text-paper/65">
                  <Markdown className="!my-0">{choice}</Markdown>
                </div>
                {isPicked && (
                  <span className="mt-1 shrink-0 bg-paper-warm px-2 py-0.5 text-[13px] font-print text-graphite-muted dark:bg-white/5 dark:text-paper/45">
                    {t(lang, 'yourAnswer')}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-3 border border-rule bg-paper-warm callout-inset text-[14.5px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/65">
          {typeof chosen === 'string' && chosen.trim() !== '' && (
            <p className="mb-1.5 text-[13.5px] font-print text-graphite-muted dark:text-paper/50">
              Your answer: {chosen}
            </p>
          )}
          <Markdown>{q.a}</Markdown>
        </div>
      )}

      {unkeyed && (
        <p className="mt-3 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
          No answer key for this question. It is not marked.
        </p>
      )}

      {mcq && explanation && (
        <div className="mt-3 border border-rule bg-paper-warm callout-inset text-[14.5px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/65">
          <div className="mb-1.5 text-[13.5px] font-print text-school dark:text-school-light">
            {t(lang, 'explanation')}
          </div>
          <Markdown>{explanation}</Markdown>
        </div>
      )}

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

// Copy for the score band. The verdict is the only element of the summary that
// changes with the result, so the rest of the card stays calm and comparable
// between attempts.
function verdictFor(percentage, lang) {
  if (percentage === 100) {
    return { title: t(lang, 'resultFullTitle'), body: t(lang, 'resultFullBody') }
  }
  if (percentage >= 80) {
    return { title: t(lang, 'resultStrongTitle'), body: t(lang, 'resultStrongBody') }
  }
  if (percentage >= 50) {
    return { title: t(lang, 'resultHalfTitle'), body: t(lang, 'resultHalfBody') }
  }
  if (percentage > 0) {
    return { title: t(lang, 'resultStartTitle'), body: t(lang, 'resultStartBody') }
  }
  return { title: t(lang, 'resultNoneTitle'), body: t(lang, 'resultNoneBody') }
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
      <p className="mt-4 border-t border-rule pt-3 text-[13.5px] text-graphite-muted dark:border-rule-dark dark:text-paper/45">
        <Link to="/account" className="font-semibold text-school underline-offset-4 hover:underline dark:text-school-light">
          Sign in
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
    <div className="mt-5 flex flex-col items-start gap-4 border-t border-rule pt-4 dark:border-rule-dark sm:flex-row sm:items-center sm:gap-6">
      <MarkDial
        value={parsed || 0}
        max={score.total}
        label={t(lang, 'targetMarks')}
        onChange={(next) => setValue(String(next))}
        onCommit={save}
      />

      <div className="min-w-0">
        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
          <Target className="h-3.5 w-3.5 text-school dark:text-school-light" aria-hidden="true" />
          {t(lang, 'targetMarks')}
        </span>
        <p className="mt-1.5 font-serif text-[1.15rem] leading-snug tracking-[-0.01em] text-graphite dark:text-paper">
          {target != null ? `${target} / ${score.total}` : 'No target yet'}
        </p>
        {target != null ? (
          <p
            className={`mt-1 text-[13.5px] font-semibold ${
              gap >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-graphite-soft dark:text-paper/60'
            }`}
          >
            {gap > 0
              ? `${t(lang, 'targetMet')} +${gap}`
              : gap === 0
                ? t(lang, 'targetMet')
                : `${Math.abs(gap)} ${t(lang, Math.abs(gap) === 1 ? 'targetShortOne' : 'targetShort')}`}
          </p>
        ) : (
          <p className="mt-1 text-[13.5px] text-graphite-soft dark:text-paper/60">
            Drag the ring. Six o'clock is half the marks.
          </p>
        )}
        <p className="mt-1 text-[12.5px] text-graphite-muted dark:text-paper/40">
          Arrow keys nudge it; shift + arrow jumps five.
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
  const correctCount = score.correct
  const percentage = score.percentage
  const marksDiffer = score.total !== score.count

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

  const verdict = verdictFor(percentage, lang)
  const perfect = percentage === 100 && questions.length > 0
  const explain = explanationKey(setKey, 0)
    ? { setKey, href: explainHref, label: setLabel, subject }
    : null

  return (
    <>
      <div
        data-testid={testId}
        className="border border-rule bg-surface-light shadow-card dark:border-rule-dark dark:bg-surface-dark"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3 dark:border-rule-dark sm:px-6">
          <div className="flex items-center gap-2">
            <ClipboardCheck
              className="h-3.5 w-3.5 text-school dark:text-school-light"
              aria-hidden="true"
            />
            <h3 className="text-[14.5px] font-print text-graphite dark:text-paper">
              {t(lang, 'results')}
            </h3>
          </div>

          <button
            type="button"
            onClick={onRestart}
            data-testid="quiz-try-again"
            className="tap inline-flex h-9 items-center gap-1.5 bg-graphite px-3.5 text-[14px] font-semibold text-paper transition-colors hover:bg-school dark:bg-paper dark:text-graphite dark:hover:bg-school-light"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            {t(lang, 'tryAgain')}
          </button>
        </div>

        <div className="card-region py-5">
          {graded ? (
            <>
              <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-7">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[3.4rem] leading-[0.78] tracking-[-0.05em] text-graphite dark:text-paper">
                      {percentage}
                    </span>
                    <span className="font-serif text-2xl leading-none text-graphite-muted dark:text-paper/45">
                      %
                    </span>
                  </div>
                  <p className="mt-3 text-[14px] font-print text-graphite-muted dark:text-paper/45">
                    {correctCount} / {score.count} {t(lang, 'resultCorrect')}
                  </p>
                  {marksDiffer && (
                    <p className="mt-1 text-[13.5px] font-print text-graphite-muted dark:text-paper/45">
                      {score.earned} / {score.total} {t(lang, 'marksLabel')}
                    </p>
                  )}
                </div>

                <div className="border-l-2 border-school/25 pl-4 dark:border-school-light/25 sm:pl-5">
                  <p
                    className={`font-serif text-[1.2rem] leading-snug tracking-[-0.01em] ${
                      perfect
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-graphite dark:text-paper'
                    }`}
                  >
                    {verdict.title}
                  </p>
                  <p className="mt-1.5 max-w-md text-[14.5px] leading-6 text-graphite-soft dark:text-paper/60">
                    {verdict.body}
                  </p>
                </div>
              </div>

              {/* One segment per question, in order: this is the at-a-glance map of
                  where the marks were lost, which the old single bar could not
                  show. The text above already states the score for screen readers. */}
              <div
                className="mt-5 flex h-1.5 gap-1"
                role="img"
                aria-label={`${correctCount} / ${questions.length} ${t(lang, 'resultCorrect')}`}
              >
                {questions.map((question, index) => {
                  const chosen = answers[index]
                  const mcq = isMcqQuestion(question)
                  let segment = 'bg-rule/70 dark:bg-rule-dark'
                  if (mcq && chosen !== undefined) {
                    segment =
                      chosen === question.answer
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-red-500 dark:bg-red-400'
                  } else if (!mcq && chosen !== undefined) {
                    segment = 'bg-graphite/25 dark:bg-paper/25'
                  }
                  return (
                                            <span key={index} className={`h-full flex-1 ${segment}`} />
                  )
                })}
              </div>

              <TargetRow setKey={setKey} setLabel={setLabel} score={score} lang={lang} />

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
            </>
          ) : (
            <div>
              <p className="font-serif text-[1.2rem] leading-snug tracking-[-0.01em] text-graphite dark:text-paper">
                All {questions.length} questions reviewed.
              </p>
              <p className="mt-1.5 max-w-md text-[14.5px] leading-6 text-graphite-soft dark:text-paper/60">
                The answers below are here for a second read. Try the set again for a fresh order.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-3 border-b border-rule pb-2 dark:border-rule-dark">
        <SectionLabel>{t(lang, 'review')}</SectionLabel>
        <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/40">
          {questions.length} {t(lang, 'questions')}
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {questions.map((question, index) => (
          <ResultCard
            key={index}
            q={question}
            index={index}
            chosen={answers[index]}
            lang={lang}
            explain={explain}
          />
        ))}
      </div>
    </>
  )
}
