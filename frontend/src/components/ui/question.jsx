import { Check, Eye, EyeOff, X } from 'lucide-react'
import Markdown from '../Markdown'
import { useT } from '../../lib/i18n'
import { isRightChoice } from '../../lib/trials'

export const letterAt = (index) => String.fromCharCode(65 + index)
const LEVELS = ['easy', 'medium', 'hard']

// The state an answer shows once its question has been marked.
export function markedState(index, picked, question) {
  return isRightChoice(question, index) ? 'right' : index === picked ? 'wrong' : undefined
}

// An answer. Without `onPick` it is only a record of one, as in a review. Text is
// read as Markdown; anything else, such as a reader's own MathText, goes in as is.
// The letter is read out too: a formula alone gives a button no name.
export function Choice({ index, state, done = false, onPick, testId, children }) {
  const { t } = useT()
  const Tag = onPick ? 'button' : 'div'
  return (
    <Tag
      {...(onPick ? { type: 'button', onClick: onPick, disabled: done } : {})}
      data-testid={testId}
      data-state={state}
      className={`choice ${onPick ? 'tap' : ''} ${done && !state ? 'opacity-75' : ''}`}
    >
      <span className="num">
        {letterAt(index)}
      </span>
      <span className="min-w-0 flex-1 pt-0.5">
        {typeof children === 'string' ? <Markdown className="!my-0">{children}</Markdown> : children}
      </span>
      {state === 'right' && <Check className="good mt-1.5 h-5 w-5 shrink-0" strokeWidth={3} aria-label={t('correctAnswer')} />}
      {state === 'wrong' && <X className="bad mt-1.5 h-5 w-5 shrink-0" strokeWidth={3} aria-label={t('yourAnswer')} />}
    </Tag>
  )
}

export function Explanation({ children, className = '' }) {
  const { t } = useT()
  return (
    <div className={`rounded-2xl bg-graphite/5 p-4 text-[16px] leading-relaxed text-graphite-soft dark:bg-white/5 dark:text-paper/75 ${className}`}>
      <h4 className="mb-1.5 title-card">{t('explanation')}</h4>
      <Markdown>{children}</Markdown>
    </div>
  )
}

// Easy, medium, hard. A level with no questions stays visible but cannot be picked.
export function LevelSwitch({ value, has, onPick }) {
  const { t } = useT()
  return (
    <div className="seg" role="group" aria-label={t('difficulty')}>
      {LEVELS.map((level) => (
        <button
          key={level}
          type="button"
          className="tap disabled:opacity-40"
          disabled={!has(level)}
          aria-pressed={level === value}
          onClick={() => onPick(level)}
          data-testid={`quiz-difficulty-${level}`}
        >
          {t(level)}
        </button>
      ))}
    </div>
  )
}

// One practice question with its answer. Multiple choice marks itself on the
// first tap; an open question shows its answer when asked.
export function QuizQuestion({ question, explanation = '', index, total, selected = null, shown = false, onPick, onToggle, onNext }) {
  const { t } = useT()
  const mcq = question.choices?.length > 0 && question.answer != null
  const answered = mcq ? selected !== null : shown

  return (
    <div className="sheet card-inset-lg">
      <div className="flex items-center gap-3">
        <h3 className="flex items-center gap-3">
          <span className="sr-only">{t('questionWord')} </span>
          <span className="num num-lg">{index + 1}</span>
        </h3>
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-graphite/10 dark:bg-paper/15">
          <span
            className="block h-full rounded-full bg-doodle-blue transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }}
          />
        </span>
        <span className="small-print tabular-nums">
          {index + 1}/{total}
        </span>
      </div>

      {/* Question text is read, not sketched: a plain sans reads faster than the
          handwriting face. */}
      <div className="mt-5 font-sans text-[1.15rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.25rem]">
        <Markdown>{question.q}</Markdown>
      </div>

      {mcq ? (
        <div className="mt-5 space-y-2.5">
          {question.choices.map((choice, position) => (
            <Choice
              key={position}
              index={position}
              done={answered}
              state={answered ? markedState(position, selected, question) : undefined}
              onPick={() => onPick(position)}
              testId={`quiz-choice-${position}`}
            >
              {choice}
            </Choice>
          ))}
          <p role="status" data-testid="quiz-feedback" className={answered ? `title-card !mt-4 ${isRightChoice(question, selected) ? 'good' : 'bad'}` : 'sr-only'}>
            {answered && t(isRightChoice(question, selected) ? 'correct' : 'wrong')}
          </p>
        </div>
      ) : (
        <>
          <button type="button" onClick={onToggle} data-testid="quiz-toggle" className="tap mt-5 btn btn-quiet">
            {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            {t(shown ? 'hideAnswer' : 'showAnswer')}
          </button>
          {shown && (
            <div className="mt-3 rounded-2xl bg-highlight-green/40 p-4 text-[16px] leading-relaxed text-graphite dark:bg-highlight-green/10 dark:text-paper/85">
              <Markdown>{question.a}</Markdown>
            </div>
          )}
        </>
      )}

      {answered && explanation && <Explanation className="mt-4">{explanation}</Explanation>}

      <div className="mt-5 flex justify-end">
        <button type="button" onClick={onNext} data-testid="quiz-next" disabled={!answered} className="tap btn btn-primary">
          {t(index === total - 1 ? 'viewResult' : 'nextQuestion')}
        </button>
      </div>
    </div>
  )
}
