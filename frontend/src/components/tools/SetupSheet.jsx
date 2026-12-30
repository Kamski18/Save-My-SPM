import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, FileText, Plus, Sprout, X } from 'lucide-react'
import DayEditor from './DayEditor'
import JanuaryPapers from './JanuaryPapers'
import BookCover from '../ui/subject-art'
import { FORMS, formLabel } from '../../content/subjects'
import { addDays, daysUntil, parseDay } from '../../lib/assignments'
import { TARGETS } from '../../lib/exam-marks'
import { cleanTimetable } from '../../lib/timetable'
import { defaultExamDate, examDay, spmYears } from '../../lib/deadlines'
import { januaryPaper, januaryPapers } from '../../lib/january'
import { dateLocale, useT } from '../../lib/i18n'
import { gsap, reducedMotion, squish } from '../../lib/motion'
import { oneTap } from '../../lib/one-tap'
import { SHELF } from '../../lib/shelf'
import { subjectName } from '../../lib/subject-name'

const STEPS = ['flow_setupSubjects', 'flow_setupForm', 'setup_goal', 'setup_day', 'setup_work']
const GOAL_TILES = [
  { id: 'chapters', icon: BookOpen, tint: 'bg-highlight-blue' },
  { id: 'papers', icon: FileText, tint: 'bg-highlight-orange' },
  { id: 'steady', icon: Sprout, tint: 'bg-highlight-green' },
]
const QUICK_TARGETS = ['A+', 'A', 'B', 'C']
// Kept while the tab is open: a phone may reload the page when the student goes
// to look something up, such as the time of their tuition.
const DRAFT_KEY = 'sms-setup-draft'
const CHOICES = FORMS.filter((form) => form.active)

