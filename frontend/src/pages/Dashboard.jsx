import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, reducedMotion } from '../lib/motion'
import { BookOpen, Briefcase, CalendarClock, CalendarDays, CalendarRange, ClipboardList, FileText, Flame, GraduationCap, Heart, LayoutGrid, Library, ListTodo, Share2, Timer } from 'lucide-react'
import StoryShare from '../components/streak/story-share'
import TodayOrb from '../components/three/TodayOrb'
import WeekDots from '../components/ui/week-dots'
import TodoList from '../components/TodoList'
import ToolCard from '../components/tools/ToolCard'
import AssignmentTracker from '../components/tools/AssignmentTracker'
import DeskCalendar from '../components/tools/DeskCalendar'
import Pomodoro from '../components/tools/Pomodoro'
import ExamCountdown from '../components/tools/ExamCountdown'
import PngCalculator from '../components/tools/PngCalculator'
import { NotesProgress, PapersProgress } from '../components/tools/StudyProgress'
import TileBoard, { BOARD_ANIMATE, useWide } from '../components/tools/TileBoard'
import ToolDock from '../components/tools/ToolDock'
import ToolsDrawer from '../components/tools/ToolsDrawer'
import LayoutPicker from '../components/tools/LayoutPicker'
import { SavedTile, TodayStrip, useSuggestions } from '../components/tools/StudyLoop'
import NextUp from '../components/tools/NextUp'
import SetupSheet, { SubjectPicker, clearSetupDraft } from '../components/tools/SetupSheet'
import DayEditor, { useTimetable } from '../components/tools/DayEditor'
import { EXAM_KEY, readStored, useStoredState, writeStored } from '../components/tools/storage'
import { isJanuary, januaryName, januaryPaper, withJanuary } from '../lib/january'
import { DEADLINES_KEY, EXAM_ID, cleanDeadlines, defaultExamDate, fromOldExamDate, deadlineName, nextDeadline, withExamDate } from '../lib/deadlines'
import { dayKey, newAssignment, summarize, todayGoal, toggleDone } from '../lib/assignments'
import { usePlan } from '../lib/plan'
import { hasSavedStudy, saveSetup, useSetup } from '../lib/setup'
import { firstWeek } from '../lib/first-week'
import { EXAM_MARKS_KEY, cleanMarks } from '../lib/exam-marks'
import { TIMETABLE_KEY } from '../lib/timetable'
import { chaptersOf, untouchedPapers } from '../lib/shelf'
import { nextAction } from '../lib/study-loop'
import { BLOCKS_EVENT, focusOnTask, useClock } from '../lib/clock'
import { TIMER_KEY } from '../lib/timer'
import { useShownPlan } from '../lib/task-title'
import { usePaperName } from '../components/trials/paper-tile'
import { useAccount } from '../lib/account'
import { DEFAULT_LAYOUT, LAYOUT_KEY, cleanLayout, isDefaultLayout, setClosed, setHidden } from '../lib/dashboard-layout'
import { COLS } from '../lib/tile-grid'
import { recentOf, streakOf, useStudyDays, weekOf } from '../lib/streak'
import { FORMS, SUBJECTS, formLabel } from '../content/subjects'
import { dateLocale, useT } from '../lib/i18n'

// The dashboard: the way into the notes and past papers with how far each has
// got, what is due, what is planned and a timer. Every tile can be moved and
// minimized, and the tools needed only now and then are small icons. Nothing
// needs an account; every piece is saved in this browser. /tools, its old
// address, redirects here.

const SUBJECT_NAMES = [...new Set(SUBJECTS.filter((item) => item.active).map((item) => item.name.en))].sort()

