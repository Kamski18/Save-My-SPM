import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock3, Keyboard } from 'lucide-react'
import PaperHeader, { trialsPath } from './paper-header'
import ClozePart from './cloze-part'
import TrialSummary from './trial-summary'
import FinishDialog from './finish-dialog'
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
  const [confirmOpen, setConfirmOpen] = useState(false)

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
  // Progress is counted in marks, because section B is a choice of questions.
  const checkedMarks = countedParts
    .filter((part) => hasWordBank(part) && checked[part.id])
    .reduce((total, part) => total + part.marks, 0)

  useEffect(() => {
    if (finished) return
    saveDraft(
      trial.id,
      paper.id,
      { values, checked, selected, typed, finished: false },
      { done: checkedMarks, total: totalMax },
    )
  }, [values, checked, selected, typed, finished, trial.id, paper.id, checkedMarks, totalMax])

  const finishedSelected = scored ? selectedSet.size === choose : true

  const breakdown = [
    ...(sectionA?.questions.map((q) => ({
      key: `a-${q.n}`,
      label: q.n,
      marks: marksFor(q),
      max: questionMax(q),
      selected: true,
    })) || []),
    ...(sectionB?.questions.map((q) => ({
      key: `b-${q.n}`,
      label: q.n,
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
    ? t(choose - selected.length === 1 ? 'cloze_chooseMoreOne' : 'cloze_chooseMore', { n: choose - selected.length })
    : openParts > 0
      ? t(openParts === 1 ? 'cloze_uncheckedOne' : 'cloze_unchecked', { n: openParts })
      : t('mcq_ready')

  return (
    <div className="page-in">
      <PaperHeader trial={trial} paper={paper} best={best} />

      {scored && (
      <div role="region" aria-label={t('mcq_paperProgress')} className="paper-bar">
        <div className="page-container flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-print text-[18px] tabular-nums text-graphite dark:text-paper"
              aria-label={t('mcq_elapsed', { time: formatElapsed(seconds) })}
            >
              <Clock3 className={`h-4 w-4 ${timeUp && !finished ? 'bad' : 'opacity-60'}`} aria-hidden="true" />
              {formatElapsed(seconds)}
            </span>
            {timeUp && !finished && <span className="bad whitespace-nowrap font-print text-[16px]">{t('mcq_timeUp')}</span>}
            <span className="truncate small-print max-sm:hidden">{finished ? t('cloze_finished') : finishHint}</span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="title-card tabular-nums">
              {totalScore}/{totalMax}
            </span>
            {!finished && (
              <button
                type="button"
                onClick={requestFinish}
                disabled={!finishedSelected}
                title={finishHint}
                className="tap btn btn-primary"
              >
                {t('mcq_finish')}
              </button>
            )}
          </div>
        </div>
        <div className="h-1.5 w-full bg-graphite/10 dark:bg-paper/10" aria-hidden="true">
          <div
            className="h-full bg-doodle-blue transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${totalMax ? Math.min(100, (totalScore / totalMax) * 100) : 0}%` }}
          />
        </div>
      </div>
      )}

      <main id="paper-start" className="page-container page-pad-compact">
        {scored && finished && (
          <div className="mb-7">
            <TrialSummary
              score={totalScore}
              total={totalMax}
              sections={sections}
              breakdown={breakdown}
              best={best}
              next={next}
              onRestart={restart}
            />
          </div>
        )}

        {!scored && <p className="mb-6 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{t('cloze_writtenLead1')}</p>}

        <section aria-labelledby="section-a-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="section-a-title" className="title-section">
              {sectionA?.title || 'Bahagian A'}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <span className="small-print">
                {scored ? t('cloze_sectionA', { n: maxA }) : t('marksCount', { n: sectionA?.marks ?? 0 })}
              </span>
              {scored && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={typed}
                  onClick={() => setTyped((value) => !value)}
                  disabled={finished}
                  className={`tap btn btn-sm btn-quiet ${typed ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
                >
                  <Keyboard className="h-4 w-4" aria-hidden="true" />
                  {t('cloze_hardMode')}
                </button>
              )}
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
                className="sheet scroll-mt-36"
              >
                <div className="flex items-start justify-between gap-3 card-region pt-5">
                  <h3 className="flex min-w-0 items-start gap-3">
                    <span className="sr-only">{t('questionWord')} </span>
                    <span className="num num-lg">{question.n}</span>
                    {question.stimulus && (
                      <span className="min-w-0 max-w-2xl pt-2 font-sans text-[16px] font-normal leading-6 text-graphite-soft dark:text-paper/65">
                        {question.stimulus}
                      </span>
                    )}
                  </h3>
                  <span className="tag">{t('marksCount', { n: questionMax(question) })}</span>
                </div>

                <div className="card-region divide-y-2 divide-graphite/10 pb-6 pt-5 dark:divide-paper/10">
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="section-b-title" className="title-section">
              {sectionB?.title || 'Bahagian B'}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <span className="small-print">
                {scored
                  ? t('cloze_chosen', { done: selected.length, n: choose, marks: bMarks, max: maxB })
                  : t('marksCount', { n: sectionB?.marks ?? 0 })}
              </span>
            </div>
          </div>
          {!scored && sectionB?.instruction && (
            <p className="mt-2 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{sectionB.instruction}</p>
          )}

          <div className="mt-4 space-y-5">
            {sectionB?.questions.map((question) => {
              const included = !scored || choose === 0 || selectedSet.has(question.n)
              const atLimit = scored && choose > 0 && !included && selected.length >= choose

              return (
                <article
                  key={question.n}
                  id={`question-${question.n}`}
                  className={`scroll-mt-36 ${included ? 'sheet' : 'sheet-quiet border-dashed'}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 card-region pt-5">
                    <h3 className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="sr-only">{t('questionWord')} </span>
                      <span className="num num-lg">{question.n}</span>
                      {question.stimulus && (
                        <span className="min-w-0 max-w-2xl pt-2 font-sans text-[16px] font-normal leading-6 text-graphite-soft dark:text-paper/65">
                          {question.stimulus}
                        </span>
                      )}
                    </h3>
                    {scored && choose > 0 && !finished ? (
                      <button
                        type="button"
                        onClick={() => toggleQuestion(question.n)}
                        disabled={atLimit}
                        aria-pressed={included}
                        aria-label={`${t('cloze_chooseQuestion', { n: question.n })}`}
                        title={atLimit ? t('cloze_atLimit') : included ? t('cloze_removeFromThree') : undefined}
                        className={`tap btn btn-sm btn-quiet ${included ? '!border-graphite !bg-highlight-green !text-graphite' : ''}`}
                      >
                        {included && <Check className="h-4 w-4" aria-hidden="true" />}
                        {included ? t('trial_included') : t('cloze_choose')}
                      </button>
                    ) : (
                      <span className="tag">{t('marksCount', { n: questionMax(question) })}</span>
                    )}
                  </div>

                  {included ? (
                    <div className="card-region divide-y-2 divide-graphite/10 pb-6 pt-5 dark:divide-paper/10">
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
                            className="flex items-baseline justify-between gap-4 text-[16px] leading-6 text-graphite-soft dark:text-paper/65"
                          >
                            <span className="min-w-0">
                              <b className="mr-1.5 font-print font-normal text-graphite dark:text-paper">
                                {part.label}
                              </b>
                              {part.prompt}
                            </span>
                            <span className="shrink-0 small-print">
                              {part.marks}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        {extraSections.map((section) => (
          <section key={section.id} aria-labelledby={`section-${section.id}-title`} className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`section-${section.id}-title`} className="title-section">
                {section.title || `Bahagian ${section.id}`}
              </h2>
              {section.marks != null && <span className="small-print">{t('marksCount', { n: section.marks })}</span>}
            </div>
            {section.instruction && (
              <p className="mt-2 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{section.instruction}</p>
            )}
            <div className="mt-4 space-y-5">
              {section.questions.map((question) => (
                <article key={question.n} id={`question-${question.n}`} className="sheet scroll-mt-36">
                  <div className="flex flex-wrap items-start justify-between gap-3 card-region pt-5">
                    <h3 className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="sr-only">{t('questionWord')} </span>
                      <span className="num num-lg">{question.n}</span>
                      {question.stimulus && (
                        <span className="min-w-0 max-w-2xl pt-2 font-sans text-[16px] font-normal leading-6 text-graphite-soft dark:text-paper/65">
                          {question.stimulus}
                        </span>
                      )}
                    </h3>
                    <span className="tag">{t('marksCount', { n: questionMax(question) })}</span>
                  </div>
                  <div className="card-region divide-y-2 divide-graphite/10 pb-6 pt-5 dark:divide-paper/10">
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

        <div className="mt-8">
          <Link to={trialsPath(trial)} className="tap btn btn-quiet">
            {t('navPastPapers')}
          </Link>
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