// Every subject as its book; a tap takes it off the shelf or puts it back. The
// order they are picked in is kept.
export function SubjectPicker({ value, onChange }) {
  const { lang } = useT()
  return (
    <ul className="grid grid-cols-4 gap-x-2.5 min-[380px]:grid-cols-5 gap-y-3 sm:grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] sm:gap-x-4">
      {SHELF.map((name) => {
        const on = value.includes(name)
        return (
          <li key={name} className="min-w-0">
            <button
              type="button"
              aria-pressed={on}
              data-subject={name}
              onClick={(event) => {
                squish(event.currentTarget.firstElementChild)
                onChange(on ? value.filter((item) => item !== name) : [...value, name])
              }}
              className="tap group block w-full rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school"
            >
              <span className="relative block">
                <BookCover mini name={name} className={`w-full transition-opacity ${value.length && !on ? 'opacity-45 group-hover:opacity-80' : ''}`} />
                {on && (
                  <span className="absolute -right-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full border-2 border-graphite bg-highlight-green text-graphite">
                    <Check className="h-4 w-4" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className={`-mx-1.5 mt-1 line-clamp-2 font-print text-[14px] leading-4 sm:mx-0 sm:text-[15.5px] ${on ? 'text-graphite dark:text-paper' : 'text-graphite-soft dark:text-paper/70'}`}>
                {subjectName(name, lang)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null')
    return draft && Array.isArray(draft.subjects) && Array.isArray(draft.work) ? draft : null
  } catch {
    return null
  }
}

export function clearSetupDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Nothing was kept.
  }
}

// Form, and with it the year of the exam.
function ExamStep({ answers, set, today, moved, examDate }) {
  const { t, lang } = useT()
  const { form, subjects } = answers
  const sitting = moved.length ? answers.january : null
  return (
    <>
      <div className="mt-5 grid max-w-lg grid-cols-2 gap-3">
        {CHOICES.map((item) => (
          <button
            key={item.id}
            type="button"
            data-testid={`setup-${item.id}`}
            aria-pressed={form === item.id}
            // Another form is another year, whatever was picked for the first.
            onClick={() => item.id !== form && set({ form: item.id, date: '', january: null })}
            className={`tap sheet-quiet sheet-link grid justify-items-center gap-1 px-2 py-5 ${form === item.id ? '!border-graphite !bg-highlight-yellow/40 dark:!border-paper/50' : ''}`}
          >
            <span aria-hidden="true" className="font-hand text-[4rem] font-bold leading-[0.8] text-graphite dark:text-paper">
              {item.id.replace('form-', '')}
            </span>
            <span className="font-print text-[17px] text-graphite dark:text-paper">{formLabel(item.id, lang)}</span>
            <span className="small-print">SPM {defaultExamDate(item.id).slice(0, 4)}</span>
          </button>
        ))}
      </div>
      {form && (
        <div className="mt-6">
          <h3 className="title-card">{t('flow_setupExam')}</h3>
          <p className="mt-1 small-print !text-[16px]">{t('flow_setupExamHint')}</p>
          <div className="seg mt-3 max-w-full flex-wrap" role="group" aria-label={t('flow_spmYear')}>
            {moved.length > 0 && (
              <button
                type="button"
                className="tap"
                data-testid="setup-january"
                aria-pressed={Boolean(sitting)}
                onClick={() => !sitting && set({ january: moved.filter((row) => subjects.includes(row.subject)).map((row) => row.id) })}
              >
                {t('jan_option')}
              </button>
            )}
            {spmYears().map((year) => (
              <button
                key={year}
                type="button"
                className="tap"
                data-testid={`setup-year-${year}`}
                aria-pressed={!sitting && examDate.startsWith(`${year}-1`)}
                onClick={() => set({ january: null, date: examDay(year) })}
              >
                SPM {year}
              </button>
            ))}
          </div>
          {sitting && (
            <div className="mt-4 max-w-lg">
              <JanuaryPapers today={today} value={sitting} onChange={(january) => set({ january })} />
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <span className="flex items-end gap-2">
              <span className="font-hand text-[4.5rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper">{daysUntil(examDate, today)}</span>
              <span className="small-print !text-[16px]">{t('flow_setupDays')}</span>
            </span>
            {!sitting && (
              <input
                type="date"
                lang={dateLocale(lang)}
                value={examDate}
                min={today}
                onChange={(event) => set({ date: event.target.value >= today ? event.target.value : '' })}
                aria-label={t('flow_setupDate')}
                className="field !w-44"
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}

// What they want: how to study, and a grade for each subject.
function GoalStep({ answers, set }) {
  const { t, lang } = useT()
  const { goal, targets, subjects } = answers
  const all = subjects.length > 0 && subjects.every((name) => targets[name] === targets[subjects[0]]) ? targets[subjects[0]] : ''
  return (
    <>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {GOAL_TILES.map(({ id, icon: Icon, tint }) => (
          <button
            key={id}
            type="button"
            data-testid={`goal-${id}`}
            aria-pressed={goal === id}
            onClick={() => set({ goal: id })}
            className={`tap sheet-quiet sheet-link flex items-center gap-3.5 p-3.5 text-left sm:flex-col sm:py-5 sm:text-center ${goal === id ? '!border-graphite !bg-highlight-yellow/40 dark:!border-paper/50' : ''}`}
          >
            <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-graphite text-graphite ${tint}`}>
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="font-print text-[18px] leading-6 text-graphite dark:text-paper">{t(`goal_${id}`)}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <h3 className="title-card">{t('setup_grades')}</h3>
        <div className="seg" role="group" aria-label={t('setup_gradesAll')}>
          {QUICK_TARGETS.map((grade) => (
            <button key={grade} type="button" className="tap" data-testid={`all-${grade}`} aria-pressed={all === grade} onClick={() => set({ targets: Object.fromEntries(subjects.map((name) => [name, grade])) })}>
              {grade}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(4.9rem,1fr))] gap-x-3 gap-y-4">
        {subjects.map((name) => (
          <li key={name} className="grid min-w-0 content-start justify-items-center gap-1.5">
            <BookCover mini name={name} className="w-14" />
            <span className="line-clamp-2 min-h-8 text-center font-print text-[14.5px] leading-4 text-graphite-soft dark:text-paper/75">{subjectName(name, lang)}</span>
            <select
              value={targets[name] || ''}
              data-target={name}
              onChange={(event) => set({ targets: { ...targets, [name]: event.target.value } })}
              aria-label={t('setup_gradeFor', { subject: subjectName(name, lang) })}
              className="field !px-2"
            >
              <option value="">–</option>
              {TARGETS.map((grade) => (
                <option key={grade}>{grade}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </>
  )
}

const EMPTY_WORK = { title: '', subject: '', due: '' }

// What has to be handed in next. A line still being typed counts too.
function WorkStep({ answers, set, today }) {
  const { t, lang } = useT()
  const { work, typing, subjects } = answers
  const titleRef = useRef(null)
  const change = (part) => set({ typing: { ...typing, ...part } })
  const add = () => {
    if (!typing.title.trim()) return titleRef.current?.focus()
    set({ work: [...work, { ...typing, title: typing.title.trim() }], typing: EMPTY_WORK })
    titleRef.current?.focus()
  }
  const dates = [
    [t('plan_today'), today],
    [t('plan_tomorrow'), addDays(today, 1)],
    [t('plan_week'), addDays(today, 7)],
  ]
  const day = (due) => (due ? parseDay(due).toLocaleDateString(dateLocale(lang), { weekday: 'short', day: 'numeric', month: 'short' }) : t('due_none'))
  return (
    <div className="max-w-2xl">
      <p className="mt-1.5 small-print !text-[16px]">{t('setup_workHint')}</p>
      {work.length > 0 && (
        <ul className="mt-4 grid gap-2" data-testid="work-list">
          {work.map((item, index) => (
            <li key={index} className="sheet-quiet flex items-center gap-3 p-2.5">
              {item.subject && <BookCover mini name={item.subject} className="w-8 shrink-0" />}
              <span className="min-w-0 flex-1">
                <span className="block break-words font-print text-[18px] leading-6 text-graphite dark:text-paper">{item.title}</span>
                <span className="small-print">{day(item.due)}</span>
              </span>
              <button
                type="button"
                onClick={(event) => {
                  oneTap(event)
                  set({ work: work.filter((_, place) => place !== index) })
                }}
                aria-label={t('todoRemove', { task: item.title })}
                className="tap grid h-10 w-10 shrink-0 place-items-center rounded-lg text-graphite-muted hover:text-doodle-red dark:text-paper/55"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="sheet-quiet mt-4 grid gap-3 p-3 sm:p-4"
        onSubmit={(event) => {
          event.preventDefault()
          add()
        }}
      >
        <label className="small-print">
          {t('task_title')}
          <input ref={titleRef} data-testid="work-title" value={typing.title} maxLength={120} onChange={(event) => change({ title: event.target.value })} placeholder={t('task_titleHint')} className="field mt-1" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="min-w-0 small-print">
            {t('community_subject')}
            <select data-testid="work-subject" value={typing.subject} onChange={(event) => change({ subject: event.target.value })} className="field mt-1">
              <option value="">–</option>
              {subjects.map((name) => (
                <option key={name} value={name}>
                  {subjectName(name, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0 small-print">
            {t('task_due')}
            <input type="date" data-testid="work-due" lang={dateLocale(lang)} value={typing.due} min={today} onChange={(event) => change({ due: event.target.value })} className="field mt-1" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {dates.map(([label, value]) => (
            <button
              key={value}
              type="button"
              aria-pressed={typing.due === value}
              onClick={() => change({ due: typing.due === value ? '' : value })}
              className={`tap btn btn-sm btn-quiet ${typing.due === value ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
            >
              {label}
            </button>
          ))}
          <button type="submit" data-testid="work-add" className="tap btn btn-sm btn-quiet ml-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('add')}
          </button>
        </div>
      </form>
    </div>
  )
}

// The first visit to the dashboard, in place of its empty numbers: five quick
// questions, one at a time, and then there is a week. It is part of the page,
// not a pop-up, and it can be skipped at any point. Only the subjects and the
// form need an answer; the rest starts filled in or may stay empty.
export default function SetupSheet({ initial, today, onDone, onSkip }) {
  const { t } = useT()
  const [answers, setAnswers] = useState(() => {
    const start = {
      step: 1, subjects: initial?.subjects || [], form: initial?.form || '', date: '', january: null,
      goal: initial?.goal || 'steady', targets: initial?.targets || {}, timetable: cleanTimetable(initial?.timetable), work: [], typing: EMPTY_WORK,
    }
    const draft = readDraft()
    return draft ? { ...start, ...draft, timetable: cleanTimetable(draft.timetable) } : start
  })
  const { step, subjects, form } = answers
  const set = (change) => setAnswers((current) => ({ ...current, ...change }))
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers))
    } catch {
      // Private mode: the answers last as long as the page.
    }
  }, [answers])

  const titleRef = useRef(null)
  const bodyRef = useRef(null)
  const sheetRef = useRef(null)
  // The papers moved to January, for whoever sat SPM last year: null until asked for.
  const moved = form === 'form-5' ? januaryPapers(today) : []
  const sitting = moved.length ? answers.january : null
  const examDate = sitting ? (sitting.map((id) => januaryPaper(id).date).sort()[0] ?? moved[0].date) : answers.date || defaultExamDate(form)

  // The next question slides in, and a keyboard or screen reader lands on it.
  const shown = useRef(step)
  useEffect(() => {
    if (shown.current === step) return
    shown.current = step
    titleRef.current?.focus({ preventScroll: true })
    const top = sheetRef.current.getBoundingClientRect().top
    if (top < 84) window.scrollTo({ top: Math.max(0, window.scrollY + top - 90), behavior: 'instant' })
    if (!reducedMotion()) gsap.fromTo(bodyRef.current, { x: 18, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.22, ease: 'power2.out', clearProps: 'all' })
  }, [step])

  const ready = step === 1 ? subjects.length > 0 : step === 2 ? Boolean(form) && sitting?.length !== 0 : true
  const last = step === STEPS.length

  function finish() {
    const { goal, targets, timetable, work, typing } = answers
    const typed = typing.title.trim() ? [{ ...typing, title: typing.title.trim() }] : []
    onDone({
      subjects, form, goal, timetable,
      date: examDate,
      january: moved.map((row) => row.id).filter((id) => sitting?.includes(id)),
      targets: Object.fromEntries(subjects.map((name) => [name, targets[name] || ''])),
      assignments: [...work, ...typed],
    })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <section ref={sheetRef} data-pop data-testid="setup" aria-labelledby="setup-title" className="sheet mt-5 p-4 sm:p-6 md:mt-6">
      <div className="flex min-h-11 items-center gap-2">
        {step > 1 && (
          <button
            type="button"
            onClick={(event) => {
              oneTap(event)
              set({ step: step - 1 })
            }}
            aria-label={t('flow_setupBack')}
            className="tap btn btn-quiet -ml-1 w-11 !px-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <span role="img" aria-label={t('flow_setupStep', { n: step, total: STEPS.length })} className="flex gap-1.5">
          {STEPS.map((key, index) => (
            <span
              key={key}
              className={`h-3 rounded-full border-2 border-graphite transition-colors dark:border-paper/40 ${index + 1 === step ? 'w-7 bg-highlight-yellow' : 'w-3'} ${index + 1 < step ? 'bg-doodle-green' : ''}`}
            />
          ))}
        </span>
        <button
          type="button"
          onClick={(event) => {
            oneTap(event)
            onSkip()
          }}
          data-testid="setup-skip"
          className="tap-row ml-auto min-h-11 px-2 font-print text-[16px] text-graphite-soft underline underline-offset-4 hover:text-graphite dark:text-paper/70 dark:hover:text-paper"
        >
          {t('flow_setupSkip')}
        </button>
      </div>

      <div ref={bodyRef}>
        <h2 id="setup-title" ref={titleRef} tabIndex={-1} className="title-section mt-2 outline-none">
          {t(STEPS[step - 1])}
        </h2>
        {step === 1 && (
          <>
            <p className="mb-5 mt-1.5 small-print !text-[16px]">{t('flow_setupSubjectsHint')}</p>
            <SubjectPicker value={subjects} onChange={(next) => set({ subjects: next })} />
          </>
        )}
        {step === 2 && <ExamStep answers={answers} set={set} today={today} moved={moved} examDate={examDate} />}
        {step === 3 && <GoalStep answers={answers} set={set} />}
        {step === 4 && (
          <>
            <p className="mb-4 mt-1.5 small-print !text-[16px]">{t('setup_dayHint')}</p>
            <DayEditor value={answers.timetable} onChange={(timetable) => set({ timetable })} />
          </>
        )}
        {step === 5 && <WorkStep answers={answers} set={set} today={today} />}
      </div>

      {/* Kept above the tab bar on a phone, so it is never under the last row. */}
      <button
        type="button"
        disabled={!ready}
        onClick={(event) => {
          oneTap(event)
          if (last) finish()
          else set({ step: step + 1 })
        }}
        data-testid={last ? 'setup-make' : 'setup-next'}
        className="tap btn btn-primary z-10 mt-6 disabled:!bg-paper disabled:!text-graphite/45 disabled:!opacity-100 disabled:!shadow-none dark:disabled:!bg-surface-dark dark:disabled:!text-paper/45 max-lg:sticky max-lg:bottom-[calc(5rem+env(safe-area-inset-bottom))] max-sm:w-full"
      >
        {t(last ? 'flow_setupMake' : 'flow_setupNext')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  )
}
