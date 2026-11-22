import { useEffect, useState } from 'react'
import { CalendarDays, GraduationCap, Minus, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import { PageDoodles } from '../components/ui/doodles'

// Three desk tools that need no account, no network and no data of their own:
// the timer state, the exam date and the last marks all live in this browser.

const COPY = {
  overline: 'Study tools',
  title: 'Tools for the desk.',
  lead: 'A timer that keeps you honest, a countdown to the big day, and your PNG worked out from the grades you expect. Everything runs in this browser.',
  timerTitle: 'Pomodoro timer',
  timerLead: 'One block of focus, then a short break. Repeat until the chapter is done.',
  countdownTitle: 'Exam countdown',
  countdownLead: 'Set the first paper date and keep the number where you can see it.',
  pngTitle: 'PNG calculator',
  pngLead: 'Pick a grade for each subject to see your Purata Nilai Gred — the average SPM reports.',
  storedNote: 'Saved in this browser only. Clearing site data resets it.',
}

const PRESETS = [
  { id: '25-5', label: '25 / 5', focus: 25, rest: 5 },
  { id: '50-10', label: '50 / 10', focus: 50, rest: 10 },
  { id: '15-3', label: '15 / 3', focus: 15, rest: 3 },
]

// SPM grade points. PNG is the plain average of these, so a lower number is a
// better result — 0.00 means every subject was an A+.
const GRADE_POINTS = [
  { grade: 'A+', point: 0 },
  { grade: 'A', point: 1 },
  { grade: 'A-', point: 2 },
  { grade: 'B+', point: 3 },
  { grade: 'B', point: 4 },
  { grade: 'C+', point: 5 },
  { grade: 'C', point: 6 },
  { grade: 'D', point: 7 },
  { grade: 'E', point: 8 },
  { grade: 'G', point: 9 },
]

// Six subjects to start with, which is what most candidates sit before the
// electives are added.
const DEFAULT_GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'C+']
const MAX_SUBJECTS = 12

const TIMER_KEY = 'sms-pomodoro'
const EXAM_KEY = 'sms-exam-date'

function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private mode: the tool still works for this visit.
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function clock(total) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function isoDate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

// The next 1 December, which is when the written papers usually start. Only a
// starting point — the date field is the source of truth.
function defaultExamDate() {
  const now = new Date()
  const thisYear = new Date(now.getFullYear(), 11, 1)
  const start = now < thisYear ? thisYear : new Date(now.getFullYear() + 1, 11, 1)
  return isoDate(start)
}

