import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import JanuaryPapers from './JanuaryPapers'
import BookCover from '../ui/subject-art'
import { FORMS, formLabel } from '../../content/subjects'
import { daysUntil } from '../../lib/assignments'
import { defaultExamDate, examDay, spmYears } from '../../lib/deadlines'
import { januaryPaper, januaryPapers } from '../../lib/january'
import { dateLocale, useT } from '../../lib/i18n'
import { gsap, reducedMotion, squish } from '../../lib/motion'
import { oneTap } from '../../lib/one-tap'
import { SHELF } from '../../lib/shelf'
import { subjectName } from '../../lib/subject-name'

const STEPS = 3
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

// The first visit to the dashboard, in place of its empty numbers: three quick
// questions, one at a time, and then there is a plan. It is part of the page,
// not a pop-up, and it can be skipped at any point.
export default function SetupSheet({ initial, today, onDone, onSkip }) {
  const { t, lang } = useT()
  const [step, setStep] = useState(1)
  const [subjects, setSubjects] = useState(initial?.subjects || [])
  const [form, setForm] = useState(initial?.form || '')
  const [date, setDate] = useState('')
  const titleRef = useRef(null)
  const bodyRef = useRef(null)
  const sheetRef = useRef(null)
  // The papers moved to January, for whoever sat SPM last year: null until asked for.
  const [january, setJanuary] = useState(null)
  const moved = form === 'form-5' ? januaryPapers(today) : []
  const sitting = moved.length ? january : null
  const examDate = sitting ? (sitting.map((id) => januaryPaper(id).date).sort()[0] ?? moved[0].date) : date || defaultExamDate(form)
  const days = daysUntil(examDate, today)

  // The next question slides in, and a keyboard or screen reader lands on it.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    titleRef.current?.focus({ preventScroll: true })
    const top = sheetRef.current.getBoundingClientRect().top
    if (top < 84) window.scrollTo({ top: Math.max(0, window.scrollY + top - 90), behavior: 'instant' })
  }, [step])
  useGSAP(
    () => {
      if (reducedMotion() || first.current) return
      gsap.fromTo(bodyRef.current, { x: 18, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.22, ease: 'power2.out', clearProps: 'all' })
    },
    { dependencies: [step] },
  )

  const title = t(step === 1 ? 'flow_setupSubjects' : step === 2 ? 'flow_setupForm' : 'flow_setupExam')

  return (
    <section ref={sheetRef} data-pop data-testid="setup" aria-labelledby="setup-title" className="sheet mt-5 p-4 sm:p-6 md:mt-6">
      <div className="flex min-h-11 items-center gap-2">
        {step > 1 && (
          <button type="button" onClick={(event) => {
              oneTap(event)
              setStep(step - 1)
            }} aria-label={t('flow_setupBack')} className="tap btn btn-quiet -ml-1 w-11 !px-0">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <span role="img" aria-label={t('flow_setupStep', { n: step, total: STEPS })} className="flex gap-1.5">
          {Array.from({ length: STEPS }, (_, index) => (
            <span
              key={index}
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
          {title}
        </h2>

        {step === 1 && (
          <>
            <p className="mb-5 mt-1.5 small-print !text-[16px]">{t('flow_setupSubjectsHint')}</p>
            <SubjectPicker value={subjects} onChange={setSubjects} />
            {/* Kept above the tab bar on a phone, so it is never under the last row of books. */}
            <button
              type="button"
              disabled={!subjects.length}
              onClick={(event) => {
                oneTap(event)
                setStep(2)
              }}
              data-testid="setup-next"
              className="tap btn btn-primary z-10 mt-6 disabled:!opacity-100 disabled:!bg-paper disabled:!text-graphite/45 disabled:!shadow-none dark:disabled:!bg-surface-dark dark:disabled:!text-paper/45 max-lg:sticky max-lg:bottom-[calc(5rem+env(safe-area-inset-bottom))] max-sm:w-full"
            >
              {t('flow_setupNext')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}

        {step === 2 && (
          <div className="mt-5 grid max-w-lg grid-cols-2 gap-3">
            {CHOICES.map((item) => (
              <button
                key={item.id}
                type="button"
                data-testid={`setup-${item.id}`}
                aria-pressed={form === item.id}
                onClick={(event) => {
                  oneTap(event)
                  // Another form is another year, whatever was picked for the first.
                  if (item.id !== form) {
                    setDate('')
                    setJanuary(null)
                  }
                  setForm(item.id)
                  setStep(3)
                }}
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
        )}

        {step === 3 && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              onDone({ subjects, form, date: examDate, january: moved.map((row) => row.id).filter((id) => sitting?.includes(id)) })
              window.scrollTo({ top: 0, behavior: 'instant' })
            }}
          >
            <p className="mt-1.5 small-print !text-[16px]">{t('flow_setupExamHint')}</p>
            <div className="seg mt-4 max-w-full flex-wrap" role="group" aria-label={t('flow_spmYear')}>
              {moved.length > 0 && (
                <button
                  type="button"
                  className="tap"
                  data-testid="setup-january"
                  aria-pressed={Boolean(sitting)}
                  onClick={() => setJanuary((now) => now ?? moved.filter((row) => subjects.includes(row.subject)).map((row) => row.id))}
                >
                  {t('jan_option')}
                </button>
              )}
              {spmYears().map((year) => (
                <button key={year} type="button" className="tap" data-testid={`setup-year-${year}`} aria-pressed={!sitting && examDate.startsWith(`${year}-1`)} onClick={() => {
                  setJanuary(null)
                  setDate(examDay(year))
                }}>
                  SPM {year}
                </button>
              ))}
            </div>
            {sitting && (
              <div className="mt-4 max-w-lg">
                <JanuaryPapers today={today} value={sitting} onChange={setJanuary} />
              </div>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
              <span className="flex items-end gap-2">
                <span className="font-hand text-[4.5rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper">{days}</span>
                <span className="small-print !text-[16px]">{t('flow_setupDays')}</span>
              </span>
              {!sitting && (
                <input
                  type="date"
                  required
                  lang={dateLocale(lang)}
                  value={examDate}
                  min={today}
                  onChange={(event) => setDate(event.target.value)}
                  aria-label={t('flow_setupDate')}
                  className="field !w-44"
                />
              )}
            </div>
            <button type="submit" onClick={oneTap} disabled={sitting?.length === 0} data-testid="setup-make" className="tap btn btn-primary mt-6 disabled:opacity-50 max-sm:w-full">
              {t('flow_setupMake')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