// Today's date. A page left open past midnight, or woken up the next morning,
// moves on to the new day.
function useToday() {
  const [today, setToday] = useState(() => dayKey(new Date()))
  useEffect(() => {
    const check = () => setToday(dayKey(new Date()))
    const id = setInterval(check, 30000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

// The day at a glance: the one thing to do now, today's plan as a bubble, the
// week as seven days and the closest deadline as a number. On a phone the next
// thing takes the full width, with the other three side by side under it, each a
// button into the part of the page it sums up.
function Glance({ goal, next, today, deadline, onStart, onPlan, onExam }) {
  const { t } = useT()
  const { user } = useAccount()
  const days = useStudyDays(user?.id)
  const streak = streakOf(days, today)
  const { current } = streak
  const [sharing, setSharing] = useState(null)
  const percent = goal.total ? (goal.done / goal.total) * 100 : 0
  const share = () => setSharing({ ...streak, week: recentOf(days, today) })
  const cell = 'tap flex min-w-0 flex-col items-center justify-center gap-1.5 px-1.5 py-3 text-center lg:hidden'
  const caption = 'w-full truncate font-print text-[15px] leading-4 text-graphite-soft dark:text-paper/65'
  // One jelly bubble, in whichever row is showing: WebGL contexts are scarce.
  const wide = useWide()
  const ringFor = (big) =>
    big === wide ? (
      <TodayOrb percent={percent} size={big ? 96 : 64} label={t('dash_todayGoal', goal)}>
        <span className="text-[1.45rem] lg:text-[2rem]">
          {goal.done}/{goal.total}
        </span>
      </TodayOrb>
    ) : (
      <span className="block h-[64px] w-[64px]" />
    )
  const flame = (
    <Flame
      data-flame={current > 0 || undefined}
      className={`h-8 w-8 origin-bottom lg:h-9 lg:w-9 ${current > 0 ? 'fill-highlight-orange text-graphite dark:text-paper' : 'text-graphite/35 dark:text-paper/35'}`}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  )
  const deadlineText = deadline
    ? t(deadline.days === 1 ? 'deadline_dayTo' : 'deadline_daysTo', { name: deadline.title })
    : t('dash_setExam')

  const glanceRef = useRef(null)
  // A lit streak flame flickers: a slow, uneven sway from its base.
  useGSAP(
    () => {
      if (reducedMotion() || !(current > 0)) return
      gsap.to('[data-flame]', {
        keyframes: { scaleY: [1, 1.12, 0.96, 1.06, 1], rotation: [0, -4, 3, -2, 0], skewX: [0, 3, -2, 1, 0] },
        duration: 2.4,
        ease: 'sine.inOut',
        repeat: -1,
      })
    },
    { scope: glanceRef, dependencies: [current > 0], revertOnUpdate: true },
  )

  return (
    <section
      ref={glanceRef}
      data-pop
      aria-label={t('dash_glance')}
      className="sheet mt-5 grid grid-cols-3 md:mt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,0.7fr)] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1.1fr)_minmax(0,0.75fr)] lg:divide-x-2 lg:divide-graphite/15 lg:dark:divide-paper/15"
    >
      <div className="col-span-full flex min-w-0 items-center gap-5 border-b-2 border-graphite/15 p-4 dark:border-paper/15 lg:col-span-1 lg:border-b-0 lg:p-5">
        <NextUp next={next} today={today} allDone={goal.total > 0 && goal.done === goal.total} onStart={onStart} />
        <span className="shrink-0 max-lg:hidden">{ringFor(true)}</span>
      </div>

      {/* Phone: three small buttons */}
      <button type="button" onClick={onPlan} className={`${cell} rounded-bl-[16px]`} data-testid="glance-today-phone">
        {ringFor(false)}
        <span className={caption}>{t('plan_today')}</span>
      </button>
      <button
        type="button"
        onClick={current > 0 ? share : undefined}
        aria-label={current > 0 ? `${current} ${t(current === 1 ? 'streak_day' : 'streak_days')}. ${t('story_open')}` : undefined}
        className={`${cell} border-l-2 border-graphite/15 dark:border-paper/15`}
      >
        <span className="flex h-[60px] items-center gap-0.5">
          {flame}
          <span className={`px-0.5 font-hand font-bold leading-none tabular-nums text-graphite dark:text-paper ${current > 99 ? 'text-[1.9rem]' : 'text-[2.4rem]'}`}>{current}</span>
        </span>
        <span className={caption}>{t('glance_streak')}</span>
      </button>
      <button type="button" onClick={onExam} className={`${cell} rounded-br-[16px] border-l-2 border-graphite/15 dark:border-paper/15`}>
        <span className="flex h-[60px] items-center">
          {deadline ? (
            <span className="font-hand text-[2.6rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{deadline.days}</span>
          ) : (
            <CalendarClock className="h-9 w-9 text-graphite/50 dark:text-paper/50" strokeWidth={1.5} aria-hidden="true" />
          )}
        </span>
        <span className={`${caption} !whitespace-normal line-clamp-3 break-words`}>{deadlineText}</span>
      </button>

      {/* Computer: the week and the date in full */}
      <div className="flex items-center gap-4 p-4 max-lg:hidden sm:p-5">
        <div className="grid shrink-0 justify-items-center">
          {flame}
          <span className="font-hand text-[2rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{current}</span>
          <span className="sr-only">{t(current === 1 ? 'streak_day' : 'streak_days')}</span>
        </div>
        <WeekDots week={weekOf(days, today)} className="min-w-0 flex-1" />
        {current > 0 && (
          <button
            type="button"
            onClick={share}
            aria-label={t('story_open')}
            title={t('story_open')}
            data-testid="glance-share"
            className="tap grid h-10 w-10 shrink-0 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 hover:text-graphite dark:text-paper/55 dark:hover:bg-white/10 dark:hover:text-paper"
          >
            <Share2 className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onExam}
        data-testid="glance-exam"
        aria-haspopup="dialog"
        className="tap flex items-center gap-3 rounded-r-[16px] p-4 text-left hover:bg-highlight-yellow/20 max-lg:hidden dark:hover:bg-white/5 sm:p-5"
      >
        {deadline ? (
          <span className="font-hand text-[4rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper">{deadline.days}</span>
        ) : (
          <CalendarClock className="h-10 w-10 text-graphite/50 dark:text-paper/50" strokeWidth={1.5} aria-hidden="true" />
        )}
        <span className="min-w-0 break-words font-print text-[16px] leading-5 text-graphite-soft dark:text-paper/70">{deadlineText}</span>
      </button>
      {sharing && <StoryShare streak={sharing} onClose={() => setSharing(null)} />}
    </section>
  )
}

const TILE_LABELS = {
  notes: 'dash_notesTitle',
  papers: 'navPastPapers',
  assignments: 'dash_tabAssignments',
  timer: 'dash_tabTimer',
  calendar: 'dash_tabCalendar',
  todo: 'dash_tabList',
  saved: 'navSaved',
}
const TILE_ICONS = { notes: BookOpen, papers: FileText, assignments: ListTodo, timer: Timer, calendar: CalendarDays, todo: ClipboardList, saved: Heart }

// The home page's notebook list, as a tile: the same tasks, on the same lined
// page with its red margin. A line can move into the plan in one tap.
function QuickList({ onPlan }) {
  const { t } = useT()
  return (
    <ToolCard id="todo" icon={ClipboardList} tint="bg-highlight-pink" title={t('dash_tabList')}>
      <p className="mt-2 small-print">{t('flow_listHint')}</p>
      <div className="relative mt-3 overflow-hidden rounded-xl border-2 border-graphite/80 bg-[#FFFDF3] dark:border-paper/25">
        <span aria-hidden="true" className="absolute inset-y-0 left-[38px] w-px bg-[#F7A8A8]/80" />
        <div className="relative pb-3 pl-[50px] pr-2 pt-2">
          <TodoList onPlan={onPlan} />
        </div>
      </div>
    </ToolCard>
  )
}

// The subjects picked in the setup, to change later. Saved as they are tapped.
function MySubjects() {
  const { t, lang } = useT()
  const setup = useSetup()
  return (
    <ToolCard id="subjects" icon={Library} tint="bg-highlight-yellow" title={t('flow_mySubjects')}>
      <p className="mb-5 mt-3 small-print">{t('flow_mySubjectsHint')}</p>
      <div className="seg mb-5" role="group" aria-label={t('flow_setupForm')}>
        {FORMS.filter((form) => form.active).map(({ id }) => (
          <button key={id} type="button" className="tap" aria-pressed={setup.form === id} onClick={() => saveSetup({ form: id })}>
            {formLabel(id, lang)}
          </button>
        ))}
      </div>
      <SubjectPicker value={setup.subjects} onChange={(subjects) => saveSetup({ subjects })} />
    </ToolCard>
  )
}

// School, tuition and the rest of the week, to change later. It is drawn behind
// the plan in the week calendar.
function MyDay({ value, onChange, onSetup }) {
  const { t } = useT()
  return (
    <ToolCard id="timetable" icon={CalendarRange} tint="bg-highlight-blue" title={t('day_mine')}>
      <p className="mb-4 mt-3 small-print">{t('day_mineHint')}</p>
      <DayEditor value={value} onChange={onChange} />
      <button type="button" data-testid="plan-again" onClick={onSetup} className="tap btn btn-primary mt-5 max-sm:w-full">
        <CalendarRange className="h-4 w-4" aria-hidden="true" />
        {t('day_planWeek')}
      </button>
    </ToolCard>
  )
}

// On a phone or tablet the dashboard shows one part at a time, picked from a
// bar along the bottom of the screen where a thumb can reach it.
function BottomTabs({ order, active, overdue, onPick }) {
  const { t } = useT()
  const rowRef = useRef(null)
  const bubbleRef = useRef(null)
  const placed = useRef(false)
  // One yellow bubble sits behind the picked tab's icon and wobbles across to
  // the next one.
  useLayoutEffect(() => {
    const row = rowRef.current
    const chip = row?.querySelector(`[data-tab="${active}"] [data-chip]`)
    if (!chip || !row.offsetParent) return
    const x = chip.getBoundingClientRect().left - row.getBoundingClientRect().left
    const props = { x, y: chip.getBoundingClientRect().top - row.getBoundingClientRect().top }
    if (!placed.current || reducedMotion()) {
      gsap.set(bubbleRef.current, props)
      placed.current = true
      return
    }
    gsap
      .timeline()
      .to(bubbleRef.current, { ...props, duration: 0.55, ease: 'elastic.out(1, 0.65)' })
      .fromTo(bubbleRef.current, { scaleX: 1.35, scaleY: 0.8 }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' }, 0)
  }, [active, order])
  return (
    <nav
      aria-label={t('dash_sections')}
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-graphite/15 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-rule-dark dark:bg-paper-dark/95 lg:hidden print:hidden"
    >
      <div ref={rowRef} className="relative mx-auto grid max-w-xl px-1" style={{ gridTemplateColumns: `repeat(${order.length}, minmax(0, 1fr))` }}>
        <span ref={bubbleRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-8 w-12 rounded-full border-2 border-graphite/80 bg-highlight-yellow dark:border-paper/40" />
        {order.map((id) => {
          const Icon = TILE_ICONS[id]
          const on = active === id
          return (
            <button
              key={id}
              type="button"
              data-tab={id}
              onClick={() => onPick(id)}
              aria-current={on ? 'page' : undefined}
              className="tap group grid min-h-[62px] justify-items-center gap-0.5 pb-1.5 pt-2"
            >
              <span
                data-chip
                className={`relative grid h-8 w-12 place-items-center rounded-full transition-colors ${
                  on ? 'text-graphite' : 'text-graphite-muted dark:text-paper/55'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
                {id === 'assignments' && overdue > 0 && (
                  <span className="absolute -right-0.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-doodle-red px-1 font-print text-[12px] leading-none text-paper">
                    {overdue}
                  </span>
                )}
              </span>
              <span className={`max-w-full truncate px-0.5 font-print text-[12.5px] leading-4 ${on ? 'text-graphite dark:text-paper' : 'text-graphite-muted dark:text-paper/55'}`}>
                {t(TILE_LABELS[id])}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default function Dashboard() {
  const { t, lang } = useT()
  const today = useToday()
  const [plan, setAssignments] = usePlan()
  const assignments = useShownPlan(plan)
  const setup = useSetup()
  const paperName = usePaperName()
  const [timetable, setTimetable] = useTimetable()
  // Decided once per visit, so the questions do not vanish halfway through.
  const [maybeNew, setMaybeNew] = useState(() => !setup.done && !hasSavedStudy())
  // Or asked for, from an empty plan.
  const [askSetup, setAskSetup] = useState(false)
  const [welcome, setWelcome] = useState(0)
  // What "Plan until exam" added last, so it can be taken back.
  const [examAdded, setExamAdded] = useState(null)
  const [deadlines, setDeadlines] = useStoredState(
    DEADLINES_KEY,
    fromOldExamDate(readStored(EXAM_KEY, defaultExamDate()), t('deadline_spm')),
    cleanDeadlines,
  )
  const [rounds, setRounds] = useState(() => readStored(TIMER_KEY, null))
  useEffect(() => {
    const sync = () => setRounds(readStored(TIMER_KEY, null))
    window.addEventListener(BLOCKS_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(BLOCKS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const { focusId } = useClock()
  const [selectedDay, setSelectedDay] = useState(today)
  // The calendar follows a new day, unless another day was picked.
  const lastToday = useRef(today)
  useEffect(() => {
    const before = lastToday.current
    lastToday.current = today
    setSelectedDay((day) => (day === before ? today : day))
  }, [today])
  const wide = useWide()
  const [savedLayout, setLayout] = useStoredState(LAYOUT_KEY, DEFAULT_LAYOUT, cleanLayout)
  // Only a computer's board can be arranged. A phone shows every part in one
  // fixed order, whatever was saved.
  const layout = wide ? savedLayout : DEFAULT_LAYOUT
  // The layouts before this one, newest last, so a move that went wrong can be
  // taken back.
  const [earlier, setEarlier] = useState([])
  const changeLayout = useCallback(
    (next) => {
      const result = typeof next === 'function' ? next(layout) : next
      if (JSON.stringify(result) !== JSON.stringify(layout)) setEarlier((list) => [...list.slice(-19), layout])
      setLayout(result)
    },
    [layout, setLayout],
  )
  const [openTool, setOpenTool] = useState(null)
  // Which tool is open inside the Tools tab, if any.
  const [toolsPick, setToolsPick] = useState(null)
  const hidden = layout.hidden || []
  const parked = useRef({})
  const [active, setActive] = useState(() => layout.order[0])

  // The site footer and the timer bar make room for the tab bar on a phone.
  useEffect(() => {
    document.body.classList.add('has-tabbar')
    return () => document.body.classList.remove('has-tabbar')
  }, [])

  // The timer's floating bar asks for the timer tab.
  useEffect(() => {
    const onShow = (event) => showTile(event.detail)
    window.addEventListener('sms-show-tile', onShow)
    return () => window.removeEventListener('sms-show-tile', onShow)
  })

  // Jumping to a minimized tile opens it first. On a phone it becomes the one
  // shown, and the page goes back up to the top of it.
  function showTile(id, onBoard = false) {
    if (!onBoard && (layout.hidden || []).includes(id)) {
      setToolsPick(id)
      setOpenTool('tools')
      return
    }
    setActive(id)
    if (wide) setLayout((current) => (current.closed.includes(id) ? setClosed(current, id, false) : current))
    requestAnimationFrame(() => {
      const board = document.querySelector('[data-board]')
      const target = window.matchMedia('(min-width: 1024px)').matches ? document.getElementById(id) : board
      if (!target) return
      const top = target.getBoundingClientRect().top + window.scrollY - 84
      if (window.matchMedia('(min-width: 1024px)').matches || window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' })
    })
  }

  const blocksToday = rounds?.date === today ? rounds.count : 0
  const stats = useMemo(() => summarize(assignments, today), [assignments, today])
  const goal = useMemo(() => todayGoal(assignments, today), [assignments, today])
  // The site's own exam name follows the language wherever it is shown.
  const shownDeadlines = deadlines.map((item) => januaryName(deadlineName(item, t('deadline_spm')), t, lang))
  const deadline = nextDeadline(shownDeadlines, today)
  const { items: suggestions, paper: anyPaper, history, hide } = useSuggestions(today, deadline)
  const next = nextAction({ plan: assignments, today, suggestions, paper: anyPaper })
  const others = suggestions.filter((item) => item !== next.item).slice(0, 3)
  // Someone signed in on a new device has their history in the account.
  const settingUp = askSetup || (maybeNew && !history.loading && !history.rows.length)
  const focusItem = assignments.find((item) => item.id === focusId && !item.done) ?? null
  // Ticked off or deleted anywhere, it is let go of, so that bringing it back
  // does not link the timer again.
  useEffect(() => {
    if (focusId && !focusItem) focusOnTask(null)
  }, [focusId, focusItem])

  const toggleAssignment = useCallback(
    (id) => setAssignments((list) => list.map((item) => (item.id === id ? toggleDone(item, today) : item))),
    [setAssignments, today],
  )

  function startSetup() {
    setActive('assignments')
    setAskSetup(true)
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  function closeSetup() {
    clearSetupDraft()
    setMaybeNew(false)
    setAskSetup(false)
    // Keyboard and screen readers go on to what replaced the questions.
    requestAnimationFrame(() => document.querySelector('[data-testid="next-start"]')?.focus({ preventScroll: true }))
  }

  function finishSetup({ subjects: chosen, form, date, january, goal: aim, targets, timetable: week, assignments: work }) {
    // A paper in January comes before everything else in the first plan.
    const soon = january.map((id) => januaryPaper(id).subject).filter((name) => chosen.includes(name))
    const subjects = [...new Set([...soon, ...chosen])]
    const each = (list) => Object.fromEntries(subjects.map((name) => [name, list(name)]))
    const now = new Date()
    const tasks = firstWeek({
      subjects,
      today,
      nowMinute: now.getHours() * 60 + now.getMinutes(),
      timetable: week,
      goal: aim,
      assignments: work,
      plan: assignments,
      chapters: each((name) => chaptersOf(name, { form, lang })),
      papers: each((name) => untouchedPapers(name, {}, paperName)),
      practiseTitle: (chapter) => t('flow_practise', { chapter }),
      workTitle: (title) => t('setup_workOn', { title }),
    })
    setAssignments((list) => [...list, ...tasks.map((task) => newAssignment(task))])
    setTimetable(week)
    // The target grades are the ones in Analytics. One left empty is no target.
    const marks = cleanMarks(readStored(EXAM_MARKS_KEY, null))
    writeStored(EXAM_MARKS_KEY, cleanMarks({ ...marks, targets: { ...marks.targets, ...targets } }))
    setDeadlines((list) =>
      january.length
        ? withJanuary(list.filter((item) => item.id !== EXAM_ID), january, { t, lang })
        : withExamDate(list.filter((item) => !isJanuary(item)), date, t('deadline_spm')),
    )
    saveSetup({ done: true, subjects: chosen, form, goal: aim })
    setWelcome(tasks.length)
    closeSetup()
  }

  // A phone has room for the short date beside the tools.
  const shortDate = new Date().toLocaleDateString(dateLocale(lang), { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
  const dateLabel = new Date().toLocaleDateString(dateLocale(lang), { weekday: 'long', day: 'numeric', month: 'long' })

  // Only a timetable the student has seen is drawn in the calendar.
  const hasTimetable = readStored(TIMETABLE_KEY, null) != null
  const tiles = [
    { id: 'notes', node: <NotesProgress /> },
    { id: 'papers', node: <PapersProgress /> },
    { id: 'todo', node: <QuickList onPlan={(title) => setAssignments((list) => [...list, newAssignment({ title, due: today })])} /> },
    { id: 'saved', node: <SavedTile /> },
    {
      id: 'assignments',
      node: (
        <AssignmentTracker
          summary={t('dash_stillOpen', { n: stats.open })}
          items={assignments}
          setItems={setAssignments}
          today={today}
          subjects={SUBJECT_NAMES}
          focusId={focusItem?.id ?? null}
          onFocus={(id) => focusOnTask(assignments.find((item) => item.id === id))}
          onSetup={
            settingUp
              ? null
              : startSetup
          }
        />
      ),
    },
    {
      id: 'timer',
      // The timer is small on purpose; it has nothing more to show full size.
      fixed: true,
      node: <Pomodoro blocksToday={blocksToday} />,
    },
    {
      id: 'calendar',
      node: (
        <DeskCalendar
          summary={new Date().toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })}
          items={assignments}
          setItems={setAssignments}
          today={today}
          timetable={hasTimetable ? timetable : null}
          deadlines={shownDeadlines}
          selected={selectedDay}
          onSelect={setSelectedDay}
          onToggle={toggleAssignment}
        />
      ),
    },
  ].map((tile) => ({ ...tile, name: t(TILE_LABELS[tile.id]) }))

  const TILE_TINTS = { notes: 'bg-highlight-blue', papers: 'bg-highlight-pink', assignments: 'bg-highlight-yellow', timer: 'bg-highlight-pink', calendar: 'bg-highlight-green', todo: 'bg-highlight-pink', saved: 'bg-highlight-pink' }
  const drawerItems = [
    ...tiles
      .filter((tile) => hidden.includes(tile.id))
      .map((tile) => ({ ...tile, icon: TILE_ICONS[tile.id], tint: TILE_TINTS[tile.id], board: true })),
    { id: 'subjects', icon: Library, tint: 'bg-highlight-yellow', name: t('flow_mySubjects'), node: <MySubjects /> },
    { id: 'timetable', icon: CalendarRange, tint: 'bg-highlight-blue', name: t('day_mine'), node: <MyDay value={timetable} onChange={setTimetable} onSetup={() => {
      setOpenTool(null)
      setToolsPick(null)
      startSetup()
    }} /> },
    { id: 'png', icon: GraduationCap, tint: 'bg-highlight-orange', name: t('dash_png'), node: <PngCalculator /> },
  ]

  const tools = [
    {
      id: 'countdown',
      icon: CalendarClock,
      tint: 'bg-highlight-green',
      name: t('dash_tabCountdown'),
      badge: deadline ? deadline.days : null,
      node: (
        <ExamCountdown
          deadlines={shownDeadlines}
          setDeadlines={setDeadlines}
          today={today}
          plan={assignments}
          added={examAdded}
          onPlan={(items) => {
            const tasks = items.map((item) => newAssignment({ ...item, kind: 'revision' }))
            setAssignments((list) => [...list, ...tasks])
            setExamAdded(tasks.map((task) => task.id))
          }}
          onUndo={() => {
            setAssignments((list) => list.filter((item) => item.done || !examAdded.includes(item.id)))
            setExamAdded(null)
          }}
        />
      ),
    },
    {
      id: 'tools',
      icon: Briefcase,
      tint: 'bg-highlight-orange',
      name: t('tools_title'),
      badge: (wide && hidden.length) || null,
      node: (
        <ToolsDrawer
          items={drawerItems}
          pick={toolsPick}
          onPick={setToolsPick}
          onClose={() => setOpenTool(null)}
          hostOf={(id) => parked.current[id]}
          onRestore={
            wide
              ? (id) => {
                  setOpenTool(null)
                  setToolsPick(null)
                  window.dispatchEvent(new Event(BOARD_ANIMATE))
                  changeLayout((current) => setHidden(current, id, false))
                  requestAnimationFrame(() => showTile(id, true))
                }
              : null
          }
        />
      ),
    },
    wide && {
      id: 'layouts',
      icon: LayoutGrid,
      tint: 'bg-highlight-blue',
      name: t('layout_title'),
      node: (
        <LayoutPicker
          layout={layout}
          onPick={(next) => {
            setOpenTool(null)
            window.dispatchEvent(new Event(BOARD_ANIMATE))
            changeLayout({ ...next, hidden: layout.hidden })
          }}
        />
      ),
    },
  ].filter(Boolean)

  // The page is squared paper, and the squares are the board's own grid, so
  // every tile sits exactly on the lines. Measured again whenever anything above
  // the board changes height.
  useLayoutEffect(() => {
    const page = pageRef.current
    const align = () => {
      const grid = page.querySelector('[data-grid]')
      if (!grid) return
      const board = grid.getBoundingClientRect()
      const paper = page.getBoundingClientRect()
      const wide = window.matchMedia('(min-width: 1024px)').matches
      const cell = wide ? board.width / COLS : 24
      page.style.setProperty('--cell', `${cell}px`)
      page.style.setProperty('--cell-x', `${(board.left - paper.left) % cell}px`)
      page.style.setProperty('--cell-y', `${(board.top - paper.top) % cell}px`)
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(page)
    for (const child of page.firstElementChild?.children || []) observer.observe(child)
    return () => observer.disconnect()
  }, [])

  // The first look at the dashboard: the parts bounce in one after another.
  const pageRef = useRef(null)
  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.from('[data-pop], [data-tile] > section, [data-dock] > button', {
        y: 24,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'back.out(1.6)',
        stagger: 0.055,
        clearProps: 'transform,opacity,visibility',
      })
    },
    { scope: pageRef },
  )

  return (
    <div className="page-in squared-page" ref={pageRef}>
      <div className="page-container pb-10 pt-6 lg:pb-12 lg:pt-8">
        <div className="flex items-center justify-between gap-x-4 sm:items-end sm:gap-x-8">
          <h1 className="title-page min-w-0">
            <span className="sr-only">
              {t('navDashboard')}: {dateLabel}
            </span>
            <span aria-hidden="true" className="max-sm:hidden">
              {dateLabel}
            </span>
            <span aria-hidden="true" className="whitespace-nowrap max-[374px]:text-[2.1rem] sm:hidden">
              {shortDate}
            </span>
          </h1>
          <ToolDock
            tools={tools}
            openId={openTool}
            onOpen={(id) => {
              setOpenTool(id)
              if (!id) setToolsPick(null)
            }}
            label={t('dash_tools')}
          />
        </div>

        {settingUp ? (
          <SetupSheet
            initial={{ ...setup, timetable, targets: cleanMarks(readStored(EXAM_MARKS_KEY, null)).targets }}
            today={today}
            onDone={finishSetup}
            onSkip={() => {
              saveSetup({ done: true })
              closeSetup()
            }}
          />
        ) : maybeNew && history.loading ? (
          // Still finding out whether this student is new.
          <div className="sheet mt-5 h-56 md:mt-6 lg:h-[148px]" aria-busy="true" />
        ) : (
          // On a phone this belongs to the Plan tab. The other tabs open straight
          // on what was tapped, instead of a screen further down.
          <div className={active === DEFAULT_LAYOUT.order[0] ? undefined : 'max-lg:hidden'}>
            <Glance
              goal={goal}
              next={next}
              today={today}
              deadline={deadline}
              onStart={(id) => {
                focusOnTask(assignments.find((item) => item.id === id), true)
                showTile('timer')
              }}
              onExam={() => setOpenTool('countdown')}
              onPlan={() => showTile('assignments')}
            />
            <p role="status" className={welcome ? 'mt-3 px-1 font-print text-[17px] text-graphite-soft dark:text-paper/75' : 'sr-only'}>
              {welcome ? t('flow_setupDone', { n: welcome }) : ''}
            </p>
            <TodayStrip items={others} today={today} onHide={hide} />
          </div>
        )}

        <TileBoard
          tiles={tiles}
          layout={layout}
          setLayout={changeLayout}
          active={active}
          parked={parked}
          onParkedClose={() => setOpenTool(null)}
          onRemove={(id) => {
            window.dispatchEvent(new Event(BOARD_ANIMATE))
            changeLayout((current) => setHidden(current, id, true))
          }}
        />
        <BottomTabs order={layout.order.filter((id) => !hidden.includes(id))} active={active} overdue={stats.overdue} onPick={showTile} />

        {wide && (earlier.length > 0 || !isDefaultLayout(layout)) && (
          <p className="mt-8 flex justify-center gap-x-8 small-print">
            {earlier.length > 0 && (
              <button
                type="button"
                data-testid="undo-layout"
                onClick={() => {
                  window.dispatchEvent(new Event(BOARD_ANIMATE))
                  setLayout(earlier.at(-1))
                  setEarlier(earlier.slice(0, -1))
                }}
                className="tap-row min-h-10 underline underline-offset-4 hover:text-graphite dark:hover:text-paper"
              >
                {t('dash_undoLayout')}
              </button>
            )}
            {!isDefaultLayout(layout) && (
              <button
                type="button"
                data-testid="reset-layout"
                onClick={() => {
                  window.dispatchEvent(new Event(BOARD_ANIMATE))
                  changeLayout(DEFAULT_LAYOUT)
                }}
                className="tap-row min-h-10 underline underline-offset-4 hover:text-graphite dark:hover:text-paper"
              >
                {t('dash_resetLayout')}
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  )
}
