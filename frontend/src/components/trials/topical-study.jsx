import { useEffect, useMemo, useState } from 'react'
import { Check, PartyPopper, RotateCcw, Sparkles, X } from 'lucide-react'
import SectionLabel from '../ui/section-label'
import Markdown from '../Markdown'
import ClozePart from './cloze-part'
import { getTrial } from '../../content/trials'
import { partScore } from '../../lib/trials'

const LETTERS = ['A', 'B', 'C', 'D']

// Short praise lines rotate by question so repeat answers still feel fresh.
const PRAISE = [
  'Nailed it.',
  'Sharp memory!',
  'That\u2019s the one.',
  'Spot on.',
  'You know this.',
  'Locked in.',
]

const NUDGE = [
  'Not quite \u2014 reread the stem.',
  'Close, but no. Think again.',
  'Hmm. The notes have this one.',
  'Wrong turn. Try once more.',
]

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

function McqCard({
  question,
  picked,
  explanation,
  onPick,
  onToggleExplanation,
  onTryAgain,
}) {
  const correct = question.answer
  const checked = picked != null
  const gotIt = checked && picked === correct
  const message = checked
    ? gotIt
      ? pickMessage(PRAISE, `p1-${question.key}`)
      : pickMessage(NUDGE, `p1-${question.key}`)
    : null

  function choose(index) {
    if (checked) return
    onPick(index)
  }

  return (
    <article
      data-testid={`topical-p1-${question.key}`}
      className="border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-rule card-region py-4 dark:border-rule-dark">
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
          {question.trialLabel} · Paper 1 · Question {String(question.n).padStart(2, '0')}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
          1 mark
        </span>
      </header>

      <div className="card-region py-5">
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
                  className={`tap flex w-full items-start gap-3 border px-4 py-3 text-left transition-colors ${tone} ${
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

        <div className="mt-5 flex min-h-[2rem] flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 dark:border-rule-dark">
          <div aria-live="polite" className="flex items-center gap-2">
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
                Choose one to mark it.
              </span>
            )}
            {checked && (
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                Answer · <b className="text-graphite dark:text-paper/80">{LETTERS[correct]}</b>
              </span>
            )}
          </div>

          {checked && (
            <button
              type="button"
              onClick={onTryAgain}
              className="tap inline-flex h-8 items-center gap-1.5 border border-rule px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/50 dark:hover:border-paper/30 dark:hover:text-paper"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Try again
            </button>
          )}
        </div>

        {checked && question.a && (
          <div className="mt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onToggleExplanation}
                aria-expanded={explanation}
                className="tap inline-flex min-h-9 items-center border border-graphite/30 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:text-school-light"
              >
                {explanation ? 'Hide explanation' : 'Show explanation'}
              </button>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                {gotIt ? 'Recall confirmed' : 'Check the reason'}
              </span>
            </div>

            {explanation && (
              <div className="panel-in mt-3 border-l-2 border-school bg-paper-warm/55 callout-inset text-[12px] leading-6 text-graphite-soft dark:border-school-light dark:bg-white/[0.03] dark:text-paper/60">
                <Markdown className="!my-0">{question.a}</Markdown>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

function ClozeCard({
  question,
  section,
  values,
  checked,
  onChange,
  onCheck,
  onReset,
}) {
  return (
    <article
      data-testid={`topical-p2-${question.key}`}
      className="border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-rule card-region py-4 dark:border-rule-dark">
        <div className="min-w-0">
          <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
            {question.trialLabel} · Paper 2 · Bahagian {section} · Question{' '}
            {String(question.n).padStart(2, '0')}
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

      <div className="card-region divide-y divide-rule/70 dark:divide-rule-dark/70">
        {question.parts.map((part) => {
          const partKey = `${question.key}-${part.id}`
          return (
            <ClozePart
              key={partKey}
              part={part}
              values={values[partKey] || []}
              checked={Boolean(checked[partKey])}
              onChange={(next) => onChange(partKey, next)}
              onCheck={() => onCheck(partKey)}
              onReset={() => onReset(partKey)}
            />
          )
        })}
      </div>
    </article>
  )
}

// Answer-first practice: the student picks MCQ letters and completes cloze
// blanks before the explanation or marking scheme becomes available. Marks are
// session-only and never touch a saved paper attempt.
export default function TopicalStudy({ topic, sources }) {
  const [explanations, setExplanations] = useState(() => new Set())
  const [p1Picks, setP1Picks] = useState(() => ({}))
  const [p2Values, setP2Values] = useState(() => ({}))
  const [p2Checked, setP2Checked] = useState(() => ({}))

  useEffect(() => {
    setExplanations(new Set())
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
        const trialLabel = trial ? `${trial.district} ${trial.year}` : source.trialId

        return source.paper1.questions
          .filter((question) => source.paper1Numbers.includes(question.n))
          .sort((a, b) => a.n - b.n)
          .map((question) => ({
            ...question,
            key: `${source.trialId}-${question.n}`,
            trialLabel,
          }))
      }),
    [sources],
  )

  const p2 = useMemo(
    () =>
      sources.flatMap((source) => {
        const trial = getTrial(source.trialId)
        const trialLabel = trial ? `${trial.district} ${trial.year}` : source.trialId

        return source.paper2.sections
          .flatMap((section) =>
            section.questions.map((question) => ({ ...question, section: section.id })),
          )
          .filter((question) => source.paper2Numbers.includes(question.n))
          .sort((a, b) => a.n - b.n)
          .map((question) => ({
            ...question,
            key: `${source.trialId}-${question.n}`,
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
  const allExplanationsOpen = p1.length > 0 && explanations.size === p1.length

  const p1Correct = p1.reduce(
    (total, question) => total + (p1Picks[question.key] === question.answer ? 1 : 0),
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

  function toggleExplanation(key) {
    setExplanations((previous) => {
      const next = new Set(previous)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleAllExplanations() {
    if (allExplanationsOpen) {
      setExplanations(new Set())
      return
    }
    setExplanations(new Set(p1.map((question) => `p1-${question.key}`)))
  }

  function resetSet() {
    setP1Picks({})
    setP2Values({})
    setP2Checked({})
    setExplanations(new Set())
  }

  function retryQuestion(key) {
    setP1Picks((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
    setExplanations((previous) => {
      const next = new Set(previous)
      next.delete(`p1-${key}`)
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
    return (
      <div className="border border-rule bg-paper-warm/55 callout-inset text-[13px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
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
          <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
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
            Start over
          </button>
          {allDone && p1.length > 0 && (
            <button
              type="button"
              onClick={toggleAllExplanations}
              className="tap inline-flex min-h-9 items-center border border-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite"
            >
              {explanations.size ? 'Hide all explanations' : 'Review all explanations'}
            </button>
          )}
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalItems}
        aria-valuenow={doneItems}
        aria-label="Questions attempted in this study set"
        className="mt-4 h-1 w-full bg-rule/60 dark:bg-rule-dark/60"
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
              <>
                {' · '}
                <b className="text-emerald-700 dark:text-emerald-300">{p1Correct}</b> correct
              </>
            )}
          </span>
        )}
        {p2.length > 0 && (
          <span>
            Paper 2 · {questionLabel(p2.length)} · {p2CheckedCount}/{p2PartIds.length} parts checked
            {p2CheckedCount > 0 && (
              <>
                {' · '}
                <b className="text-emerald-700 dark:text-emerald-300">{p2Marks}</b>/
                {p2TotalMarks} marks
              </>
            )}
          </span>
        )}
      </div>

      {allDone && (
        <div
          data-testid="topical-complete"
          className="panel-in mt-5 flex flex-wrap items-center justify-between gap-3 border border-school/30 bg-school-50 px-4 py-4 dark:border-school-light/30 dark:bg-school-light/[0.08]"
        >
          <div className="flex items-center gap-2.5">
            <PartyPopper className="h-4 w-4 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
            <p className="text-[12px] leading-6 text-graphite-soft dark:text-paper/65">
              <b className="text-graphite dark:text-paper">Set complete.</b> Paper 1{' '}
              {p1Correct}/{p1.length} correct · Paper 2 {p2Marks}/{p2TotalMarks} marks. Review
              the explanations, or start over for another pass.
            </p>
          </div>
        </div>
      )}

      {p1.length > 0 && (
        <section aria-labelledby="topical-paper-1" className="mt-8">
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
          <div className="mt-5 space-y-5">
            {p1.map((question) => (
              <McqCard
                key={question.key}
                question={question}
                picked={p1Picks[question.key]}
                explanation={explanations.has(`p1-${question.key}`)}
                onPick={(index) =>
                  setP1Picks((previous) => ({ ...previous, [question.key]: index }))
                }
                onToggleExplanation={() => toggleExplanation(`p1-${question.key}`)}
                onTryAgain={() => retryQuestion(question.key)}
              />
            ))}
          </div>
        </section>
      )}

      {p2.length > 0 && (
        <section aria-labelledby="topical-paper-2" className="mt-10">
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
          <div className="mt-5 space-y-5">
            {p2.map((question) => (
              <ClozeCard
                key={question.key}
                question={question}
                section={question.section}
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
