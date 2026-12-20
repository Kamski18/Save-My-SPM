import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Info, Trophy } from 'lucide-react'
import TrialCover from './trial-cover'
import ClozePart from './cloze-part'
import TrialSummary from './trial-summary'
import FinishDialog from './finish-dialog'
import { trialEyebrow, trialSubjectName } from '../../content/trials'
import { useStopwatch } from '../../lib/hooks'
import {
  finishAttempt,
  formatElapsed,
  getPaperRecord,
  hasWordBank,
  parseDuration,
  partScore,
  resetAttempt,
  saveDraft,
} from '../../lib/trials'
import { useT } from '../../lib/i18n'

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function questionMax(question) {
  return question.parts.reduce((total, part) => total + part.marks, 0)
}

// Only parts with a word bank are scored. A written part keeps its marks in
// the question header but adds nothing to the score.
function scoredMax(question) {
  return question.parts
    .filter(hasWordBank)
    .reduce((total, part) => total + part.marks, 0)
}

export default function ClozePaper({ trial, paper, data, next = null }) {
  const { t } = useT()
  const [initial] = useState(() => getPaperRecord(trial.id, paper.id))
  const draft = initial?.draft || null

  const sectionA = data.sections.find((section) => section.id === 'A')
  const sectionB = data.sections.find((section) => section.id === 'B')
  const extraSections = data.sections.filter((section) => section.id !== 'A' && section.id !== 'B')
  const hasCloze = data.sections.some((section) =>
    section.questions.some((question) => question.parts.some(hasWordBank)),
  )
  const choose = hasCloze ? (sectionB?.choose ?? 0) : 0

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
  const seconds = useStopwatch(!finished)
  const durationSeconds = parseDuration(paper.duration)
  const timeUp = durationSeconds > 0 && seconds >= durationSeconds
  const [best, setBest] = useState(() => initial?.best ?? null)
  const [last, setLast] = useState(() => initial?.last ?? null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (finished) return
    saveDraft(trial.id, paper.id, { values, checked, selected, typed, finished: false })
  }, [values, checked, selected, typed, finished, trial.id, paper.id])

  const selectedSet = useMemo(() => new Set(selected), [selected])

  function marksFor(question) {
    return question.parts.reduce((total, part) => {
      if (!hasWordBank(part)) return total
      return total + (checked[part.id] ? partScore(part, values[part.id]) : 0)
    }, 0)
  }

  const aMarks = sectionA ? sectionA.questions.reduce((total, q) => total + marksFor(q), 0) : 0
  const bQuestions = sectionB
    ? choose > 0
      ? sectionB.questions.filter((q) => selectedSet.has(q.n))
      : sectionB.questions
    : []
  const bMarks = bQuestions.reduce((total, q) => total + marksFor(q), 0)
  const extraMarks = extraSections.reduce(
    (total, section) => total + section.questions.reduce((sum, q) => sum + marksFor(q), 0),
    0,
  )
  const extraMax = extraSections.reduce((total, section) => {
    const hasScored = section.questions.some((q) => scoredMax(q) > 0)
    const max = hasScored
      ? section.marks ?? section.questions.reduce((sum, q) => sum + questionMax(q), 0)
      : 0
    return total + max
  }, 0)
  const totalScore = aMarks + bMarks + extraMarks
  const maxA = sectionA ? sectionA.questions.reduce((total, q) => total + scoredMax(q), 0) : 0
  const maxB = sectionB && sectionB.questions.some((q) => scoredMax(q) > 0) ? sectionB.marks : 0
  const totalMax = maxA + maxB + extraMax
  const scored = totalMax > 0

  const countedParts = [
    ...(sectionA?.questions.flatMap((q) => q.parts) || []),
    ...bQuestions.flatMap((q) => q.parts),
    ...extraSections.flatMap((section) => section.questions.flatMap((q) => q.parts)),
  ]
  const openParts = countedParts.filter((part) => hasWordBank(part) && !checked[part.id]).length
  const finishedSelected = scored ? selectedSet.size === choose : true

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
    ...extraSections.flatMap((section) =>
      section.questions.map((q) => ({
        key: `${section.id.toLowerCase()}-${q.n}`,
        label: `Q${q.n}`,
        marks: marksFor(q),
        max: questionMax(q),
        selected: true,
      })),
    ),
  ]

  const sections = [
    { id: 'A', label: 'Bahagian A', marks: aMarks, max: maxA },
    { id: 'B', label: 'Bahagian B', marks: bMarks, max: maxB },
    ...extraSections.map((section) => ({
      id: section.id,
      label: section.title || `Bahagian ${section.id}`,
      marks: section.questions.reduce((total, q) => total + marksFor(q), 0),
      max: section.questions.some((q) => scoredMax(q) > 0)
        ? section.marks ?? section.questions.reduce((total, q) => total + questionMax(q), 0)
        : 0,
    })),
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
    setLast(getPaperRecord(trial.id, paper.id)?.last ?? percentage)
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
    setLast(record?.last ?? null)
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const finishHint = !finishedSelected
    ? t(choose - selected.length === 1 ? 'cloze_chooseMoreOne' : 'cloze_chooseMore', { n: choose - selected.length })
    : openParts > 0
      ? t(openParts === 1 ? 'cloze_uncheckedOne' : 'cloze_unchecked', { n: openParts })
      : t('mcq_ready')

  return (
    <div className="page-in">
      <TrialCover
        trial={trial}
        paper={paper}
        backTo={`/trials/${trial.id}`}
        backLabel={t('trialOverview')}
        eyebrow={trialEyebrow(trial)}
        title={
          <>
            {trialSubjectName(trial.subject)}{' '}
            <span className="text-paper/45">{paper.name}</span>
          </>
        }
        lead={paper.note}
        meta={[
          { label: t('community_marks'), value: String(paper.marks ?? totalMax) },
          { label: t('trial_time'), value: paper.duration },
          { label: t('trial_format'), value: paper.format || t('trial_formatCloze') },
          ...(scored ? [{ label: t('summary_best'), value: best != null ? `${best}%` : t('mcq_notSet') }] : []),
        ]}
      />

      {scored && (
      <div
        aria-label={t('mcq_paperProgress')}
        className="sticky top-16 z-30 border-b border-rule bg-paper/95 backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95"
      >
        <div className="page-container-trial flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span className="hidden text-[15px] font-print text-graphite-muted dark:text-paper/40 sm:inline">
              {paper.name}
            </span>
            <span className="whitespace-nowrap text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
              A <b className="ml-0.5 text-[15.5px] tabular-nums text-graphite dark:text-paper/85">{aMarks}</b>/{maxA}
            </span>
            <span className="whitespace-nowrap text-[15.5px] font-print text-graphite-muted dark:text-paper/45">
              B <b className="ml-0.5 text-[15.5px] tabular-nums text-graphite dark:text-paper/85">{bMarks}</b>/{maxB}
            </span>
            {extraSections.map((section) => {
              const marks = section.questions.reduce((total, q) => total + marksFor(q), 0)
              const max = section.questions.some((q) => scoredMax(q) > 0)
                ? section.marks ?? section.questions.reduce((total, q) => total + questionMax(q), 0)
                : 0
              return (
                <span
                  key={section.id}
                  className="whitespace-nowrap text-[15.5px] font-print text-graphite-muted dark:text-paper/45"
                >
                  {section.id}{' '}
                  <b className="ml-0.5 text-[15.5px] tabular-nums text-graphite dark:text-paper/85">{marks}</b>/{max}
                </span>
              )
            })}
            <span
              className="whitespace-nowrap text-[15.5px] font-print tabular-nums text-graphite-muted dark:text-paper/45"
              aria-label={t('mcq_elapsed', { time: formatElapsed(seconds) })}
            >
              {t('trial_time')} {formatElapsed(seconds)}
            </span>
            {timeUp && !finished && (
              <span className="whitespace-nowrap text-[15.5px] font-semibold text-amber-600 dark:text-amber-400">
                {t('mcq_timeUp')}
              </span>
            )}
            <span className="hidden items-center gap-1.5 text-[15px] font-print text-graphite-muted dark:text-paper/40 lg:inline-flex">
              <span
                className={`h-2 w-2 ${
                  finished ? 'bg-emerald-500' : 'bg-school dark:bg-school-light'
                }`}
                aria-hidden="true"
              />
              {finished ? t('cloze_finished') : finishHint}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="font-serif text-2xl leading-none tabular-nums text-graphite dark:text-paper">
              {totalScore}
              <span className="ml-0.5 text-[14.5px] font-sans font-semibold text-graphite-muted dark:text-paper/60">
                /{totalMax}
              </span>
            </span>
            <button
              type="button"
              onClick={requestFinish}
              disabled={finished || !finishedSelected}
              title={finishHint}
              className="tap inline-flex h-10 items-center bg-graphite px-4 text-[15px] font-semibold text-paper transition-colors hover:bg-school disabled:cursor-not-allowed disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-50 dark:bg-paper dark:text-graphite dark:hover:bg-school-light dark:disabled:bg-transparent dark:disabled:text-paper/30"
            >
              {finished ? t('cloze_finished') : t('mcq_finish')}
            </button>
          </div>
        </div>
        <div className="h-1.5 w-full bg-graphite/10 dark:bg-paper/10" aria-hidden="true">
          <div
            className="h-full bg-school transition-[width] duration-500 motion-reduce:transition-none dark:bg-school-light"
            style={{ width: `${totalMax ? Math.min(100, (totalScore / totalMax) * 100) : 0}%` }}
          />
        </div>
      </div>
      )}

      <main id="paper-start" className="page-container-trial page-pad-compact">
        {scored && finished && (
          <div className="mb-7">
            <TrialSummary
              trial={trial}
              paper={paper}
              score={totalScore}
              total={totalMax}
              sections={sections}
              breakdown={breakdown}
              best={best}
              last={last}
              next={next}
              onRestart={restart}
            />
          </div>
        )}

        <div className="flex items-start gap-3 border border-rule bg-paper-warm/70 px-4 py-4 dark:border-rule-dark dark:bg-white/[0.03]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {scored ? (
              <p className="font-serif text-[1.5rem] leading-tight text-graphite dark:text-paper">
                {t('cloze_scoredTitle')}
              </p>
            ) : (
              <p className="font-serif text-[1.5rem] leading-tight text-graphite dark:text-paper">
                {t('cloze_writtenTitle')}
              </p>
            )}
            {scored ? (
              <p className="mt-1.5 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/65">
                {t('cloze_scoredLead1')} {data.intro}{' '}
                {choose > 0 ? t('cloze_scoredLead2') : t('cloze_scoredLeadAll')}
              </p>
            ) : (
              <p className="mt-1.5 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/65">
                {t('cloze_writtenLead1')} {data.intro} {t('cloze_writtenLead2')}
              </p>
            )}
            {scored && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                role="switch"
                aria-checked={typed}
                onClick={() => setTyped((value) => !value)}
                disabled={finished}
                className={`tap inline-flex h-9 items-center gap-2 border px-3 text-[15px] font-print transition-colors disabled:cursor-default disabled:opacity-40 ${
                  typed
                    ? 'border-school bg-school text-white dark:border-school-light dark:bg-school-light dark:text-graphite'
                    : 'border-graphite/25 text-graphite-soft hover:border-graphite/45 hover:text-graphite dark:border-paper/25 dark:text-paper/60 dark:hover:border-paper/40 dark:hover:text-paper'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-4 w-4 place-items-center border ${
                    typed
                      ? 'border-white/70 dark:border-graphite/60'
                      : 'border-graphite/30 dark:border-paper/25'
                  }`}
                >
                  {typed && <Check className="h-3 w-3" />}
                </span>
                {t('cloze_hardMode')}
              </button>
              <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
                {t('cloze_savedNote')}
              </span>
            </div>
            )}
          </div>
        </div>

        <section aria-labelledby="section-a-title" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/20 pb-3 dark:border-paper/15">
            <h2
              id="section-a-title"
              className="font-serif text-[2rem] leading-none text-graphite dark:text-paper sm:text-[2.2rem]"
            >
              {sectionA?.title || 'Bahagian A'}
            </h2>
            <div className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
              {scored ? t('cloze_sectionA', { n: maxA }) : t('marksCount', { n: sectionA?.marks ?? 0 })}
            </div>
          </div>
          {!scored && sectionA?.instruction && (
            <p className="mt-2 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {sectionA.instruction}
            </p>
          )}

          <div className="mt-4 space-y-5">
            {sectionA?.questions.map((question) => (
              <article
                key={question.n}
                id={`question-${question.n}`}
                className="scroll-mt-36 border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule bg-paper-warm/45 card-region py-3.5 dark:border-rule-dark dark:bg-white/[0.025]">
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="font-serif text-[1.7rem] leading-none tabular-nums text-graphite dark:text-paper">
                      {String(question.n).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                        {t('questionWord')} {question.n}
                      </div>
                      {question.stimulus && (
                        <p className="mt-1 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
                          {question.stimulus}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="mt-0.5 shrink-0 border border-graphite/20 px-2 py-1 text-[14px] font-print text-graphite-muted dark:border-paper/20 dark:text-paper/50">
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
            <h2
              id="section-b-title"
              className="font-serif text-[2rem] leading-none text-graphite dark:text-paper sm:text-[2.2rem]"
            >
              {sectionB?.title || 'Bahagian B'}
            </h2>
            {scored ? (
              <div className="text-right text-[15px] font-print text-graphite-muted dark:text-paper/45">
                {t('cloze_chosen', { done: selected.length, n: choose, marks: bMarks, max: maxB })}
              </div>
            ) : (
              <div className="text-right text-[15px] font-print text-graphite-muted dark:text-paper/45">
                {t('marksCount', { n: sectionB?.marks ?? 0 })}
              </div>
            )}
          </div>
          {scored ? (
            <p className="mt-2 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {t('cloze_anyThreeLead')}
            </p>
          ) : sectionB?.instruction ? (
            <p className="mt-2 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
              {sectionB.instruction}
            </p>
          ) : null}

          <div className="mt-4 space-y-5">
            {sectionB?.questions.map((question) => {
              const included = !scored || choose === 0 || selectedSet.has(question.n)
              const atLimit = scored && choose > 0 && !included && selected.length >= choose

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
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-serif text-[1.7rem] leading-none tabular-nums text-graphite dark:text-paper">
                        {String(question.n).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                          {t('questionWord')} {question.n} · {t('marksCount', { n: questionMax(question) })}
                        </div>
                        {question.stimulus && (
                          <p className="mt-1 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
                            {question.stimulus}
                          </p>
                        )}
                      </div>
                    </div>

                    {scored && choose > 0 && !finished && (
                      <button
                        type="button"
                        onClick={() => toggleQuestion(question.n)}
                        disabled={atLimit}
                        aria-pressed={included}
                        title={
                          atLimit
                            ? t('cloze_atLimit')
                            : included
                              ? t('cloze_removeFromThree')
                              : t('cloze_include')
                        }
                        className={`tap inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-[15px] font-print transition-colors ${
                          included
                            ? 'border-school/40 bg-school-50 text-school dark:border-school-light/35 dark:bg-school-light/10 dark:text-school-light'
                            : 'border-rule text-graphite-muted hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/60 dark:hover:border-paper/30 dark:hover:text-paper'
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
                        {included ? t('trial_included') : t('cloze_choose')}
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
                            className="flex items-baseline justify-between gap-4 border-b border-rule/60 pb-2 text-[15.5px] leading-5 text-graphite-soft last:border-0 last:pb-0 dark:border-rule-dark/60 dark:text-paper/55"
                          >
                            <span className="min-w-0">
                              <b className="mr-1.5 text-[14.5px] font-bold font-print text-school dark:text-school-light">
                                {part.label}
                              </b>
                              {part.prompt}
                            </span>
                            <span className="shrink-0 text-[14.5px] font-semibold tabular-nums text-graphite-muted dark:text-paper/60">
                              {part.marks}m
                            </span>
                          </li>
                        ))}
                      </ul>

                      {scored && !finished && (
                        <button
                          type="button"
                          onClick={() => toggleQuestion(question.n)}
                          disabled={atLimit}
                          className="tap mt-4 inline-flex h-9 items-center gap-1.5 border border-graphite/70 px-3 text-[15px] font-print text-graphite transition-colors hover:border-school hover:bg-school hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:text-graphite-muted disabled:opacity-50 dark:border-paper/25 dark:text-paper/75 dark:hover:border-school-light dark:hover:bg-school-light dark:hover:text-graphite dark:disabled:border-rule-dark dark:disabled:text-paper/30"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {t('cloze_chooseQuestion', { n: question.n })}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        {extraSections.map((section) => (
          <section key={section.id} aria-labelledby={`section-${section.id}-title`} className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite/20 pb-3 dark:border-paper/15">
              <h2
                id={`section-${section.id}-title`}
                className="font-serif text-[2rem] leading-none text-graphite dark:text-paper sm:text-[2.2rem]"
              >
                {section.title || `Bahagian ${section.id}`}
              </h2>
              {section.marks != null && (
                <div className="text-right text-[15px] font-print text-graphite-muted dark:text-paper/45">
                  {t('marksCount', { n: section.marks })}
                </div>
              )}
            </div>
            {section.instruction && (
              <p className="mt-2 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
                {section.instruction}
              </p>
            )}
            <div className="mt-4 space-y-5">
              {section.questions.map((question) => (
                <article
                  key={question.n}
                  id={`question-${question.n}`}
                  className="scroll-mt-36 border border-rule bg-surface-light shadow-soft dark:border-rule-dark dark:bg-surface-dark"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule bg-paper-warm/45 card-region py-3.5 dark:border-rule-dark dark:bg-white/[0.025]">
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-serif text-[1.7rem] leading-none tabular-nums text-graphite dark:text-paper">
                        {String(question.n).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] font-print text-graphite-muted dark:text-paper/45">
                          {t('questionWord')} {question.n} · {t('marksCount', { n: questionMax(question) })}
                        </div>
                        {question.stimulus && (
                          <p className="mt-1 max-w-2xl text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
                            {question.stimulus}
                          </p>
                        )}
                      </div>
                    </div>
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
        ))}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5 dark:border-rule-dark">
          <Link
            to={`/trials/${trial.id}`}
            className="inline-flex items-center gap-1.5 text-[15px] font-print text-graphite-muted transition-colors hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            {t('trialOverview')}
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[15px] font-print text-graphite-muted dark:text-paper/40">
            <Trophy className="h-3 w-3" aria-hidden="true" />
            {best != null
              ? `${t('trials_best', { n: best })}${last != null ? ` · ${t('summary_last', { n: last })}` : ''}`
              : t('cloze_noBest')}
          </span>
        </div>
      </main>

      <FinishDialog
        open={confirmOpen && !finished}
        title={t(openParts === 1 ? 'cloze_confirmTitleOne' : 'cloze_confirmTitle', { n: openParts })}
        body={t('cloze_confirmBody')}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={finishNow}
      />
    </div>
  )
}
