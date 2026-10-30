import { useEffect, useMemo, useState } from 'react'
import { Check, PartyPopper, RotateCcw, Sparkles, X } from 'lucide-react'
import SectionLabel from '../ui/section-label'
import Markdown from '../Markdown'
import {
  blankValues,
  isPartFilled,
  normalizeAnswer,
  partScore,
  shuffleWithSeed,
} from '../../lib/trials'

const LETTERS = ['A', 'B', 'C', 'D']
const PLACEHOLDER = /(\{\{\d+\}\})/g

// Short praise lines. They fire on every correct answer so the student feels
// the win without leaving the page; rotating through them keeps it fresh.
const PRAISE = [
  'Nailed it.',
  'Sharp memory!',
  'That\u2019s the one.',
  'Spot on.',
  'You know this.',
  'Locked in.',
]

// Gentle nudges for a wrong pick — never shaming, always pointing back at
// the chapter notes so the student can close the gap themselves.
const NUDGE = [
  'Not quite \u2014 reread the stem.',
  'Close, but no. Think again.',
  'Hmm. The notes have this one.',
  'Wrong turn. Try once more.',
]

function fillText(text, answers) {
  return String(text || '').replace(/\{\{(\d+)\}\}/g, (match, index) => {
    const answer = answers?.[Number(index) - 1]
    return answer ? `**${answer}**` : match
  })
}

function questionMax(question) {
  return question.parts.reduce((total, part) => total + part.marks, 0)
}

function questionLabel(count, noun = 'question') {
  return `${count} ${count === 1 ? noun : `${noun}s`}`
}

