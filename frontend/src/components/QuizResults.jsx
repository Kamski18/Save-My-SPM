import { Check, X, RotateCcw, ClipboardCheck } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'
import SectionLabel from './ui/section-label'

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
export function ResultCard({ q, index, chosen, lang }) {
  const mcq = isMcqQuestion(q)
  const ok = mcq && chosen === q.answer
  const explanation = explanationOf(q)

  return (
    <div
      data-testid={`result-item-${index}`}
      className="border border-rule bg-surface-light card-inset shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
          {t(lang, 'questionProgress')} {String(index + 1).padStart(2, '0')}
        </span>
        {mcq && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[10px] font-semibold ${
              ok
                ? 'border-emerald-500/25 bg-emerald-50 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300'
                : 'border-red-500/25 bg-red-50 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300'
            }`}
          >
            {ok ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />}
            {ok ? t(lang, 'correct') : t(lang, 'wrong')}
          </span>
        )}
      </div>

      <div className="mt-4 text-[15px] font-semibold leading-snug text-graphite dark:text-paper sm:text-base">
        <Markdown>{q.q}</Markdown>
      </div>

      {mcq ? (
        <div className="mt-3 space-y-1.5">
          {q.choices.map((choice, choiceIndex) => {
            const isAnswer = choiceIndex === q.answer
            const isPicked = choiceIndex === chosen
            let choiceClass = 'border-rule/70 opacity-55 dark:border-rule-dark/70'
            let badgeClass =
              'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/55'
            if (isAnswer) {
              choiceClass =
                'border-emerald-500/35 bg-emerald-50 dark:border-emerald-400/30 dark:bg-emerald-400/10'
              badgeClass = 'border-emerald-600 bg-emerald-600 text-white'
            } else if (isPicked) {
              choiceClass =
                'border-red-500/35 bg-red-50 dark:border-red-400/30 dark:bg-red-400/10'
              badgeClass = 'border-red-600 bg-red-600 text-white'
            }
            return (
              <div
                key={choiceIndex}
                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 ${choiceClass}`}
              >
                <span
                  className={`inline-grid h-6 w-6 shrink-0 place-items-center rounded-md border text-[10px] font-bold ${badgeClass}`}
                >
                  {LETTERS[choiceIndex]}
                </span>
                <div className="min-w-0 flex-1 text-[13px] leading-relaxed text-graphite-soft dark:text-paper/65">
                  <Markdown className="!my-0">{choice}</Markdown>
                </div>
                {isPicked && (
                  <span className="mt-1 shrink-0 rounded-sm bg-paper-warm px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-graphite-muted dark:bg-white/5 dark:text-paper/45">
                    {t(lang, 'yourAnswer')}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-rule bg-paper-warm callout-inset text-[13px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/65">
          <Markdown>{q.a}</Markdown>
        </div>
      )}

      {mcq && explanation && (
        <div className="mt-3 rounded-lg border border-rule bg-paper-warm callout-inset text-[13px] leading-relaxed text-graphite-soft dark:border-rule-dark dark:bg-white/5 dark:text-paper/65">
          <div className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-school dark:text-school-light">
            {t(lang, 'explanation')}
          </div>
          <Markdown>{explanation}</Markdown>
        </div>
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

export default function QuizResults({
  questions = [],
  answers = {},
  onRestart,
  testId = 'quiz-results',
}) {
  const { lang } = useLanguage()
  const graded = questions.some(isMcqQuestion)
  const correctCount = questions.reduce(
    (total, question, index) =>
      total + (isMcqQuestion(question) && answers[index] === question.answer ? 1 : 0),
    0,
  )
  const percentage = questions.length
    ? Math.round((correctCount / questions.length) * 100)
    : 0
  const verdict = verdictFor(percentage, lang)
  const perfect = percentage === 100 && questions.length > 0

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
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-graphite dark:text-paper">
              {t(lang, 'results')}
            </h3>
          </div>

          <button
            type="button"
            onClick={onRestart}
            data-testid="quiz-try-again"
            className="tap inline-flex h-8 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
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
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
                    {correctCount} / {questions.length} {t(lang, 'resultCorrect')}
                  </p>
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
                  <p className="mt-1.5 max-w-md text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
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
                    <span
                      key={index}
                      className={`h-full flex-1 rounded-full ${segment}`}
                    />
                  )
                })}
              </div>
            </>
          ) : (
            <div>
              <p className="font-serif text-[1.2rem] leading-snug tracking-[-0.01em] text-graphite dark:text-paper">
                All {questions.length} questions reviewed.
              </p>
              <p className="mt-1.5 max-w-md text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
                The answers below are here for a second read. Try the set again for a fresh order.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-3 border-b border-rule pb-2 dark:border-rule-dark">
        <SectionLabel>{t(lang, 'review')}</SectionLabel>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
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
          />
        ))}
      </div>
    </>
  )
}
