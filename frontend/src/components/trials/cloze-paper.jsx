import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowRight, Check, Keyboard, PencilLine, RotateCcw } from 'lucide-react'
import AskLink from './ask-link'
import ClozePart from './cloze-part'
import FinishDialog from './finish-dialog'
import FlagButton from './flag-button'
import Markdown from '../Markdown'
import { PaperBar, PaperNav } from './paper-bars'
import { useClock } from './paper-clock'
import { KEEP_LINES } from './paper-figure'
import PaperHeader, { trialsPath } from './paper-header'
import { glideTo, goTo, landOn, slideIn } from './paper-motion'
import { MapGrid, MapSheet } from './question-map'
import ScoreCard from './score-card'
import { NextStep, WeakChapters, useNextName } from './weak-chapters'
import { chapterScores, questionInHash, weakChapters } from '../../lib/paper-results'
import { nextNewPaper } from '../../lib/trial-browse'
import {
  blankValues,
  finishAttempt,
  formatElapsed,
  getPaperRecord,
  hasWordBank,
  isPartFilled,
  keepDraft,
  paperPath,
  partScore,
  resetAttempt,
  sameDraft,
  saveDraft,
  useOtherTab,
  useTrialRecords,
} from '../../lib/trials'
import { useT } from '../../lib/i18n'

const questionMax = (question) => question.parts.reduce((total, part) => total + part.marks, 0)

// Only parts with a word bank are scored. A written part keeps its marks in
// the question header but adds nothing to the score.
const scoredMax = (question) => question.parts.filter(hasWordBank).reduce((total, part) => total + part.marks, 0)

// Section titles in the data can carry their name: "Bahagian A: Sistem Bahasa".
const sectionTitle = (section) => section.title || `Bahagian ${section.id}`