// Stable per-question message slot so the same question always lands on the
// same line within a session; different questions rotate through the pool.
function pickMessage(pool, seed) {
  let h = 2166136261
  const value = String(seed)
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return pool[(h >>> 0) % pool.length]
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function McqCard({ question, revealed, onToggle }) {
  const correct = question.answer
  const [picked, setPicked] = useState(null)
  const checked = picked != null

  function choose(index) {
    if (checked) return
    setPicked(index)
  }

  function retry() {
    setPicked(null)
  }

  const gotIt = checked && picked === correct
  const miss = checked && picked !== correct
  const message = checked
    ? gotIt
      ? pickMessage(PRAISE, `p1-${question.n}`)
      : pickMessage(NUDGE, `p1-${question.n}`)
    : null

  return (
    <article
      data-testid={`topical-p1-${question.n}`}
      className="border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-5 py-3 dark:border-rule-dark">
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
          Paper 1 · Question {String(question.n).padStart(2, '0')}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
          1 mark
        </span>
      </header>

      <div className="px-5 py-5">
        <div className="font-serif text-lg leading-snug tracking-[-0.01em] text-graphite dark:text-paper">
          <Markdown>{question.stem}</Markdown>
        </div>

        <ol className="mt-5 space-y-2" aria-label="Answer choices">
          {question.choices.map((choice, index) => {
            const isCorrect = index === correct
            const isPicked = picked === index
            const showAsRight = checked && isCorrect
            const showAsWrong = checked && isPicked && !isCorrect

            let tone =
              'border-rule/80 bg-paper/35 dark:border-rule-dark/80 dark:bg-white/[0.015]'
            if (!checked) {
              tone =
                'border-rule/80 bg-paper/35 hover:border-school/45 hover:bg-school-50 dark:border-rule-dark/80 dark:bg-white/[0.015] dark:hover:border-school-light/35 dark:hover:bg-school-light/[0.08]'
            } else if (showAsRight) {
              tone =
                'border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-400/10'
            } else if (showAsWrong) {
              tone = 'border-red-500 bg-red-50 dark:border-red-400 dark:bg-red-400/10'
            }

            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => choose(index)}
                  disabled={checked}
                  aria-pressed={isPicked}
                  className={`tap flex w-full items-start gap-3 border px-3.5 py-2.5 text-left transition-colors ${tone} ${
                    checked ? 'cursor-default' : ''
                  }`}
                >
                  <span
                    className={`mt-[-0.05rem] grid h-6 w-6 shrink-0 place-items-center border text-[10px] font-bold ${
                      showAsRight
                        ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-graphite'
                        : showAsWrong
                          ? 'border-red-500 bg-red-500 text-white dark:border-red-400 dark:bg-red-400 dark:text-graphite'
                          : 'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/50'
                    }`}
                    aria-hidden="true"
                  >
                    {LETTERS[index]}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] leading-relaxed text-graphite-soft dark:text-paper/70">
                    <Markdown className="!my-0">{choice}</Markdown>
                  </span>
                  {showAsRight && (
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300"
                      aria-label="Correct answer"
                    />
                  )}
                  {showAsWrong && (
                    <X
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-300"
                      aria-label="Your pick"
                    />
                  )}
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mt-4 flex min-h-[1.25rem] items-center justify-between gap-3" aria-live="polite">
          {message ? (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                gotIt
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-red-700 dark:text-red-300'
              }`}
            >
              {gotIt ? (
                <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {message}
            </span>
          ) : (
            <span className="text-[10px] uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/35">
              Pick an answer to lock it in.
            </span>
          )}

          {checked && (
            <button
              type="button"
              onClick={retry}
              className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/50 dark:hover:border-paper/30 dark:hover:text-paper"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Try again
            </button>
          )}
        </div>

        {(revealed || (checked && !gotIt)) && (
          <>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 dark:border-rule-dark">
              <button
                type="button"
                onClick={onToggle}
                aria-expanded={revealed}
                className="tap inline-flex min-h-9 items-center border border-graphite/30 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:text-school-light"
              >
                {revealed ? 'Hide explanation' : 'Show explanation'}
              </button>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                Answer · <b className="text-graphite dark:text-paper/80">{LETTERS[correct]}</b>
              </span>
            </div>

            {revealed && question.a && (
              <div className="mt-4 border-l-2 border-school bg-paper-warm/55 px-3 py-2 text-[12px] leading-6 text-graphite-soft dark:border-school-light dark:bg-white/[0.03] dark:text-paper/60">
                <Markdown className="!my-0">{question.a}</Markdown>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}

function ClozeBlank({ index, value, answer, checked, active, disabled, onTap }) {
  const correct = checked && value && normalizeAnswer(value) === normalizeAnswer(answer)
  const wrong = checked && value && !correct

  let tone =
    'border-graphite/30 bg-transparent text-graphite dark:border-paper/25 dark:text-paper'
  if (!checked) {
    if (active) {
      tone =
        'border-school bg-school-50 text-graphite ring-2 ring-school/20 dark:border-school-light dark:bg-school-light/15 dark:text-paper dark:ring-school-light/20'
    } else if (value) {
      tone =
        'border-graphite/40 bg-paper-warm/80 text-graphite dark:border-paper/30 dark:bg-white/[0.06] dark:text-paper'
    }
  } else if (correct) {
    tone =
      'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-200'
  } else {
    tone = 'border-red-500 bg-red-50 text-red-700 dark:border-red-400 dark:bg-red-400/10 dark:text-red-200'
  }

  return (
    <span className="inline-flex max-w-full items-baseline">
      <button
        type="button"
        onClick={onTap}
        disabled={disabled}
        data-blank={index}
        data-active={active || undefined}
        aria-label={`Blank ${index + 1}${value ? `: ${value}` : ''}`}
        className={`mx-0.5 inline-flex min-h-[1.9rem] min-w-[6rem] max-w-full translate-y-[2px] items-center justify-center border-b-2 px-2 text-[13px] font-semibold leading-tight transition-colors ${tone} ${
          disabled ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        <span className="truncate">{value || '\u00a0'}</span>
        {active && !value && !checked && (
          <span
            aria-hidden="true"
            className="blank-caret ml-0.5 h-4 w-[2px] shrink-0 bg-school dark:bg-school-light"
          />
        )}
      </button>
      {wrong && (
        <span className="ml-1 inline-flex items-center gap-1 align-baseline text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="h-3 w-3" aria-hidden="true" />
          {answer}
        </span>
      )}
    </span>
  )
}

function ClozePartInline({ part, values, checked, onChange, onCheck, onReset }) {
  const current = blankValues(part, values)
  const [active, setActive] = useState(null)
  const filled = isPartFilled(part, values)
  const score = partScore(part, values)
  const bank = useMemo(() => shuffleWithSeed(part.bank, `${part.id}-bank`), [part])
  const disabled = checked

  function place(word) {
    if (disabled) return
    const next = blankValues(part, values)
    let target = active
    if (target == null || next[target]) target = next.findIndex((v) => !v)
    if (target === -1) return
    next[target] = word
    onChange(next)
    const after = next.findIndex((v, i) => i > target && !v)
    setActive(after === -1 ? null : after)
  }

  function tapBlank(index) {
    if (disabled) return
    const next = blankValues(part, values)
    if (next[index]) {
      next[index] = null
      onChange(next)
    }
    setActive(index)
  }

  const tokens = part.text.split(PLACEHOLDER)
  let blankIndex = -1

  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold tracking-[0.12em] text-school dark:text-school-light">
            {part.label}
          </div>
          <p className="mt-1 font-serif text-[1.05rem] leading-snug tracking-[-0.005em] text-graphite dark:text-paper sm:text-[1.15rem]">
            {part.prompt}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 border border-rule px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:border-rule-dark dark:text-paper/45">
          {part.marks} {part.marks === 1 ? 'mark' : 'marks'}
        </span>
      </div>

      {part.context && (
        <div className="mt-3 border-l-2 border-rule bg-paper-warm/55 px-3.5 py-3 text-[12.5px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
          <Markdown className="!my-0">{part.context}</Markdown>
        </div>
      )}

      <div className="mt-4 text-[14px] leading-[2.15] text-graphite-soft dark:text-paper/70">
        {tokens.map((token, index) => {
          const match = token.match(/^\{\{(\d+)\}\}$/)
          if (!match) return <span key={index}>{token}</span>
          blankIndex += 1
          const position = blankIndex
          return (
            <ClozeBlank
              key={index}
              index={position}
              value={current[position]}
              answer={part.answers[position]}
              checked={checked}
              active={active === position}
              disabled={disabled}
              onTap={() => tapBlank(position)}
            />
          )
        })}
      </div>

      <div className="mt-4 border-t border-dashed border-rule pt-3 dark:border-rule-dark">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/40">
            Word bank
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/30">
            {checked ? 'Marked' : filled ? 'Ready' : `${part.answers.length} blanks`}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {bank.map((word) => {
            const used = current.includes(word)
            return (
              <button
                key={word}
                type="button"
                onClick={() => place(word)}
                disabled={used || disabled}
                className={`tap inline-flex min-h-[2rem] items-center border px-2.5 text-[12px] font-medium transition-colors ${
                  used
                    ? 'cursor-default border-rule/40 bg-transparent text-graphite-muted/30 dark:border-rule-dark/40 dark:text-paper/15'
                    : 'border-rule bg-surface-light text-graphite shadow-soft hover:border-school/45 hover:bg-school-50 hover:text-school active:translate-y-px dark:border-rule-dark dark:bg-surface-dark dark:text-paper/75 dark:hover:border-school-light/35 dark:hover:bg-school-light/[0.08] dark:hover:text-school-light'
                } ${disabled && !used ? 'opacity-50' : ''}`}
              >
                {word}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-[1.25rem]">
          {checked ? (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                score === part.marks
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-red-700 dark:text-red-300'
              }`}
            >
              {score === part.marks ? (
                <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {score === part.marks
                ? `${pickMessage(PRAISE, `p2-${part.id}`)} ${score}/${part.marks}`
                : `${pickMessage(NUDGE, `p2-${part.id}`)} ${score}/${part.marks}`}
            </span>
          ) : (
            <span className="text-[10px] uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/35">
              Tap a blank, then a word.
            </span>
          )}
        </div>

        {checked ? (
          <button
            type="button"
            onClick={onReset}
            className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/50 dark:hover:border-paper/30 dark:hover:text-paper"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Try again
          </button>
        ) : (
          <button
            type="button"
            onClick={onCheck}
            disabled={!filled}
            className="tap inline-flex h-8 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-60 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light dark:disabled:border-rule-dark dark:disabled:bg-transparent dark:disabled:text-paper/30"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            Check
          </button>
        )}
      </div>

      {checked && (
        <details
          open={score < part.marks}
          className="mt-3 border border-rule bg-paper-warm/45 dark:border-rule-dark dark:bg-white/[0.025]"
        >
          <summary className="cursor-pointer px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted marker:text-school dark:text-paper/45 dark:marker:text-school-light">
            Marking scheme
          </summary>
          <div className="border-t border-rule px-3 pb-3 pt-2.5 dark:border-rule-dark">
            <ul className="space-y-1.5">
              {part.scheme.map((point) => (
                <li
                  key={point}
                  className="flex gap-2 text-[12px] leading-5 text-graphite-soft dark:text-paper/60"
                >
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-school dark:bg-school-light" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            {part.schemeNote && (
              <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/35">
                {part.schemeNote}
              </p>
            )}
          </div>
        </details>
      )}
    </div>
  )
}

function ClozeCard({ question, section, revealedParts, toggleRevealed, values, checked, onChange, onCheck, onReset }) {
  return (
    <article
      data-testid={`topical-p2-${question.n}`}
      className="border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-rule px-5 py-4 dark:border-rule-dark">
        <div className="min-w-0">
          <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
            Paper 2 · Bahagian {section} · Question {String(question.n).padStart(2, '0')}
          </div>
          {question.stimulus && (
            <p className="mt-1 max-w-2xl text-[12.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {question.stimulus}
            </p>
          )}
        </div>
        <span className="shrink-0 border border-rule px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:border-rule-dark dark:text-paper/40">
          {questionMax(question)} marks
        </span>
      </header>

      <div className="divide-y divide-rule/70 dark:divide-rule-dark/70">
        {question.parts.map((part) => (
          <ClozePartInline
            key={part.id}
            part={part}
            values={values[part.id]}
            checked={Boolean(checked[part.id]) || revealedParts.has(`p2-${part.id}`)}
            onChange={(next) => onChange(part.id, next)}
            onCheck={() => onCheck(part.id)}
            onReset={() => onReset(part.id)}
          />
        ))}
      </div>
    </article>
  )
}

// Interactive study set: the student picks MCQ letters and fills cloze blanks
// with instant feedback, so the act of answering is what cements the recall.
// Still unscored and device-local — nothing here touches a saved paper attempt.
export default function TopicalStudy({ trial, topic, paper1, paper2 }) {
  const [revealed, setRevealed] = useState(() => new Set())
  const [p1Picks, setP1Picks] = useState(() => ({}))
  const [p2Values, setP2Values] = useState(() => ({}))
  const [p2Checked, setP2Checked] = useState(() => ({}))

  // Reset the whole set when the student switches topics or trials, so a
  // half-done attempt does not leak into the next chapter.
  useEffect(() => {
    setRevealed(new Set())
    setP1Picks({})
    setP2Values({})
    setP2Checked({})
  }, [trial.id, topic.id])

  const p1 = useMemo(
    () =>
      paper1.questions
        .filter((question) => topic.paper1.includes(question.n))
        .sort((a, b) => a.n - b.n),
    [paper1, topic],
  )

  const p2 = useMemo(
    () =>
      paper2.sections
        .flatMap((section) =>
          section.questions.map((question) => ({ ...question, section: section.id })),
        )
        .filter((question) => topic.paper2.includes(question.n))
        .sort((a, b) => a.n - b.n),
    [paper2, topic],
  )

  const p1Keys = useMemo(() => p1.map((q) => q.n), [p1])
  const p2PartIds = useMemo(
    () => p2.flatMap((q) => q.parts.map((part) => part.id)),
    [p2],
  )

  const p1Answered = p1Keys.filter((n) => p1Picks[n] != null).length
  const p2CheckedCount = p2PartIds.filter((id) => p2Checked[id]).length
  const totalItems = p1Keys.length + p2PartIds.length
  const doneItems = p1Answered + p2CheckedCount
  const allDone = totalItems > 0 && doneItems === totalItems

  const p1Correct = p1.reduce(
    (total, q) => total + (p1Picks[q.n] === q.answer ? 1 : 0),
    0,
  )
  const p2Marks = p2.reduce(
    (total, q) =>
      total +
      q.parts.reduce(
        (sum, part) => sum + (p2Checked[part.id] ? partScore(part, p2Values[part.id]) : 0),
        0,
      ),
    0,
  )
  const p2TotalMarks = p2.reduce((total, q) => total + questionMax(q), 0)

  function toggle(key) {
    setRevealed((previous) => {
      const next = new Set(previous)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function revealAll() {
    const keys = [
      ...p1.map((q) => `p1-${q.n}`),
      ...p2.flatMap((q) => q.parts.map((part) => `p2-${part.id}`)),
    ]
    setRevealed(new Set(keys))
  }

  function hideAll() {
    setRevealed(new Set())
  }

  function resetSet() {
    setP1Picks({})
    setP2Values({})
    setP2Checked({})
    setRevealed(new Set())
  }

  function changePart(partId, next) {
    setP2Values((prev) => ({ ...prev, [partId]: next }))
  }

  function checkPart(partId) {
    setP2Checked((prev) => ({ ...prev, [partId]: true }))
  }

  function resetPart(partId) {
    setP2Checked((prev) => ({ ...prev, [partId]: false }))
  }

  if (!p1.length && !p2.length) {
    return (
      <div className="border border-rule bg-paper-warm/55 px-4 py-4 text-[13px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
        No trial questions are tagged to this chapter yet.
      </div>
    )
  }

  const progressPct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/15 pb-3 dark:border-paper/15">
        <div>
          <SectionLabel>Study set</SectionLabel>
          <h2 className="mt-1.5 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
            Answer it, don&rsquo;t just read it.
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetSet}
            disabled={doneItems === 0}
            className="tap inline-flex min-h-9 items-center gap-1.5 border border-rule px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite disabled:cursor-not-allowed disabled:opacity-40 dark:border-rule-dark dark:text-paper/50 dark:hover:border-paper/30 dark:hover:text-paper"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset set
          </button>
          <button
            type="button"
            onClick={allDone ? hideAll : revealAll}
            className="tap inline-flex min-h-9 items-center border border-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite"
          >
            {allDone ? 'Hide all explanations' : 'Reveal all answers'}
          </button>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalItems}
        aria-valuenow={doneItems}
        aria-label="Questions attempted in this study set"
        className="mt-4 h-px w-full bg-rule/60 dark:bg-rule-dark/60"
      >
        <div
          className="h-full bg-school transition-[width] duration-500 motion-reduce:transition-none dark:bg-school-light"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
        {p1.length > 0 && (
          <span>
            Paper 1 · {questionLabel(p1.length)} · {p1Answered}/{p1.length} answered
            {p1Answered > 0 && (
              <> · <b className="text-emerald-700 dark:text-emerald-300">{p1Correct}</b> correct</>
            )}
          </span>
        )}
        {p2.length > 0 && (
          <span>
            Paper 2 · {questionLabel(p2.length)} · {p2CheckedCount}/{p2PartIds.length} parts checked
            {p2CheckedCount > 0 && (
              <> · <b className="text-emerald-700 dark:text-emerald-300">{p2Marks}</b>/{p2TotalMarks} marks</>
            )}
          </span>
        )}
      </div>

      {p1.length > 0 && (
        <section aria-labelledby="topical-paper-1" className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h3
              id="topical-paper-1"
              className="font-serif text-xl leading-none tracking-[-0.02em] text-graphite dark:text-paper"
            >
              Paper 1
            </h3>
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
              Pick a letter · 1 mark each
            </span>
          </div>
          <div className="mt-3 space-y-4">
            {p1.map((question) => (
              <McqCard
                key={question.n}
                question={question}
                revealed={revealed.has(`p1-${question.n}`)}
                onToggle={() => toggle(`p1-${question.n}`)}
              />
            ))}
          </div>
        </section>
      )}

      {p2.length > 0 && (
        <section aria-labelledby="topical-paper-2" className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h3
              id="topical-paper-2"
              className="font-serif text-xl leading-none tracking-[-0.02em] text-graphite dark:text-paper"
            >
              Paper 2
            </h3>
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
              Fill the blanks from the word bank
            </span>
          </div>
          <div className="mt-3 space-y-4">
            {p2.map((question) => (
              <ClozeCard
                key={question.n}
                question={question}
                section={question.section}
                revealedParts={revealed}
                toggleRevealed={toggle}
                values={p2Values}
                checked={p2Checked}
                onChange={changePart}
                onCheck={checkPart}
                onReset={resetPart}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}