import { useEffect, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import SectionLabel from '../ui/section-label'
import Markdown from '../Markdown'

const LETTERS = ['A', 'B', 'C', 'D']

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

function McqCard({ question, revealed, onToggle }) {
  const correct = question.answer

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
            const isCorrect = revealed && index === correct
            return (
              <li
                key={index}
                className={`flex items-start gap-3 border px-3.5 py-2.5 transition-colors ${
                  isCorrect
                    ? 'border-school/45 bg-school-50 dark:border-school-light/35 dark:bg-school-light/[0.08]'
                    : 'border-rule/80 bg-paper/35 dark:border-rule-dark/80 dark:bg-white/[0.015]'
                }`}
              >
                <span
                  className={`mt-[-0.05rem] grid h-6 w-6 shrink-0 place-items-center border text-[10px] font-bold ${
                    isCorrect
                      ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                      : 'border-rule bg-paper-warm text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/50'
                  }`}
                  aria-hidden="true"
                >
                  {LETTERS[index]}
                </span>
                <span className="min-w-0 flex-1 text-[13px] leading-relaxed text-graphite-soft dark:text-paper/70">
                  <Markdown className="!my-0">{choice}</Markdown>
                </span>
                {isCorrect && (
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-school dark:text-school-light"
                    aria-label="Correct answer"
                  />
                )}
              </li>
            )
          })}
        </ol>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 dark:border-rule-dark">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={revealed}
            className="tap inline-flex min-h-9 items-center border border-graphite/30 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:text-school-light"
          >
            {revealed ? 'Hide answer' : 'Reveal answer'}
          </button>
          {revealed && (
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
              Answer · <b className="text-graphite dark:text-paper/80">{LETTERS[correct]}</b>
            </span>
          )}
        </div>

        {revealed && question.a && (
          <div className="mt-4 border-l-2 border-school bg-paper-warm/55 px-3 py-2 text-[12px] leading-6 text-graphite-soft dark:border-school-light dark:bg-white/[0.03] dark:text-paper/60">
            <Markdown className="!my-0">{question.a}</Markdown>
          </div>
        )}
      </div>
    </article>
  )
}

function ClozePart({ part, revealed, onToggle }) {
  return (
    <div className="px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/35">
            {part.label} · {part.marks} {part.marks === 1 ? 'mark' : 'marks'}
          </div>
          <p className="mt-1 text-[13px] font-semibold leading-6 text-graphite dark:text-paper/80">
            {part.prompt}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={revealed}
          className="tap inline-flex min-h-9 shrink-0 items-center border border-graphite/30 px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:text-school dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:text-school-light"
        >
          {revealed ? 'Hide scheme' : 'Show scheme'}
        </button>
      </div>

      {part.context && (
        <div className="mt-3 border-l-2 border-rule pl-3 text-[12.5px] leading-6 text-graphite-soft dark:border-rule-dark dark:text-paper/60">
          <Markdown className="!my-0">{part.context}</Markdown>
        </div>
      )}

      {revealed && (
        <div className="mt-4 border border-rule bg-paper-warm/55 p-4 dark:border-rule-dark dark:bg-white/[0.03]">
          <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-school dark:text-school-light">
            Model answer
          </div>
          <div className="mt-2 text-[13px] leading-6 text-graphite-soft dark:text-paper/70">
            <Markdown className="!my-0">{fillText(part.text, part.answers)}</Markdown>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {part.answers.map((answer, index) => (
              <span
                key={`${answer}-${index}`}
                className="border border-rule bg-paper px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-graphite-muted dark:border-rule-dark dark:bg-white/5 dark:text-paper/50"
              >
                {answer}
              </span>
            ))}
          </div>

          {part.scheme?.length > 0 && (
            <div className="mt-4 border-t border-rule pt-3 dark:border-rule-dark">
              <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/35">
                Marking points
              </div>
              <ul className="mt-2 space-y-1.5">
                {part.scheme.map((point, index) => (
                  <li
                    key={index}
                    className="flex gap-2 text-[12px] leading-5 text-graphite-soft dark:text-paper/60"
                  >
                    <span
                      className="mt-[0.45rem] h-1 w-1 shrink-0 bg-school dark:bg-school-light"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {part.schemeNote && (
            <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/35">
              {part.schemeNote}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ClozeCard({ question, section, revealed, onToggle }) {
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
          <ClozePart
            key={part.id}
            part={part}
            revealed={revealed.has(`p2-${part.id}`)}
            onToggle={() => onToggle(`p2-${part.id}`)}
          />
        ))}
      </div>
    </article>
  )
}

// Read-only study set: the student reads the question, reveals the answer or
// the marking scheme when ready, then moves on. Nothing is scored or stored,
// so this cannot disturb a paper attempt in progress.
export default function TopicalStudy({ trial, topic, paper1, paper2 }) {
  const [revealed, setRevealed] = useState(() => new Set())

  useEffect(() => {
    setRevealed(new Set())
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

  const keys = useMemo(
    () => [
      ...p1.map((question) => `p1-${question.n}`),
      ...p2.flatMap((question) =>
        question.parts.map((part) => `p2-${part.id}`),
      ),
    ],
    [p1, p2],
  )
  const allRevealed = keys.length > 0 && keys.every((key) => revealed.has(key))

  function toggle(key) {
    setRevealed((previous) => {
      const next = new Set(previous)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function revealAll() {
    setRevealed(new Set(keys))
  }

  function hideAll() {
    setRevealed(new Set())
  }

  if (!p1.length && !p2.length) {
    return (
      <div className="border border-rule bg-paper-warm/55 px-4 py-4 text-[13px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
        No trial questions are tagged to this chapter yet.
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/15 pb-3 dark:border-paper/15">
        <div>
          <SectionLabel>Study set</SectionLabel>
          <h2 className="mt-1.5 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
            Questions on this chapter.
          </h2>
        </div>
        <button
          type="button"
          onClick={allRevealed ? hideAll : revealAll}
          className="tap inline-flex min-h-9 items-center border border-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite"
        >
          {allRevealed ? 'Hide all answers' : 'Reveal all answers'}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
        {p1.length > 0 && <span>{questionLabel(p1.length)} in Paper 1</span>}
        {p2.length > 0 && <span>{questionLabel(p2.length)} in Paper 2</span>}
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
              1 mark each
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
              Structured questions
            </span>
          </div>
          <div className="mt-3 space-y-4">
            {p2.map((question) => (
              <ClozeCard
                key={question.n}
                question={question}
                section={question.section}
                revealed={revealed}
                onToggle={toggle}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