function Pomodoro() {
  const [preset, setPreset] = useState(PRESETS[0])
  const [mode, setMode] = useState('focus')
  const [left, setLeft] = useState(PRESETS[0].focus * 60)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const [rounds, setRounds] = useState(() => {
    const stored = readStored(TIMER_KEY, { date: '', count: 0 })
    return stored.date === todayKey() ? stored : { date: todayKey(), count: 0 }
  })

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!running || left > 0) return

    if (mode === 'focus') {
      const done = rounds.date === todayKey() ? rounds.count + 1 : 1
      const next = { date: todayKey(), count: done }
      setRounds(next)
      writeStored(TIMER_KEY, next)
      setMode('rest')
      setLeft(preset.rest * 60)
      setStatus(`Block done — ${done} today. Take ${preset.rest} minutes: stand up and look out a window.`)
    } else {
      setMode('focus')
      setLeft(preset.focus * 60)
      setStatus('Break over. Back to the chapter.')
    }
  }, [left, mode, preset, rounds, running])

  function choosePreset(next) {
    setPreset(next)
    setMode('focus')
    setLeft(next.focus * 60)
    setRunning(false)
    setStatus('')
  }

  function toggleMode(next) {
    setMode(next)
    setLeft((next === 'focus' ? preset.focus : preset.rest) * 60)
    setRunning(false)
    setStatus('')
  }

  function reset() {
    setRunning(false)
    setLeft((mode === 'focus' ? preset.focus : preset.rest) * 60)
    setStatus('Timer reset.')
  }

  const isFocus = mode === 'focus'

  return (
    <section className="rounded-[18px] border-2 border-graphite bg-paper p-6 shadow-note dark:border-paper/25 dark:bg-surface-dark lg:p-8">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-pink text-graphite dark:border-paper/25">
          <Timer className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
            {COPY.timerTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-graphite-soft dark:text-paper/60">{COPY.timerLead}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center">
        <div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choosePreset(item)}
                aria-pressed={preset.id === item.id}
                className={[
                  'tap inline-flex h-9 items-center rounded-full border-2 border-graphite px-3 font-print text-[14px] leading-none transition-colors dark:border-paper/25',
                  preset.id === item.id
                    ? 'bg-highlight-blue text-graphite'
                    : 'bg-paper text-graphite/75 hover:bg-highlight-blue/40 dark:bg-transparent dark:text-paper/70',
                ].join(' ')}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-serif text-[5.4rem] font-bold leading-none tracking-[-0.03em] text-graphite dark:text-paper">
              {clock(left)}
            </span>
            <span className="mb-3 font-print text-[13px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
              {isFocus ? 'focus' : 'break'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="tap inline-flex h-11 items-center gap-2 rounded-xl border-2 border-graphite bg-highlight-yellow px-5 font-print text-[16px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5 dark:border-paper/25"
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? 'Pause' : left === 0 ? 'Restart' : 'Start'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="tap inline-flex h-11 items-center gap-2 rounded-xl border-2 border-graphite bg-paper px-4 font-print text-[16px] leading-none text-graphite transition-colors hover:bg-highlight-blue/40 dark:border-paper/25 dark:bg-transparent dark:text-paper"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
            <div className="flex items-center gap-1">
              {['focus', 'rest'].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleMode(value)}
                  className={[
                    'tap inline-flex h-9 items-center rounded-lg px-2.5 font-print text-[14px] leading-none',
                    mode === value
                      ? 'text-graphite underline decoration-doodle-red decoration-2 underline-offset-4 dark:text-paper'
                      : 'text-graphite-muted hover:text-graphite dark:text-paper/45 dark:hover:text-paper',
                  ].join(' ')}
                >
                  {value === 'focus' ? 'Focus' : 'Break'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border-2 border-graphite/25 bg-paper-warm/40 p-4 dark:border-paper/15 dark:bg-white/[0.03]">
          <div className="font-print text-[13px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            Blocks today
          </div>
          <div className="mt-1 font-serif text-5xl font-bold leading-none text-graphite dark:text-paper">
            {rounds.count}
          </div>
          <p className="mt-3 text-[13px] leading-6 text-graphite-soft dark:text-paper/55">
            {rounds.count === 0
              ? 'One block is 25 minutes. Start it, then leave the phone face down.'
              : 'Every finished block counts here until midnight.'}
          </p>
          <p className="mt-3 text-[12px] leading-5 text-graphite-muted dark:text-paper/40">{COPY.storedNote}</p>
        </div>
      </div>

      <p role="status" className="mt-5 min-h-5 text-[13px] leading-6 text-graphite-soft dark:text-paper/60">
        {status}
      </p>
    </section>
  )
}

function ExamCountdown() {
  const [date, setDate] = useState(() => readStored(EXAM_KEY, defaultExamDate()))

  function update(value) {
    setDate(value)
    writeStored(EXAM_KEY, value)
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = date ? new Date(`${date}T00:00:00`) : null
  const days = target ? Math.round((target - today) / 86400000) : null

  return (
    <section className="rounded-[18px] border-2 border-graphite bg-paper p-6 shadow-note dark:border-paper/25 dark:bg-surface-dark">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-green text-graphite dark:border-paper/25">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
            {COPY.countdownTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-graphite-soft dark:text-paper/60">{COPY.countdownLead}</p>
        </div>
      </div>

      <label className="mt-5 block font-print text-[13px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
        First paper
        <input
          type="date"
          value={date}
          onChange={(event) => update(event.target.value)}
          className="mt-2 block h-11 w-full rounded-lg border-2 border-graphite bg-paper px-3 font-print text-[15px] normal-case tracking-normal text-graphite focus:outline-none focus-visible:ring-2 focus-visible:ring-school dark:border-paper/25 dark:bg-transparent dark:text-paper"
        />
      </label>

      {days === null ? (
        <p className="mt-5 text-sm text-graphite-soft dark:text-paper/55">Pick a date to start counting.</p>
      ) : days < 0 ? (
        <p className="mt-5 text-sm text-graphite-soft dark:text-paper/55">That date has passed — set the next paper.</p>
      ) : (
        <div className="mt-5 flex items-end gap-3">
          <span className="font-serif text-[4.2rem] font-bold leading-none tracking-[-0.03em] text-graphite dark:text-paper">
            {days}
          </span>
          <span className="mb-2 font-print text-[14px] text-graphite-muted dark:text-paper/50">
            {days === 0 ? 'paper today' : days === 1 ? 'day to go' : 'days to go'}
          </span>
        </div>
      )}
      {days > 0 && (
        <p className="mt-1 font-print text-[13px] text-graphite-muted dark:text-paper/45">
          about {Math.max(1, Math.round(days / 7))} {Math.max(1, Math.round(days / 7)) === 1 ? 'week' : 'weeks'}
        </p>
      )}
    </section>
  )
}

function PngCalculator() {
  const [grades, setGrades] = useState(DEFAULT_GRADES)

  const points = grades.map(
    (grade) => GRADE_POINTS.find((item) => item.grade === grade)?.point ?? 0,
  )
  const png = points.reduce((sum, point) => sum + point, 0) / points.length

  function setGrade(index, value) {
    setGrades((list) => list.map((grade, position) => (position === index ? value : grade)))
  }

  return (
    <section className="rounded-[18px] border-2 border-graphite bg-paper p-6 shadow-note dark:border-paper/25 dark:bg-surface-dark">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-orange text-graphite dark:border-paper/25">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
            {COPY.pngTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-graphite-soft dark:text-paper/60">{COPY.pngLead}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {grades.map((grade, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-right font-print text-[13px] text-graphite-muted dark:text-paper/40">
              {index + 1}
            </span>
            <select
              value={grade}
              onChange={(event) => setGrade(index, event.target.value)}
              aria-label={`Subject ${index + 1} grade`}
              className="h-10 w-full min-w-0 rounded-lg border-2 border-graphite bg-paper px-2 font-print text-[15px] text-graphite focus:outline-none focus-visible:ring-2 focus-visible:ring-school dark:border-paper/25 dark:bg-transparent dark:text-paper"
            >
              {GRADE_POINTS.map((item) => (
                <option key={item.grade} value={item.grade}>
                  {item.grade} · {item.point}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setGrades((list) => list.filter((_, position) => position !== index))}
              disabled={grades.length === 1}
              aria-label={`Remove subject ${index + 1}`}
              className="tap grid h-10 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite/30 text-graphite-muted transition-colors hover:border-doodle-red hover:text-doodle-red disabled:opacity-40 dark:border-paper/20 dark:text-paper/50"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setGrades((list) => [...list, 'A-'])}
        disabled={grades.length >= MAX_SUBJECTS}
        className="tap mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border-2 border-dashed border-graphite/40 px-3 font-print text-[14px] leading-none text-graphite transition-colors hover:border-graphite hover:bg-highlight-yellow/40 disabled:opacity-40 dark:border-paper/25 dark:text-paper"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add subject
      </button>

      <div className="mt-5 flex items-end gap-3 rounded-xl border-2 border-graphite/25 bg-paper-warm/40 p-4 dark:border-paper/15 dark:bg-white/[0.03]">
        <div>
          <div className="font-print text-[12px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            PNG over {grades.length} {grades.length === 1 ? 'subject' : 'subjects'}
          </div>
          <div className="mt-1 font-serif text-5xl font-bold leading-none tracking-[-0.02em] text-graphite dark:text-paper">
            {png.toFixed(2)}
          </div>
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-5 text-graphite-muted dark:text-paper/40">
        Lower is better — 0.00 is every subject at A+. Only the subjects above are counted.
      </p>
    </section>
  )
}

export default function Tools() {
  return (
    <div className="page-in">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero relative">
          <PageDoodles />
          <SectionLabel>{COPY.overline}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {COPY.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
        </div>
      </header>

      <div className="page-container page-pad">
        <div className="grid gap-6">
          <Pomodoro />
          <div className="grid gap-6 lg:grid-cols-2">
            <ExamCountdown />
            <PngCalculator />
          </div>
        </div>
      </div>
    </div>
  )
}