function QuestionCard({ question, included = true, action, flag, footer, children }) {
  const { t } = useT()
  return (
    <article
      id={`q${question.n}`}
      data-question={question.n}
      className={`scroll-mt-20 ${included ? 'sheet' : 'sheet-quiet border-dashed'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 card-region pt-5">
        <h3 className="flex items-center gap-3">
          <span className="sr-only">{t('questionWord')} </span>
          <span className="num num-lg">{question.n}</span>
          <span className="small-print">{t('marksCount', { n: questionMax(question) })}</span>
        </h3>
        <span className="flex items-center gap-2.5">
          {action}
          {flag}
        </span>
      </div>
      {question.stimulus && (
        <div className={`max-w-2xl card-region pt-3 text-[16.5px] leading-7 text-graphite-soft dark:text-paper/70 ${KEEP_LINES}`}>
          <Markdown>{question.stimulus}</Markdown>
        </div>
      )}
      {children}
      {footer && <div className="border-t-2 border-graphite/10 card-region py-1.5 dark:border-paper/10">{footer}</div>}
    </article>
  )
}

// The question nearest the top of the screen, for the map and the arrows.
function useQuestionInView(numbers) {
  const [current, setCurrent] = useState(numbers[0])
  useEffect(() => {
    const seen = new Set()
    // At the very end the last question is as high as it can go, which on a tall
    // screen is still below the one before it.
    const atEnd = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    const update = () => {
      const first = atEnd() ? numbers.at(-1) : numbers.find((n) => seen.has(n))
      if (first != null) setCurrent(first)
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const n = Number(entry.target.dataset.question)
          if (entry.isIntersecting) seen.add(n)
          else seen.delete(n)
        }
        update()
      },
      { rootMargin: '-160px 0px -55% 0px' },
    )
    for (const n of numbers) {
      const card = document.getElementById(`q${n}`)
      if (card) watcher.observe(card)
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      watcher.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [numbers])
  return current
}

export default function ClozePaper({ trial, paper, data, topics = [], pace }) {
  const { t } = useT()
  const { hash, key } = useLocation()
  // One arrival at this page. A changed hash can keep the key it had.
  const visit = key + hash
  const records = useTrialRecords()
  const [initial] = useState(() => getPaperRecord(trial.id, paper.id))
  const draft = initial?.draft || null

  const allQuestions = useMemo(() => data.sections.flatMap((section) => section.questions), [data])
  const numbers = useMemo(() => allQuestions.map((question) => question.n), [allQuestions])
  const scored = allQuestions.some((question) => question.parts.some(hasWordBank))
  const sectionB = data.sections.find((section) => section.id === 'B')
  const choose = scored ? (sectionB?.choose ?? 0) : 0

  const [values, setValues] = useState(() => draft?.values || {})
  const [checked, setChecked] = useState(() => draft?.checked || {})
  const [selected, setSelected] = useState(() => (Array.isArray(draft?.selected) ? draft.selected.slice(0, choose) : []))
  const [flags, setFlags] = useState(() => draft?.flags || {})
  // Hard mode: type the answers instead of picking them from the word bank.
  const [typed, setTyped] = useState(() => Boolean(draft?.typed))
  const [finished, setFinished] = useState(() => Boolean(draft?.finished))
  const [best, setBest] = useState(() => initial?.best ?? null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)

  // In a section with a choice only the chosen questions count.
  const isIncluded = (section, question) => section !== sectionB || choose === 0 || selected.includes(question.n)
  const counted = data.sections.flatMap((section) => section.questions.filter((question) => isIncluded(section, question)))
  const isPartDone = (part) =>
    hasWordBank(part)
      ? Boolean(checked[part.id]) || isPartFilled(part, values[part.id])
      : typeof values[part.id] === 'string' && values[part.id].trim() !== ''
  const marksFor = (question) =>
    question.parts.reduce(
      (total, part) => total + (hasWordBank(part) && checked[part.id] ? partScore(part, values[part.id]) : 0),
      0,
    )

  const sections = data.sections.map((section) => {
    const isScored = section.questions.some((question) => scoredMax(question) > 0)
    return {
      id: section.id,
      marks: section.questions.filter((question) => isIncluded(section, question)).reduce((total, question) => total + marksFor(question), 0),
      // Section A is worth its scored parts; the others are worth what they say.
      max: !isScored
        ? 0
        : section.id === 'A'
          ? section.questions.reduce((total, question) => total + scoredMax(question), 0)
          : (section.marks ?? section.questions.reduce((total, question) => total + questionMax(question), 0)),
    }
  })
  const totalScore = sections.reduce((total, section) => total + section.marks, 0)
  const totalMax = sections.reduce((total, section) => total + section.max, 0)
  const percentage = totalMax ? Math.round((totalScore / totalMax) * 100) : 0

  // A paper in writing is followed by parts, a marked one by marks, because its
  // section B is a choice of questions.
  const countedParts = counted.flatMap((question) => question.parts)
  const mustDo = scored ? countedParts.filter(hasWordBank) : countedParts
  const doneParts = mustDo.filter(isPartDone)
  const progress = scored
    ? { done: doneParts.reduce((total, part) => total + part.marks, 0), total: totalMax }
    : { done: doneParts.length, total: mustDo.length }
  const openParts = mustDo.length - doneParts.length
  const toChoose = choose - selected.length

  const clock = useClock(draft?.seconds, !finished && Object.keys(values).length > 0)
  const touched = useRef(Boolean(draft))
  if (Object.keys(values).length > 0 || selected.length > 0 || Object.keys(flags).length > 0) touched.current = true
  const noteSave = useOtherTab(trial.id, paper.id, (record) => {
    const next = record?.draft
    setBest(record?.best ?? null)
    // Marks stay on screen while the paper is done again in another tab.
    if (scored && finished && !next?.finished) return
    const theirs = [next?.values || {}, next?.checked || {}, next?.selected || [], next?.flags || {}, Boolean(next?.finished)]
    if (sameDraft([values, checked, selected, flags, finished], theirs)) return
    touched.current = Boolean(next)
    if (next?.finished) {
      clock.current = Number(next.seconds) || 0
      setConfirmOpen(false)
      setMapOpen(false)
    }
    setValues(theirs[0])
    setChecked(theirs[1])
    setSelected(theirs[2])
    setFlags(theirs[3])
    setFinished(theirs[4])
  })
  const save = useRef(null)
  save.current = () => {
    if (finished || !touched.current) return
    saveDraft(trial.id, paper.id, { values, checked, selected, flags, typed, seconds: clock.current, finished: false }, progress)
    noteSave()
  }
  useEffect(() => save.current(), [values, checked, selected, flags, typed, finished])

  // The clock is saved on the way out: a closed tab, a locked phone, another page.
  useEffect(() => {
    const leave = () => document.visibilityState === 'hidden' && save.current()
    document.addEventListener('visibilitychange', leave)
    return () => {
      document.removeEventListener('visibilitychange', leave)
      // Read on purpose at the end: it is the newest answers that matter.
      save.current()
    }
  }, [])

  // A link to "#q12" opens the paper at that question.
  useEffect(() => {
    const n = questionInHash(hash)
    if (n) landOn(document.getElementById(`q${n}`))
  }, [visit])

  const current = useQuestionInView(numbers)
  const place = numbers.indexOf(current)
  const jumpTo = (n) => glideTo(document.getElementById(`q${n}`))

  const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([name]) => name !== String(key)))
  const toggleFlag = (n) => setFlags((previous) => (previous[n] ? without(previous, n) : { ...previous, [n]: true }))
  const toggleQuestion = (n) =>
    setSelected((previous) => (previous.includes(n) ? previous.filter((item) => item !== n) : previous.length < choose ? [...previous, n] : previous))

  // Handing in marks everything that has a word in it, checked along the way or
  // not, as a teacher would.
  function finishNow() {
    const marked = { ...checked }
    let earned = 0
    for (const part of mustDo) {
      if (!hasWordBank(part)) continue
      if (blankValues(part, values[part.id]).some(Boolean)) marked[part.id] = true
      if (marked[part.id]) earned += partScore(part, values[part.id])
    }
    const done = { values, checked: marked, selected, flags, typed, seconds: clock.current, finished: true }
    setChecked(marked)
    if (scored) setBest(finishAttempt(trial.id, paper.id, totalMax ? Math.round((earned / totalMax) * 100) : 0, done))
    else saveDraft(trial.id, paper.id, done, progress)
    noteSave()
    setConfirmOpen(false)
    setMapOpen(false)
    setFinished(true)
    requestAnimationFrame(() => {
      const result = document.getElementById('paper-result')
      goTo(result)
      slideIn(result)
      result?.focus({ preventScroll: true })
    })
  }

  function requestFinish() {
    setMapOpen(false)
    if (openParts > 0 || toChoose > 0) setConfirmOpen(true)
    else finishNow()
  }

  function restart() {
    resetAttempt(trial.id, paper.id)
    noteSave()
    clock.current = 0
    touched.current = false
    setValues({})
    setChecked({})
    setSelected([])
    setFlags({})
    setFinished(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  // Writing is never thrown away by looking at the results.
  function writeMore() {
    keepDraft(trial.id, paper.id, { finished: false })
    setFinished(false)
  }

  const mapItems = data.sections.flatMap((section) =>
    section.questions.map((question) => {
      const included = isIncluded(section, question)
      const done = question.parts.filter(isPartDone).length
      const max = questionMax(question)
      const marks = marksFor(question)
      return {
        key: question.n,
        n: question.n,
        flagged: Boolean(flags[question.n]),
        current: !finished && question.n === current,
        marks: finished && scored && included ? `${marks}/${max}` : null,
        state: !included
          ? 'off'
          : finished && scored
            ? marks >= max
              ? 'right'
              : 'wrong'
            : done === 0
              ? 'blank'
              : done < question.parts.length
                ? 'part'
                : 'done',
      }
    }),
  )
  const firstOpen = counted.find((question) => question.parts.some((part) => mustDo.includes(part) && !isPartDone(part)))
  const firstLost = counted.find((question) => marksFor(question) < scoredMax(question))
  const chapters = weakChapters(
    chapterScores(topics, paper.id, scored ? counted.map((question) => ({ n: question.n, earned: marksFor(question), total: scoredMax(question) })) : []),
  )
  const next = finished ? nextNewPaper(trial.id, paper.id, records) : null
  const nextName = useNextName(next)
  const line = t('pp_partsDone', { done: doneParts.length, total: mustDo.length })

  // With questions still to choose, "go back" means the choice.
  const goBack = () => {
    setConfirmOpen(false)
    if (toChoose > 0) glideTo(document.getElementById('section-B'))
    else if (firstOpen) jumpTo(firstOpen.n)
  }

  return (
    <div className="flex min-h-[calc(100svh-4.5rem)] flex-col">
      <PaperHeader trial={trial} paper={paper} best={best} pace={finished ? null : pace} />

      {!finished && (
        <PaperBar
          paper={paper}
          clock={clock}
          timed={pace.timed}
          done={progress.done}
          total={progress.total}
          line={line}
          finishLabel={scored ? undefined : t('pp_done')}
          onFinish={requestFinish}
        />
      )}

      <div id="paper-start" className="page-in page-container flex-1 page-pad-compact">
        {finished && scored && (
          <>
            <ScoreCard
              id="paper-result"
              percentage={percentage}
              facts={[
                { label: t('community_marks'), value: `${totalScore}/${totalMax}` },
                ...sections.filter((section) => section.max > 0).map((section) => ({ label: `Bahagian ${section.id}`, value: `${section.marks}/${section.max}` })),
                clock.current > 0 && { label: t('pp_time'), value: formatElapsed(clock.current) },
                best != null && best > percentage && { label: t('summary_best'), value: `${best}%` },
              ]}
              actions={
                <>
                  {firstLost ? (
                    <button type="button" onClick={() => jumpTo(firstLost.n)} data-testid="review-missed" className="tap btn btn-primary">
                      {t('pp_reviewLost')}
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    next && (
                      <Link to={paperPath(next.trial.id, next.paper.id)} className="tap btn btn-primary">
                        {t('pp_nextPaper', { name: nextName })}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )
                  )}
                  <button type="button" onClick={restart} data-testid="quiz-try-again" className="tap btn btn-quiet">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    {t('mcq_retake')}
                  </button>
                </>
              }
            >
              <MapGrid items={mapItems} onJump={(item) => jumpTo(item.n)} className="mt-6 grid-cols-5 sm:grid-cols-10" />
            </ScoreCard>
            <WeakChapters trial={trial} chapters={chapters} />
          </>
        )}

        {finished && !scored && (
          <section id="paper-result" tabIndex={-1} className="mb-8 sheet card-inset-lg outline-none focus-visible:outline-none">
            <h2 className="title-section">{t('pp_writtenDone')}</h2>
            <p className="mt-2 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/70">{t('pp_writtenDoneLine')}</p>
            <button type="button" onClick={writeMore} className="mt-4 tap btn btn-quiet">
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              {t('pp_writeMore')}
            </button>
          </section>
        )}

        {!scored && !finished && <p className="mb-6 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{t('cloze_writtenLead1')}</p>}

        {data.sections.map((section, position) => {
          const hasChoice = section === sectionB && choose > 0
          const max = sections[position].max || section.marks
          return (
            <section key={section.id} id={`section-${section.id}`} aria-labelledby={`section-${section.id}-title`} className={`scroll-mt-20 ${position > 0 || (finished && scored) ? 'mt-10' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={`section-${section.id}-title`} className="title-section">
                  {sectionTitle(section)}
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  {max > 0 && <span className="small-print">{t('marksCount', { n: max })}</span>}
                  {hasChoice && !finished && (
                    <span className={`tag ${toChoose > 0 ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}>
                      {t('pp_chosen', { done: selected.length, n: choose })}
                    </span>
                  )}
                  {scored && position === 0 && !finished && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={typed}
                      onClick={() => setTyped((value) => !value)}
                      className={`tap btn btn-quiet ${typed ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
                    >
                      <Keyboard className="h-4 w-4" aria-hidden="true" />
                      {t('cloze_hardMode')}
                    </button>
                  )}
                </div>
              </div>
              {section.instruction && (!scored || section.id > 'B') && (
                <p className="mt-2 max-w-2xl text-[16px] leading-7 text-graphite-soft dark:text-paper/65">{section.instruction}</p>
              )}

              <div className="mt-4 space-y-5">
                {section.questions.map((question) => {
                  const included = isIncluded(section, question)
                  const atLimit = !included && toChoose <= 0
                  // Its answers are out once a part is checked, so asking about it gives nothing away.
                  const open = finished || question.parts.some((part) => checked[part.id] || !hasWordBank(part))
                  return (
                    <QuestionCard
                      key={question.n}
                      question={question}
                      included={included}
                      flag={
                        included &&
                        (finished ? null : <FlagButton compact={hasChoice} n={question.n} on={Boolean(flags[question.n])} onToggle={() => toggleFlag(question.n)} />)
                      }
                      action={
                        hasChoice &&
                        !finished && (
                          <button
                            type="button"
                            onClick={() => toggleQuestion(question.n)}
                            disabled={atLimit}
                            aria-pressed={included}
                            aria-label={t('cloze_chooseQuestion', { n: question.n })}
                            title={atLimit ? t('cloze_atLimit') : included ? t('cloze_removeFromThree') : undefined}
                            className={`tap btn btn-quiet ${included ? '!border-graphite !bg-highlight-green !text-graphite' : ''}`}
                          >
                            {included && <Check className="h-4 w-4" aria-hidden="true" />}
                            {included ? t('trial_included') : t('cloze_choose')}
                          </button>
                        )
                      }
                      footer={open && <AskLink trial={trial} paper={paper} n={question.n} />}
                    >
                      {included ? (
                        <div className="card-region divide-y-2 divide-graphite/10 pb-6 pt-5 dark:divide-paper/10">
                          {question.parts.map((part) => (
                            <ClozePart
                              key={part.id}
                              part={part}
                              alone={question.parts.length === 1}
                              values={values[part.id]}
                              checked={Boolean(checked[part.id])}
                              locked={finished}
                              typed={typed}
                              onChange={(value) => setValues((previous) => ({ ...previous, [part.id]: value }))}
                              onCheck={() => setChecked((previous) => ({ ...previous, [part.id]: true }))}
                              onReset={() => setChecked((previous) => ({ ...previous, [part.id]: false }))}
                            />
                          ))}
                        </div>
                      ) : (
                        <ul className="space-y-2 card-region py-4">
                          {question.parts.map((part) => (
                            <li key={part.id} className="flex items-baseline justify-between gap-4 text-[16px] leading-6 text-graphite-soft [overflow-wrap:anywhere] dark:text-paper/65">
                              <div className={`min-w-0 ${KEEP_LINES}`}>
                                <b className="font-print font-normal text-graphite dark:text-paper">{part.label}</b>
                                <Markdown>{part.prompt}</Markdown>
                              </div>
                              <span className="shrink-0 small-print">{part.marks}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </QuestionCard>
                  )
                })}
              </div>
            </section>
          )
        })}

        {finished && (firstLost || !scored) && <NextStep weakest={chapters[0]} next={next} home={trialsPath(trial)} main={!scored} />}
      </div>

      {!finished && (
        <PaperNav
          onBack={place > 0 ? () => jumpTo(numbers[place - 1]) : null}
          onNext={place === numbers.length - 1 ? requestFinish : () => jumpTo(numbers[place + 1])}
          nextLabel={place === numbers.length - 1 ? t(scored ? 'mcq_finish' : 'pp_done') : null}
          onMap={() => setMapOpen(true)}
        >
          <span className="truncate tabular-nums">
            <span className="max-[430px]:sr-only">{t('questionWord')} </span>
            {current}/{numbers.at(-1)}
          </span>
        </PaperNav>
      )}

      <MapSheet
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        items={mapItems}
        states={['done', 'part', 'blank', ...(choose ? ['off'] : []), 'flag']}
        onJump={(item) => jumpTo(item.n)}
      >
        <button type="button" onClick={requestFinish} className="tap btn btn-primary flex-1">
          {t(scored ? 'mcq_finish' : 'pp_done')}
        </button>
      </MapSheet>

      <FinishDialog
        open={confirmOpen}
        title={
          toChoose > 0
            ? t(toChoose === 1 ? 'cloze_chooseMoreOne' : 'cloze_chooseMore', { n: toChoose })
            : t(scored ? (openParts === 1 ? 'pp_openPartsOne' : 'pp_openParts') : openParts === 1 ? 'pp_unwrittenOne' : 'pp_unwritten', { n: openParts })
        }
        body={t(scored ? 'pp_openPartsBody' : 'pp_unwrittenBody')}
        confirmLabel={scored ? undefined : t('pp_done')}
        onCancel={() => setConfirmOpen(false)}
        onBack={goBack}
        onConfirm={finishNow}
      />
    </div>
  )
}
