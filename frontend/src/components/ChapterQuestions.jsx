import { useEffect, useState } from 'react'
import { Check, X, Eye, EyeOff, ChevronRight } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'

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
const LETTERS = ['A', 'B', 'C', 'D']
const DIFFICULTIES = ['easy', 'medium', 'hard']

function pill(active, disabled = false) {
  const base =
    'inline-flex items-center h-8 px-3 rounded-full text-xs font-semibold border transition-colors'
  if (disabled) {
    return `${base} border-ink-200 dark:border-ink-800 text-ink-300 dark:text-ink-600 cursor-not-allowed`
  }
  if (active) return `${base} bg-primary-700 text-white border-primary-700`
  return `${base} bg-white dark:bg-surface-dark text-ink-700 dark:text-ink-200 border-ink-200 dark:border-ink-800 hover:border-accent/60`
}

export default function ChapterQuestions({ questions = [] }) {
  const { lang } = useLanguage()
  const [difficulty, setDifficulty] = useState(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [show, setShow] = useState(false)

  // Only offer the picker when at least one question is tagged.
  const available = DIFFICULTIES.filter((d) => questions.some((q) => q.difficulty === d))
  const tagged = available.length > 0
  const active = tagged ? (available.includes(difficulty) ? difficulty : available[0]) : null
  const list = tagged ? questions.filter((q) => q.difficulty === active) : questions

  // Start from the first question whenever the question set or difficulty changes.
  useEffect(() => {
    setIndex(0)
    setSelected(null)
    setShow(false)
  }, [questions, active])

  if (!questions.length) {
    return (
      <div className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-6 md:p-8 text-sm text-ink-500">
        {t(lang, 'noQuiz')}
      </div>
    )
  }

  const q = list[index] || list[0]
  const isMcq = Array.isArray(q.choices) && q.choices.length > 0 && q.answer != null
  const answered = isMcq ? selected !== null : show
  const isCorrect = isMcq && selected === q.answer
  // Don't repeat the answer as an explanation when it is already the option text.
  const explanation = q.a && q.a.trim() !== (q.choices?.[q.answer] || '').trim() ? q.a : ''

  function next() {
    setIndex((i) => (i + 1) % list.length)
    setSelected(null)
    setShow(false)
  }

  return (
    <div data-testid="chapter-questions" className="space-y-4">
      {/* Difficulty picker — only for questions that carry a difficulty tag */}
      {tagged && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mr-1">
            {t(lang, 'difficulty')}
          </span>
          {DIFFICULTIES.map((d) => {
            const empty = !questions.some((qq) => qq.difficulty === d)
            return (
              <button
                key={d}
                disabled={empty}
                onClick={() => setDifficulty(d)}
                data-testid={`quiz-difficulty-${d}`}
                className={pill(d === active, empty)}
              >
                {t(lang, d)}
              </button>
            )
          })}
        </div>
      )}

      <div className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-5 md:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
            {t(lang, 'questionProgress')} {index + 1} / {list.length}
          </span>
          {tagged && (
            <span className="text-[10px] uppercase tracking-[0.2em] text-ink-400 font-bold">
              {t(lang, active)}
            </span>
          )}
        </div>

        <div className="mt-3 font-serif text-lg md:text-xl text-ink-900 dark:text-ink-50 leading-snug">
          <Markdown>{q.q}</Markdown>
        </div>

        {isMcq ? (
          <>
            <div className="mt-5 space-y-2.5">
              {q.choices.map((choice, i) => {
                const isAnswer = i === q.answer
                const isPicked = i === selected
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
                    data-testid={`quiz-choice-${index}-${i}`}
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
                data-testid={`quiz-feedback-${index}`}
                className={`mt-4 rounded-xl border-l-4 p-3 text-sm font-semibold ${
                  isCorrect
                    ? 'border-green-500 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-300'
                    : 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
                }`}
              >
                {isCorrect
                  ? t(lang, 'correct')
                  : `${t(lang, 'wrong')} — ${t(lang, 'correctAnswer')}: ${LETTERS[q.answer]}`}
              </div>
            )}
          </>
        ) : (
          <>
            <button
              onClick={() => setShow((v) => !v)}
              data-testid={`quiz-toggle-${index}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-primary-hover"
            >
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {show ? t(lang, 'hideAnswer') : t(lang, 'showAnswer')}
            </button>
            {show && (
              <div className="mt-3 rounded-xl border-l-4 border-accent bg-accent/5 dark:bg-accent/10 p-4 text-sm text-ink-700 dark:text-ink-200 leading-relaxed animate-fade-in">
                <Markdown>{q.a}</Markdown>
              </div>
            )}
          </>
        )}

        {answered && explanation && (
          <div className="mt-3 rounded-xl border-l-4 border-accent bg-accent/5 dark:bg-accent/10 p-4 text-sm text-ink-700 dark:text-ink-200 leading-relaxed animate-fade-in">
            <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mb-1.5">
              {t(lang, 'explanation')}
            </div>
            <Markdown>{explanation}</Markdown>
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
