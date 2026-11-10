import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Info, Trophy } from 'lucide-react'
import TrialCover from './trial-cover'
import ClozePart from './cloze-part'
import TrialSummary from './trial-summary'
import FinishDialog from './finish-dialog'
import SectionLabel from '../ui/section-label'
import {
  finishAttempt,
  getPaperRecord,
  partScore,
  resetAttempt,
  saveDraft,
} from '../../lib/trials'

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function questionMax(question) {
  return question.parts.reduce((total, part) => total + part.marks, 0)
}

export default function ClozePaper({ trial, paper, data }) {
  const [initial] = useState(() => getPaperRecord(trial.id, paper.id))
  const draft = initial?.draft || null

  const sectionA = data.sections.find((section) => section.id === 'A')
  const sectionB = data.sections.find((section) => section.id === 'B')
  const choose = sectionB?.choose ?? 0

  const [values, setValues] = useState(() => draft?.values || {})
  const [checked, setChecked] = useState(() => draft?.checked || {})
  const [selected, setSelected] = useState(() => {
    const saved = draft?.selected
    if (Array.isArray(saved) && saved.length === choose) return saved
    return []
  })
  // Hard mode: type the answers instead of picking them from the word bank.
  const [typed, setTyped] = useState(() => Boolean(draft?.typed))
  const [finished, setFinished] = useState(() => Boolean(draft?.finished))
  const [best, setBest] = useState(() => initial?.best ?? null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (finished) return
    saveDraft(trial.id, paper.id, { values, checked, selected, typed, finished: false })
  }, [values, checked, selected, typed, finished, trial.id, paper.id])

  const selectedSet = useMemo(() => new Set(selected), [selected])

  function marksFor(question) {
    return question.parts.reduce((total, part) => {
      return total + (checked[part.id] ? partScore(part, values[part.id]) : 0)
    }, 0)
  }

  const aMarks = sectionA ? sectionA.questions.reduce((total, q) => total + marksFor(q), 0) : 0
  const bQuestions = sectionB ? sectionB.questions.filter((q) => selectedSet.has(q.n)) : []
  const bMarks = bQuestions.reduce((total, q) => total + marksFor(q), 0)
  const totalScore = aMarks + bMarks
  const maxA = sectionA?.marks ?? 0
  const maxB = sectionB?.marks ?? 0
  const totalMax = maxA + maxB

  const countedParts = [
    ...(sectionA?.questions.flatMap((q) => q.parts) || []),
    ...bQuestions.flatMap((q) => q.parts),
  ]
  const openParts = countedParts.filter((part) => !checked[part.id]).length
  const finishedSelected = selectedSet.size === choose

  const breakdown = [
    ...(sectionA?.questions.map((q) => ({
      key: `a-${q.n}`,
      label: `Q${q.n}`,
      marks: marksFor(q),
      max: questionMax(q),
      selected: true,
    })) || []),
    ...(sectionB?.questions.map((q) => ({
      key: `b-${q.n}`,
      label: `Q${q.n}`,
      marks: selectedSet.has(q.n) ? marksFor(q) : 0,
      max: questionMax(q),
      selected: selectedSet.has(q.n),
    })) || []),
  ]

  const sections = [
    { id: 'A', label: 'Bahagian A', marks: aMarks, max: maxA },
    { id: 'B', label: 'Bahagian B', marks: bMarks, max: maxB },
  ]

  function changePart(partId, next) {
    setValues((prev) => ({ ...prev, [partId]: next }))
  }

  function checkPart(partId) {
    setChecked((prev) => ({ ...prev, [partId]: true }))
  }

  function resetPart(partId) {
    setChecked((prev) => ({ ...prev, [partId]: false }))
  }

  function toggleQuestion(n) {
    if (finished) return
    const isSelected = selectedSet.has(n)
    const next = isSelected
      ? selected.filter((item) => item !== n)
      : selected.length >= choose
        ? selected
        : [...selected, n]
    setSelected(next)

    if (!isSelected) {
      requestAnimationFrame(() => {
        document.getElementById(`question-${n}`)?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    }
  }

  function finishNow() {
    const percentage = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0
    const nextBest = finishAttempt(trial.id, paper.id, percentage, {
      values,
      checked,
      selected,
      typed,
      finished: true,
    })
    setBest(nextBest)
    setFinished(true)
    setConfirmOpen(false)
    requestAnimationFrame(() => {
      const summary = document.getElementById('trial-summary')
      summary?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
      summary?.focus({ preventScroll: true })
    })
  }

  function requestFinish() {
    if (finished || !finishedSelected) return
    if (openParts > 0) {
      setConfirmOpen(true)
      return
    }
    finishNow()
  }

  function restart() {
    resetAttempt(trial.id, paper.id)
    setValues({})
    setChecked({})
    setSelected([])
    setFinished(false)
    setConfirmOpen(false)
    const record = getPaperRecord(trial.id, paper.id)
    setBest(record?.best ?? null)
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const finishHint = !finishedSelected
    ? `Choose ${choose - selected.length} more question${choose - selected.length === 1 ? '' : 's'} for Bahagian B`
    : openParts > 0
      ? `${openParts} part${openParts === 1 ? '' : 's'} still unchecked`
      : 'Ready to score'

  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <TrialCover
        trial={trial}
        paper={paper}
        backTo={`/trials/${trial.id}`}
        backLabel="Trial overview"
        eyebrow={`${trial.state} · ${trial.district} · ${trial.year}`}
        title={
          <>
            {trial.subject}{' '}
            <span className="text-graphite-muted dark:text-white/40">{paper.name}</span>
          </>
        }
        lead={paper.note}
        meta={[
          { label: 'Marks', value: String(totalMax) },
          { label: 'Time', value: paper.duration },
          { label: 'Format', value: 'A · all · B · 3 of 5' },
          { label: 'Best', value: best != null ? `${best}%` : 'Not set' },
        ]}
      />

      <div
        aria-label="Paper progress"
        className="sticky top-16 z-30 border-b border-rule bg-paper/95 backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95"
      >
        <div className="page-container-trial flex h-14 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35 sm:inline">
              {paper.name}
            </span>
            <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.08em] text-graphite-muted dark:text-paper/40">
              A <b className="ml-0.5 text-[12px] tabular-nums text-graphite dark:text-paper/80">{aMarks}</b>/{maxA}
            </span>
            <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.08em] text-graphite-muted dark:text-paper/40">
              B <b className="ml-0.5 text-[12px] tabular-nums text-graphite dark:text-paper/80">{bMarks}</b>/{maxB}
            </span>
            <span className="hidden items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/30 lg:inline-flex">
              <span
                className={`h-1.5 w-1.5 ${
                  finished ? 'bg-emerald-500' : 'bg-school dark:bg-school-light'
                }`}
                aria-hidden="true"
              />
              {finished ? 'Finished' : finishHint}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="font-serif text-lg leading-none tabular-nums text-graphite dark:text-paper">
              {totalScore}
              <span className="ml-0.5 text-[11px] font-sans font-semibold text-graphite-muted dark:text-paper/35">
                /{totalMax}
              </span>
            </span>
            <button
              type="button"
              onClick={requestFinish}
              disabled={finished || !finishedSelected}
              title={finishHint}
              className="tap inline-flex h-8 items-center border border-graphite bg-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:border-school hover:bg-school disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-50 dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light dark:disabled:border-rule-dark dark:disabled:bg-transparent dark:disabled:text-paper/30"
            >
              {finished ? 'Finished' : 'Finish paper'}
            </button>
          </div>
        </div>
        <div className="h-px w-full bg-rule/60 dark:bg-rule-dark/60" aria-hidden="true">
          <div
            className="h-full bg-school transition-[width] duration-500 motion-reduce:transition-none dark:bg-school-light"
            style={{ width: `${totalMax ? Math.min(100, (totalScore / totalMax) * 100) : 0}%` }}
          />
        </div>
      </div>

      <main id="paper-start" className="page-container-trial page-pad-compact">
        {finished && (
          <div className="mb-7">
            <TrialSummary
              trial={trial}
              paper={paper}
              score={totalScore}
              total={totalMax}
              sections={sections}
              breakdown={breakdown}
              best={best}
              onRestart={restart}
            />
          </div>
        )}

        <div className="flex items-start gap-3 border border-rule bg-paper-warm/55 px-4 py-3 dark:border-rule-dark dark:bg-white/[0.025]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
          <div className="min-w-0">
            <p className="border-l-2 border-amber-500 pl-2.5 text-[12.5px] leading-6 text-graphite dark:text-paper/75">
              <strong className="font-semibold">Answer from the sentence, not the word bank.</strong>{' '}
              Each blank is marked on the exact word the sentence needs, so a word that looks
              plausible but does not fit the sentence is wrong.
            </p>
            <p className="mt-2 text-[12.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {data.intro} Bahagian A is compulsory; in Bahagian B, choose any three questions. Only
              the three you include are scored.
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/35">
              Drafts and best scores are saved on this device.
            </p>
            <button
              type="button"
              role="switch"
              aria-checked={typed}
              onClick={() => setTyped((value) => !value)}
              disabled={finished}
              className={`tap mt-3 inline-flex h-8 items-center gap-2 border px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:cursor-default disabled:opacity-40 ${
                typed
                  ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                  : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid h-3.5 w-3.5 place-items-center border ${
                  typed
                    ? 'border-white/70 dark:border-graphite/60'
                    : 'border-graphite/30 dark:border-paper/25'
                }`}
              >
                {typed && <Check className="h-2.5 w-2.5" />}
              </span>
              Hard mode: type the answers
            </button>
          </div>
        </div>

        <section aria-labelledby="section-a-title" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/20 pb-3 dark:border-paper/15">
            <div>
              <SectionLabel>Section A</SectionLabel>
              <h2
                id="section-a-title"
                className="mt-1.5 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl"
              >
                Bahagian A
              </h2>
            </div>
            <div className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40">
              {maxA} marks · answer all
            </div>
          </div>

          <div className="mt-4 space-y-5">
            {sectionA?.questions.map((question) => (
              <article
                key={question.n}
                id={`question-${question.n}`}
                className="scroll-mt-36 border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule card-region py-4 dark:border-rule-dark">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-[-0.15rem] font-serif text-[2rem] leading-none tabular-nums text-graphite-muted/30 dark:text-paper/20">
                      {String(question.n).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
                        Question {question.n}
                      </div>
                      {question.stimulus && (
                        <p className="mt-1 max-w-2xl text-[12.5px] leading-6 text-graphite-soft dark:text-paper/60">
                          {question.stimulus}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 border border-rule px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:border-rule-dark dark:text-paper/40">
                    {questionMax(question)} marks
                  </span>
                </div>

                <div className="card-region divide-y divide-rule/70 dark:divide-rule-dark/70">
                  {question.parts.map((part) => (
                    <ClozePart
                      key={part.id}
                      part={part}
                      values={values[part.id]}
                      checked={Boolean(checked[part.id])}
                      locked={finished}
                      typed={typed}
                      onChange={(next) => changePart(part.id, next)}
                      onCheck={() => checkPart(part.id)}
                      onReset={() => resetPart(part.id)}
                    />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="section-b-title" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/20 pb-3 dark:border-paper/15">
            <div>
              <SectionLabel>Section B</SectionLabel>
              <h2
                id="section-b-title"
                className="mt-1.5 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl"
              >
                Bahagian B
              </h2>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40">
                {selected.length} of {choose} chosen
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/30">
                {bMarks} / {maxB} marks
              </div>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-6 text-graphite-soft dark:text-paper/55">
            Answer any three questions. Choose them below; only your three are scored. Each
            question is worth 20 marks.
          </p>

          <div className="mt-4 space-y-5">
            {sectionB?.questions.map((question) => {
              const included = selectedSet.has(question.n)
              const atLimit = !included && selected.length >= choose

              return (
                <article
                  key={question.n}
                  id={`question-${question.n}`}
                  className={`scroll-mt-36 border bg-surface-light shadow-soft transition-colors dark:bg-surface-dark ${
                    included
                      ? 'border-rule dark:border-rule-dark'
                      : 'border-dashed border-rule/80 bg-transparent shadow-none dark:border-rule-dark/80'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule card-region py-4 dark:border-rule-dark">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-[-0.15rem] font-serif text-[2rem] leading-none tabular-nums text-graphite-muted/30 dark:text-paper/20">
                        {String(question.n).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/35">
                          Question {question.n} · {questionMax(question)} marks
                        </div>
                        {question.stimulus && (
                          <p className="mt-1 max-w-2xl text-[12.5px] leading-6 text-graphite-soft dark:text-paper/60">
                            {question.stimulus}
                          </p>
                        )}
                      </div>
                    </div>

                    {!finished && (
                      <button
                        type="button"
                        onClick={() => toggleQuestion(question.n)}
                        disabled={atLimit}
                        aria-pressed={included}
                        title={
                          atLimit
                            ? 'You have already chosen three questions'
                            : included
                              ? 'Remove this question from your three'
                              : 'Include this question'
                        }
                        className={`tap inline-flex h-8 shrink-0 items-center gap-1.5 border px-2.5 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                          included
                            ? 'border-school/40 bg-school-50 text-school dark:border-school-light/35 dark:bg-school-light/10 dark:text-school-light'
                            : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/45 dark:hover:border-paper/30 dark:hover:text-paper'
                        } disabled:cursor-not-allowed disabled:opacity-35`}
                      >
                        <span
                          aria-hidden="true"
                          className={`grid h-3.5 w-3.5 place-items-center border ${
                            included
                              ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                              : 'border-graphite/30 dark:border-paper/25'
                          }`}
                        >
                          {included && <Check className="h-2.5 w-2.5" />}
                        </span>
                        {included ? 'Included' : 'Choose'}
                      </button>
                    )}
                  </div>

                  {included ? (
                    <div className="card-region divide-y divide-rule/70 dark:divide-rule-dark/70">
                      {question.parts.map((part) => (
                        <ClozePart
                          key={part.id}
                          part={part}
                          values={values[part.id]}
                          checked={Boolean(checked[part.id])}
                          locked={finished}
                          typed={typed}
                          onChange={(next) => changePart(part.id, next)}
                          onCheck={() => checkPart(part.id)}
                          onReset={() => resetPart(part.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="card-region py-4">
                      <ul className="space-y-2">
                        {question.parts.map((part) => (
                          <li
                            key={part.id}
                            className="flex items-baseline justify-between gap-4 border-b border-rule/60 pb-2 text-[12px] leading-5 text-graphite-soft last:border-0 last:pb-0 dark:border-rule-dark/60 dark:text-paper/55"
                          >
                            <span className="min-w-0">
                              <b className="mr-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-school dark:text-school-light">
                                {part.label}
                              </b>
                              {part.prompt}
                            </span>
                            <span className="shrink-0 text-[10px] font-semibold tabular-nums text-graphite-muted dark:text-paper/35">
                              {part.marks}m
                            </span>
                          </li>
                        ))}
                      </ul>

                      {!finished && (
                        <button
                          type="button"
                          onClick={() => toggleQuestion(question.n)}
                          disabled={atLimit}
                          className="tap mt-4 inline-flex h-8 items-center gap-1.5 border border-graphite px-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:text-graphite-muted disabled:opacity-50 dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite dark:disabled:border-rule-dark dark:disabled:text-paper/30"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Choose question {question.n}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5 dark:border-rule-dark">
          <Link
            to={`/trials/${trial.id}`}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-graphite-muted transition-colors hover:text-graphite dark:text-paper/45 dark:hover:text-paper"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            Trial overview
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/30">
            <Trophy className="h-3 w-3" aria-hidden="true" />
            {best != null ? `Best ${best}%` : 'No best score yet'}
          </span>
        </div>
      </main>

      <FinishDialog
        open={confirmOpen && !finished}
        title={`${openParts} ${openParts === 1 ? 'part is' : 'parts are'} still unchecked.`}
        body="Unchecked parts score zero. You can keep going and check them, or finish now and review the marking scheme after."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={finishNow}
      />
    </div>
  )
}
