import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, RotateCw } from 'lucide-react'
import Markdown from '../components/Markdown'
import WhyTaps from '../components/redo/why-taps'
import AskLink from '../components/trials/ask-link'
import { KEEP_LINES, QuestionFigures, loadFigureSizes, preloadFigures } from '../components/trials/paper-figure'
import { trialTitle } from '../components/trials/paper-header'
import { usePaperName } from '../components/trials/paper-tile'
import PageHeader, { BackLink, CoverFan, PageMessage } from '../components/ui/page-header'
import { Choice, Explanation, markedState } from '../components/ui/question'
import { useStudyHistory } from '../lib/attempt-rows'
import { useT } from '../lib/i18n'
import { SITTING, pileBySubject, pileOf, useRedo, withResult, withoutItem } from '../lib/redo'
import { loadRedo } from '../lib/redo-questions'
import { shuffleWithSeed } from '../lib/shuffle'
import { markStudied } from '../lib/streak'
import { subjectName } from '../lib/subject-name'
import { inLang } from '../lib/topic-questions'
import { fillIsCorrect, isFillQuestion, isQuestionAnswered, isRightChoice } from '../lib/trials'

const EMPTY_ART = <CoverFan names={['Physics', 'History', 'Mathematics']} />

// The pile, asked again one question at a time, ten to a sitting. A question
// put right leaves the pile; one missed again goes to the back of it.
export default function Redo() {
  const { t, lang } = useT()
  const { rows, loading } = useStudyHistory()
  const [notes] = useRedo()
  const [params, setParams] = useSearchParams()
  const pile = useMemo(() => pileOf(rows, notes), [rows, notes])
  const subjects = pileBySubject(pile)
  const subject = params.get('subject') || ''
  const waiting = subject ? pile.filter((item) => item.subject === subject) : pile
  const [sitting, setSitting] = useState(0)

  if (loading) return <div className="min-h-[60vh]" aria-busy="true" />

  const pick = (next) => setParams(next ? { subject: next } : {}, { replace: true })
  // The subject being practised stays in the row after its last question is right.
  const tabs = subject && !subjects.some((row) => row.subject === subject) ? [{ subject, count: 0 }, ...subjects] : subjects

  return (
    <div className="page-in">
      <PageHeader narrow title={t('redo_title')} back={<BackLink to="/analysis">{t('navAnalytics')}</BackLink>}>
        <p className="mt-3 small-print">{t('redo_device')}</p>
      </PageHeader>
      <div className="page-container-narrow pb-14 pt-4">
        {tabs.length > 1 && (
          <div role="group" aria-label={t('redo_title')} className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[{ subject: '', count: pile.length }, ...tabs].map((row) => (
              <button
                key={row.subject || 'all'}
                type="button"
                data-redo-tab={row.subject || 'all'}
                aria-pressed={row.subject === subject}
                onClick={() => pick(row.subject)}
                className={`tap btn btn-sm btn-quiet ${row.subject === subject ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
              >
                {row.subject ? subjectName(row.subject, lang) : t('redo_all')} <span className="tabular-nums opacity-70">{row.count}</span>
              </button>
            ))}
          </div>
        )}
        <Sitting key={`${subject}/${sitting}`} pile={waiting} onMore={() => setSitting((value) => value + 1)} />
      </div>
    </div>
  )
}

function Sitting({ pile, onMore }) {
  const { t } = useT()
  const [, change] = useRedo()
  // Fixed when the sitting starts: answering takes questions out of the pile.
  const [items] = useState(() => pile.slice(0, SITTING))
  const [entries, setEntries] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const [at, setAt] = useState(0)
  const [results, setResults] = useState({})
  const topRef = useRef(null)

  useEffect(() => {
    let live = true
    setFailed(false)
    Promise.all([loadRedo(items), loadFigureSizes()]).then(
      ([found]) => live && setEntries(found),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [items, reload])

  useEffect(() => preloadFigures(entries?.[at + 1]?.question), [entries, at])

  if (!items.length) return <Nothing />
  if (failed) {
    return (
      <div className="sheet card-inset-lg text-center">
        <p className="title-card">{t('redo_failed')}</p>
        <button type="button" onClick={() => setReload((value) => value + 1)} className="tap btn btn-primary mt-4">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          {t('tryAgain')}
        </button>
      </div>
    )
  }
  if (!entries) {
    return (
      <div className="sheet-quiet h-72 animate-pulse motion-reduce:animate-none">
        <p className="sr-only" role="status">
          {t('redo_loading')}
        </p>
      </div>
    )
  }
  if (!entries.length) return <Nothing />

  function go() {
    setAt((value) => value + 1)
    requestAnimationFrame(() => {
      const top = topRef.current
      top?.focus({ preventScroll: true })
      if (top && top.getBoundingClientRect().top < 80) window.scrollTo({ top: Math.max(0, window.scrollY + top.getBoundingClientRect().top - 96), behavior: 'instant' })
    })
  }

  const entry = entries[at]
  const right = Object.values(results).filter(Boolean).length
  const asked = Object.keys(results).length

  return (
    <div ref={topRef} tabIndex={-1} className="outline-none">
      <div className="mb-4 flex gap-1.5" role="img" aria-label={`${Math.min(at + 1, entries.length)}/${entries.length}`}>
        {entries.map(({ item }, index) => (
          <span
            key={item.id}
            className={`h-2.5 flex-1 rounded-full ${
              item.id in results ? (results[item.id] ? 'bg-doodle-green' : 'bg-doodle-red') : index === at ? 'bg-doodle-blue' : 'bg-graphite/15 dark:bg-paper/20'
            }`}
          />
        ))}
      </div>
      {entry ? (
        <Card
          key={entry.item.id}
          entry={entry}
          n={at + 1}
          last={at === entries.length - 1}
          onAnswer={(ok) => {
            setResults((current) => ({ ...current, [entry.item.id]: ok }))
            markStudied()
            change((notes) => withResult(notes, entry.item, ok))
          }}
          onRemove={() => {
            change((notes) => withoutItem(notes, entry.item))
            go()
          }}
          onNext={go}
        />
      ) : (
        <section data-testid="redo-done" className="sheet card-inset-lg text-center">
          <h2 className="title-section">{pile.length ? t('redo_done', { right, n: asked }) : t('redo_clear')}</h2>
          {pile.length > 0 && <p className="mt-2 small-print">{t('redo_leftNow', { n: pile.length })}</p>}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {pile.length > 0 && (
              <button type="button" onClick={onMore} data-testid="redo-more" className="tap btn btn-primary">
                {t('redo_more', { n: Math.min(SITTING, pile.length) })}
              </button>
            )}
            <Link to="/analysis" className={`tap btn ${pile.length ? 'btn-quiet' : 'btn-primary'}`}>
              {t('navAnalytics')}
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

function Nothing() {
  const { t } = useT()
  return (
    <PageMessage
      art={EMPTY_ART}
      title={t('redo_none')}
      actions={
        <Link to="/trials" className="tap btn btn-primary">
          {t('flow_pickPaper')}
        </Link>
      }
    >
      {t('redo_noneHint')}
    </PageMessage>
  )
}

// Where a question came from: its paper and number, or its topic.
function useSource({ item, trial, paper, chapter, topic, question }) {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const subject = subjectName(item.subject, lang)
  if (trial) return `${subject} · ${trialTitle(trial)} · ${paperName(paper)} · ${t('questionWord')} ${question.n}`
  const from = topic || chapter
  return `${subject} · ${topic ? `${topic.id} ` : ''}${(lang === 'ms' && from.titleBm) || from.title}`
}

function Card({ entry, n, last, onAnswer, onRemove, onNext }) {
  const { t, lang } = useT()
  const { item, trial, paper, passage, to } = entry
  const source = useSource(entry)
  const question = useMemo(() => {
    if (trial) return entry.question
    const own = inLang(entry.question, lang === 'ms' ? 'bm' : 'en')
    return { ...own, stem: own.q }
  }, [entry, trial, lang])
  const [value, setValue] = useState(null)
  const [checked, setChecked] = useState(false)
  const fill = isFillQuestion(question)
  const right = checked && (fill ? fillIsCorrect(question, value) : isRightChoice(question, value))
  // The options of a practice question were written with the answer in much the
  // same place, so they are dealt again; a paper keeps the order it was printed in.
  const order = useMemo(() => {
    const places = (entry.question.choices || []).map((_, index) => index)
    return trial ? places : shuffleWithSeed(places, `${item.id}/${item.since}`)
  }, [entry, trial, item])

  function answer(next) {
    if (checked) return
    setValue(next)
    setChecked(true)
    onAnswer(fill ? fillIsCorrect(question, next) : isRightChoice(question, next))
  }

  const explanation = question.a && question.a.trim() !== question.choices?.[question.answer]?.trim() ? question.a : ''

  return (
    <article data-testid="redo-question" data-id={item.id} className="sheet card-inset-lg">
      <header className="flex items-center gap-3">
        <span className="num num-lg">{n}</span>
        <h2 className="min-w-0 flex-1 font-print text-[16px] leading-5 text-graphite-soft dark:text-paper/70">{source}</h2>
      </header>

      {passage && (
        <details open className="sheet-quiet mt-4 px-3.5 py-2.5">
          <summary className="cursor-pointer font-print text-[16px] text-graphite dark:text-paper/80">{passage.title}</summary>
          <div className={`mt-2.5 text-[16px] leading-7 text-graphite-soft dark:text-paper/70 ${KEEP_LINES}`}>
            <Markdown>{passage.text}</Markdown>
          </div>
        </details>
      )}

      <div className={`mt-4 font-sans text-[1.15rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.25rem] ${KEEP_LINES}`}>
        <Markdown>{question.stem}</Markdown>
      </div>
      <QuestionFigures question={question} eager />

      {fill ? (
        <form
          className="mt-5 flex max-w-md flex-wrap gap-2.5"
          onSubmit={(event) => {
            event.preventDefault()
            if (isQuestionAnswered(question, value)) answer(value)
          }}
        >
          <input
            type="text"
            aria-label={t('mcq_yourAnswer')}
            value={value ?? ''}
            readOnly={checked}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={t('mcq_oneWord')}
            className="field min-w-0 flex-1"
          />
          {!checked && (
            <button type="submit" disabled={!isQuestionAnswered(question, value)} className="tap btn btn-primary">
              {t('redo_check')}
            </button>
          )}
          {checked && !right && (
            <p className="basis-full text-[17px] text-graphite dark:text-paper">
              {t('pp_answer')}: <strong>{[...new Set([question.answer, ...(question.accept || [])].filter(Boolean))].join(' / ')}</strong>
            </p>
          )}
        </form>
      ) : (
        <div className="mt-5 space-y-2.5" role="group" aria-label={t('study_answerChoices')}>
          {order.map((position, index) => (
            <Choice
              key={position}
              index={index}
              done={checked}
              state={checked ? markedState(position, value, question) : undefined}
              onPick={() => answer(position)}
              testId={`redo-choice-${position}`}
            >
              {question.choices[position]}
            </Choice>
          ))}
        </div>
      )}

      <p role="status" className={checked ? `mt-4 title-card ${right ? 'good' : 'bad'}` : 'sr-only'}>
        {checked && t(right ? 'redo_fixed' : 'redo_still')}
      </p>
      {checked && !right && <WhyTaps id={item.id} className="mt-3" />}
      {checked && explanation && <Explanation className="mt-4">{explanation}</Explanation>}
      {checked && (trial || to) && (
        <div>
          {trial ? (
            <AskLink trial={trial} paper={paper} n={question.n} className="mt-2" />
          ) : (
            <Link to={to} className="tap-row mt-2 inline-flex min-h-11 items-center gap-2 font-print text-[16px] text-graphite-soft underline decoration-graphite/30 underline-offset-4 dark:text-paper/70">
              <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
              {t('redo_notes')}
            </Link>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {!right ? (
          <button type="button" onClick={onRemove} data-testid="redo-remove" className="tap-row min-h-11 font-print text-[16px] text-graphite-soft underline decoration-graphite/30 underline-offset-4 dark:text-paper/70">
            {t('redo_remove')}
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={onNext} disabled={!checked} data-testid="redo-next" className="tap btn btn-primary">
          {t(last ? 'viewResult' : 'redo_next')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
