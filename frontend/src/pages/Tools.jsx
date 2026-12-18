import { useEffect, useRef, useState } from 'react'
import {
  CalendarPlus,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import { PageDoodles } from '../components/ui/doodles'
import TodoList from '../components/TodoList'

// Three desk tools that need no account, no network and no data of their own:
// the timer state, the exam date and the last marks all live in this browser.

const COPY = {
  overline: 'Study tools',
  title: 'Tools for the desk.',
  lead: 'Keep a timer on the desk, count down to your first paper and work out your PNG from the grades you expect. Everything runs in this browser, nothing needs an account.',
  timerTitle: 'Pomodoro timer',
  timerLead: 'One block of focus, then a short break. Repeat until the chapter is done.',
  countdownTitle: 'Exam countdown',
  countdownLead: 'Set the first paper date and keep the number where you can see it.',
  plannerTitle: 'Study planner',
  plannerLead: 'Put a task on a day, give it a colour, tick it off when it is done. Arrow keys move around the month.',
  todoTitle: 'To-do list',
  todoLead: 'What you mean to get through, in the order you wrote it. Tick a task off when it is done, or add the next one.',
  pngTitle: 'PNG calculator',
  pngLead: 'Pick a grade for each subject to see your Purata Nilai Gred, the average SPM reports.',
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
const PLANNER_KEY = 'sms-planner'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// One colour per kind of task. The class names are spelled out in full so
// Tailwind keeps them in the build.
const PLANNER_COLOURS = [
  { id: 'red', label: 'Red', dot: 'bg-doodle-red', border: 'border-doodle-red', soft: 'bg-doodle-red/20', text: 'text-doodle-red' },
  { id: 'orange', label: 'Orange', dot: 'bg-doodle-orange', border: 'border-doodle-orange', soft: 'bg-doodle-orange/20', text: 'text-doodle-orange' },
  { id: 'green', label: 'Green', dot: 'bg-doodle-green', border: 'border-doodle-green', soft: 'bg-doodle-green/20', text: 'text-doodle-green' },
  { id: 'blue', label: 'Blue', dot: 'bg-doodle-blue', border: 'border-doodle-blue', soft: 'bg-doodle-blue/20', text: 'text-doodle-blue' },
  { id: 'purple', label: 'Purple', dot: 'bg-doodle-purple', border: 'border-doodle-purple', soft: 'bg-doodle-purple/20', text: 'text-doodle-purple' },
]

function colourOf(id) {
  return PLANNER_COLOURS.find((item) => item.id === id) ?? PLANNER_COLOURS[0]
}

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
      setStatus(`Block done. ${done} today. Take ${preset.rest} minutes: stand up and look out a window.`)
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
          <p className="mt-2 text-base leading-6 text-graphite-soft dark:text-paper/60">{COPY.timerLead}</p>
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
                  'tap inline-flex h-9 items-center rounded-full border-2 border-graphite px-3 font-print text-[16.5px] leading-none transition-colors dark:border-paper/25',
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
            <span className="mb-3 font-print text-[15.5px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
              {isFocus ? 'focus' : 'break'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="tap inline-flex h-11 items-center gap-2 rounded-xl border-2 border-graphite bg-highlight-yellow px-5 font-print text-[18px] leading-none text-graphite shadow-note transition-transform hover:-translate-y-0.5 dark:border-paper/25"
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? 'Pause' : left === 0 ? 'Restart' : 'Start'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="tap inline-flex h-11 items-center gap-2 rounded-xl border-2 border-graphite bg-paper px-4 font-print text-[18px] leading-none text-graphite transition-colors hover:bg-highlight-blue/40 dark:border-paper/25 dark:bg-transparent dark:text-paper"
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
                    'tap inline-flex h-9 items-center rounded-lg px-2.5 font-print text-[16.5px] leading-none',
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
          <div className="font-print text-[15.5px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            Blocks today
          </div>
          <div className="mt-1 font-serif text-5xl font-bold leading-none text-graphite dark:text-paper">
            {rounds.count}
          </div>
          <p className="mt-3 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/55">
            {rounds.count === 0
              ? 'One block is 25 minutes. Start it, then leave the phone face down.'
              : 'Every finished block counts here until midnight.'}
          </p>
          <p className="mt-3 text-[14.5px] leading-5 text-graphite-muted dark:text-paper/40">{COPY.storedNote}</p>
        </div>
      </div>

      <p role="status" className="mt-5 min-h-5 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/60">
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
          <p className="mt-2 text-base leading-6 text-graphite-soft dark:text-paper/60">{COPY.countdownLead}</p>
        </div>
      </div>

      <label className="mt-5 block font-print text-[15.5px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
        First paper
        <input
          type="date"
          value={date}
          onChange={(event) => update(event.target.value)}
          className="mt-2 block h-11 w-full rounded-lg border-2 border-graphite bg-paper px-3 font-print text-[17.5px] normal-case tracking-normal text-graphite focus:outline-none focus-visible:ring-2 focus-visible:ring-school dark:border-paper/25 dark:bg-transparent dark:text-paper"
        />
      </label>

      {days === null ? (
        <p className="mt-5 text-base text-graphite-soft dark:text-paper/55">Pick a date to start counting.</p>
      ) : days < 0 ? (
        <p className="mt-5 text-base text-graphite-soft dark:text-paper/55">That date has passed. Set the next paper.</p>
      ) : (
        <div className="mt-5 flex items-end gap-3">
          <span className="font-serif text-[4.2rem] font-bold leading-none tracking-[-0.03em] text-graphite dark:text-paper">
            {days}
          </span>
          <span className="mb-2 font-print text-[16.5px] text-graphite-muted dark:text-paper/50">
            {days === 0 ? 'paper today' : days === 1 ? 'day to go' : 'days to go'}
          </span>
        </div>
      )}
      {days > 0 && (
        <p className="mt-1 font-print text-[15.5px] text-graphite-muted dark:text-paper/45">
          about {Math.max(1, Math.round(days / 7))} {Math.max(1, Math.round(days / 7)) === 1 ? 'week' : 'weeks'}
        </p>
      )}
    </section>
  )
}

function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function Planner() {
  const today = new Date()
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(() => dayKey(today))
  const [tasks, setTasks] = useState(() => readStored(PLANNER_KEY, {}))
  const [draft, setDraft] = useState('')
  const [colour, setColour] = useState('red')
  const gridRef = useRef(null)
  const moveFocus = useRef(false)

  // Arrow keys walk the month (left/right by a day, up/down by a week), rolling
  // into the next or previous month when they cross the edge.
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    gridRef.current?.querySelector(`[data-day="${selected}"]`)?.focus()
  }, [selected, cursor])

  function onGridKeyDown(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!step) return
    event.preventDefault()
    const current = new Date(`${selected}T00:00:00`)
    const next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + step)
    moveFocus.current = true
    setSelected(dayKey(next))
    if (next.getMonth() !== cursor.getMonth() || next.getFullYear() !== cursor.getFullYear()) {
      setCursor(new Date(next.getFullYear(), next.getMonth(), 1))
    }
  }

  function save(next) {
    setTasks(next)
    writeStored(PLANNER_KEY, next)
  }

  // Move the cursor a month at a time and carry the chosen day with it, so the
  // task panel never talks about a day that is off screen.
  function shiftMonth(step) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + step, 1)
    const daysInNext = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
    const current = new Date(`${selected}T00:00:00`)
    const sameMonth =
      current.getFullYear() === next.getFullYear() && current.getMonth() === next.getMonth()
    setCursor(next)
    if (!sameMonth) {
      setSelected(dayKey(new Date(next.getFullYear(), next.getMonth(), Math.min(current.getDate(), daysInNext))))
    }
  }

  function addTask(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    const list = tasks[selected] ?? []
    save({
      ...tasks,
      [selected]: [...list, { id: `${Date.now()}-${list.length}`, text, done: false, colour }],
    })
    setDraft('')
  }

  function toggleTask(id) {
    const list = (tasks[selected] ?? []).map((task) =>
      task.id === id ? { ...task, done: !task.done } : task,
    )
    save({ ...tasks, [selected]: list })
  }

  function removeTask(id) {
    const list = (tasks[selected] ?? []).filter((task) => task.id !== id)
    save({ ...tasks, [selected]: list })
  }

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()
  const monthLabel = cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const todayIso = dayKey(today)
  const selectedDate = new Date(`${selected}T00:00:00`)
  const selectedLabel = selectedDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const dayTasks = tasks[selected] ?? []

  return (
    <section className="rounded-[18px] border-2 border-graphite bg-paper p-6 shadow-note dark:border-paper/25 dark:bg-surface-dark lg:p-8">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-blue text-graphite dark:border-paper/25">
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
            {COPY.plannerTitle}
          </h2>
          <p className="mt-2 text-base leading-6 text-graphite-soft dark:text-paper/60">{COPY.plannerLead}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="tap grid h-9 w-9 place-items-center rounded-lg border-2 border-graphite/30 text-graphite transition-colors hover:border-graphite hover:bg-highlight-yellow/40 dark:border-paper/20 dark:text-paper"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="tap grid h-9 w-9 place-items-center rounded-lg border-2 border-graphite/30 text-graphite transition-colors hover:border-graphite hover:bg-highlight-yellow/40 dark:border-paper/20 dark:text-paper"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={gridRef}
            role="group"
            aria-label={`${monthLabel} calendar`}
            onKeyDown={onGridKeyDown}
            className="mt-3 grid grid-cols-7 gap-1"
          >
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-1 text-center font-print text-[13.5px] uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40"
              >
                {day}
              </div>
            ))}
            {Array.from({ length: startOffset }).map((_, index) => (
              <div key={`lead-${index}`} className="h-11 sm:h-14" aria-hidden="true" />
            ))}
            {Array.from({ length: dayCount }).map((_, index) => {
              const day = index + 1
              const key = dayKey(new Date(year, month, day))
              const count = (tasks[key] ?? []).length
              const dayColours = [...new Set((tasks[key] ?? []).map((task) => task.colour ?? 'red'))].slice(0, 3)
              const isSelected = key === selected
              const isToday = key === todayIso
              return (
                <button
                  key={key}
                  type="button"
                  data-day={key}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelected(key)}
                  aria-pressed={isSelected}
                  aria-label={`${day} ${monthLabel}${count ? `, ${count} task${count === 1 ? '' : 's'}` : ''}`}
                  className={[
                    'tap relative grid h-11 place-items-center rounded-lg border-2 font-print text-[17.5px] leading-none transition-colors sm:h-14',
                    isSelected
                      ? 'border-graphite bg-highlight-yellow text-graphite dark:border-paper/60'
                      : 'border-transparent text-graphite/80 hover:border-graphite/25 hover:bg-highlight-yellow/25 dark:text-paper/70',
                    !isSelected && isToday ? 'border-dashed border-graphite/40' : '',
                  ].join(' ')}
                >
                  {day}
                  {dayColours.length > 0 && (
                    <span aria-hidden="true" className="absolute bottom-1.5 flex gap-0.5">
                      {dayColours.map((id) => (
                        <span key={id} className={`h-1.5 w-1.5 rounded-full ${colourOf(id).dot}`} />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const now = new Date()
              setCursor(new Date(now.getFullYear(), now.getMonth(), 1))
              setSelected(dayKey(now))
            }}
            className="tap mt-3 inline-flex h-8 items-center rounded-lg px-2 font-print text-[16.5px] text-graphite-muted underline decoration-graphite/30 underline-offset-4 transition-colors hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
          >
            Jump to today
          </button>
        </div>

        <div className="flex flex-col">
          <h3 className="font-print text-[15.5px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            {selectedLabel}
          </h3>

          <form onSubmit={addTask} className="mt-2 flex gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="What are you doing?"
              aria-label="New task"
              maxLength={120}
              className="h-10 w-full min-w-0 rounded-lg border-2 border-graphite bg-paper px-3 font-print text-[17.5px] text-graphite placeholder:text-graphite/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-school dark:border-paper/25 dark:bg-transparent dark:text-paper dark:placeholder:text-paper/35"
            />
            <button
              type="submit"
              aria-label="Add task"
              className="tap grid h-10 w-10 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-yellow text-graphite transition-transform hover:-translate-y-0.5 dark:border-paper/25"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-2 flex items-center gap-1.5" role="group" aria-label="Task colour">
            {PLANNER_COLOURS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setColour(item.id)}
                aria-pressed={colour === item.id}
                aria-label={`${item.label} tasks`}
                className={[
                  'tap grid h-7 w-7 place-items-center rounded-full border-2 transition-colors',
                  colour === item.id
                    ? 'border-graphite dark:border-paper/70'
                    : 'border-transparent hover:border-graphite/30',
                ].join(' ')}
              >
                <span className={`h-4 w-4 rounded-full ${item.dot}`} aria-hidden="true" />
              </button>
            ))}
            <span className="ml-1 font-print text-[14.5px] text-graphite-muted dark:text-paper/40">
              colour
            </span>
          </div>

          {dayTasks.length === 0 ? (
            <p className="mt-4 text-[15.5px] leading-6 text-graphite-soft dark:text-paper/55">
              Nothing planned. Two chapters and a practice set is a good day.
            </p>
          ) : (
            <ul className="mt-3 grid gap-1.5">
              {dayTasks.map((task) => (
                <li key={task.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-pressed={task.done}
                    aria-label={task.done ? 'Mark as not done' : 'Mark as done'}
                    className={[
                      'tap mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors',
                      colourOf(task.colour).border,
                      task.done
                        ? `${colourOf(task.colour).soft} ${colourOf(task.colour).text}`
                        : 'text-transparent hover:opacity-70',
                    ].join(' ')}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span
                    className={[
                      'min-w-0 flex-1 break-words font-print text-[17.5px] leading-6',
                      task.done
                        ? 'text-graphite/45 line-through dark:text-paper/35'
                        : 'text-graphite dark:text-paper',
                    ].join(' ')}
                  >
                    {task.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeTask(task.id)}
                    aria-label={`Delete ${task.text}`}
                    className="tap mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-graphite-muted transition-colors hover:text-doodle-red dark:text-paper/40"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

// First thing on the page, because it is the first thing a study session needs.
function ToDoSection() {
  return (
    <section className="rounded-[18px] border-2 border-graphite bg-paper p-6 shadow-note dark:border-paper/25 dark:bg-surface-dark">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite bg-highlight-green text-graphite dark:border-paper/25">
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-hand text-2xl font-bold leading-none text-graphite dark:text-paper">
            {COPY.todoTitle}
          </h2>
          <p className="mt-2 text-base leading-6 text-graphite-soft dark:text-paper/60">{COPY.todoLead}</p>
        </div>
      </div>

      <TodoList tone="page" className="mt-5" />

      <p className="mt-3 text-[14.5px] leading-5 text-graphite-muted dark:text-paper/40">
        The same list as the landing page. {COPY.storedNote}
      </p>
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
          <p className="mt-2 text-base leading-6 text-graphite-soft dark:text-paper/60">{COPY.pngLead}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {grades.map((grade, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-right font-print text-[15.5px] text-graphite-muted dark:text-paper/40">
              {index + 1}
            </span>
            <select
              value={grade}
              onChange={(event) => setGrade(index, event.target.value)}
              aria-label={`Subject ${index + 1} grade`}
              className="h-10 w-full min-w-0 rounded-lg border-2 border-graphite bg-paper px-2 font-print text-[17.5px] text-graphite focus:outline-none focus-visible:ring-2 focus-visible:ring-school dark:border-paper/25 dark:bg-transparent dark:text-paper"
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
        className="tap mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border-2 border-dashed border-graphite/40 px-3 font-print text-[16.5px] leading-none text-graphite transition-colors hover:border-graphite hover:bg-highlight-yellow/40 disabled:opacity-40 dark:border-paper/25 dark:text-paper"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add subject
      </button>

      <div className="mt-5 flex items-end gap-3 rounded-xl border-2 border-graphite/25 bg-paper-warm/40 p-4 dark:border-paper/15 dark:bg-white/[0.03]">
        <div>
          <div className="font-print text-[14.5px] uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/45">
            PNG over {grades.length} {grades.length === 1 ? 'subject' : 'subjects'}
          </div>
          <div className="mt-1 font-serif text-5xl font-bold leading-none tracking-[-0.02em] text-graphite dark:text-paper">
            {png.toFixed(2)}
          </div>
        </div>
      </div>

      <p className="mt-3 text-[14.5px] leading-5 text-graphite-muted dark:text-paper/40">
        Lower is better: 0.00 is every subject at A+. Only the subjects above are counted.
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
          <p className="mt-3 max-w-2xl text-base leading-7 text-graphite-soft dark:text-paper/60">{COPY.lead}</p>
        </div>
      </header>

      <div className="page-container page-pad">
        <div className="grid gap-6">
          <ToDoSection />
          <Pomodoro />
          <div className="grid gap-6 lg:grid-cols-2">
            <ExamCountdown />
            <PngCalculator />
          </div>
          <Planner />
        </div>
      </div>
    </div>
  )
}
