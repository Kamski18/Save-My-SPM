import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, reducedMotion } from '../lib/motion'
import { Link } from 'react-router-dom'
import { BookOpen, Briefcase, CalendarClock, CalendarDays, ClipboardList, FileText, Flame, GraduationCap, Heart, LayoutGrid, ListTodo, Plus, Share2, Timer } from 'lucide-react'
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
import TileBoard, { LINE } from '../components/tools/TileBoard'
import ToolDock from '../components/tools/ToolDock'
import ToolsDrawer from '../components/tools/ToolsDrawer'
import LayoutPicker from '../components/tools/LayoutPicker'
import { SavedTile, TodayStrip } from '../components/tools/StudyLoop'
import { BOARD_ANIMATE } from '../components/tools/TileBoard'
import { EXAM_KEY, TIMER_KEY, readStored, useStoredState } from '../components/tools/storage'
import { DEADLINES_KEY, cleanDeadlines, fromOldExamDate, nextDeadline } from '../lib/deadlines'
import { dayKey, sortAssignments, summarize, todayGoal, toggleDone } from '../lib/assignments'
import { usePlan } from '../lib/plan'
import { useAccount } from '../lib/account'
import { DEFAULT_LAYOUT, LAYOUT_KEY, cleanLayout, isDefaultLayout, setClosed, setHidden } from '../lib/dashboard-layout'
import { markStudied, recentOf, streakOf, useStudyDays, weekOf } from '../lib/streak'
import { SUBJECTS } from '../content/subjects'
import { dateLocale, useT } from '../lib/i18n'

// The dashboard: the way into the notes and past papers with how far each has
// got, what is due, what is planned and a timer. Every tile can be moved and
// minimized, and the tools needed only now and then are small icons. Nothing
// needs an account; every piece is saved in this browser. /tools, its old
// address, redirects here.

const SUBJECT_NAMES = [...new Set(SUBJECTS.filter((item) => item.active).map((item) => item.name.en))].sort()

// The next 1 December, which is when the written papers usually start. Only a
// starting point — the date field is the source of truth.
function defaultExamDate() {
  const now = new Date()
  const thisYear = new Date(now.getFullYear(), 11, 1)
  return dayKey(now < thisYear ? thisYear : new Date(now.getFullYear() + 1, 11, 1))
}


// The day at a glance, drawn: today's plan as a ring, the week as seven days and
// the closest deadline as a number. On a phone the three sit side by side as
// one short row, and each is a button into the part of the page it sums up.
function useWide() {
  const query = '(min-width: 768px)'
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const sync = () => setWide(list.matches)
    list.addEventListener('change', sync)
    return () => list.removeEventListener('change', sync)
  }, [])
  return wide
}

function Glance({ goal, next, today, deadline, onAdd, onStart, onPlan, onExam }) {
  const { t } = useT()
  const { user } = useAccount()
  const days = useStudyDays(user?.id)
  const streak = streakOf(days, today)
  const { current } = streak
  const [sharing, setSharing] = useState(null)
  const percent = goal.total ? (goal.done / goal.total) * 100 : 0
  const share = () => setSharing({ ...streak, week: recentOf(days, today) })
  const cell = 'tap flex min-w-0 flex-col items-center justify-center gap-1.5 px-1.5 py-3 text-center md:hidden'
  const caption = 'w-full truncate font-print text-[14px] leading-4 text-graphite-soft dark:text-paper/65'
  // One jelly bubble, in whichever row is showing: WebGL contexts are scarce.
  const wide = useWide()
  const ringFor = (big) =>
    big === wide ? (
      <TodayOrb percent={percent} size={big ? 96 : 64} label={t('dash_todayGoal', goal)}>
        <span className="text-[1.45rem] text-graphite dark:text-paper md:text-[2rem]">
          {goal.done}/{goal.total}
        </span>
      </TodayOrb>
    ) : (
      <span className="block h-[64px] w-[64px]" />
    )
  const flame = (
    <Flame
      data-flame={current > 0 || undefined}
      className={`h-8 w-8 origin-bottom md:h-9 md:w-9 ${current > 0 ? 'fill-highlight-orange text-graphite dark:text-paper' : 'text-graphite/35 dark:text-paper/35'}`}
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
      if (reducedMotion()) return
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
      className="sheet mt-5 grid grid-cols-3 divide-x-2 divide-graphite/15 dark:divide-paper/15 md:mt-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1.1fr)_minmax(0,0.8fr)]"
    >
      {/* Phone: three small buttons */}
      <button type="button" onClick={onPlan} className={`${cell} rounded-l-[16px]`} data-testid="glance-today-phone">
        {ringFor(false)}
        <span className={caption}>{t('plan_today')}</span>
      </button>
      <button
        type="button"
        onClick={current > 0 ? share : undefined}
        aria-label={current > 0 ? `${current} ${t(current === 1 ? 'streak_day' : 'streak_days')}. ${t('story_open')}` : undefined}
        className={cell}
      >
        <span className="flex h-[60px] items-center gap-1">
          {flame}
          <span className="font-hand text-[2.4rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{current}</span>
        </span>
        <span className={caption}>{t('glance_streak')}</span>
      </button>
      <button type="button" onClick={onExam} className={`${cell} rounded-r-[16px]`}>
        <span className="flex h-[60px] items-center">
          {deadline ? (
            <span className="font-hand text-[2.6rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{deadline.days}</span>
          ) : (
            <CalendarClock className="h-9 w-9 text-graphite/50 dark:text-paper/50" strokeWidth={1.5} aria-hidden="true" />
          )}
        </span>
        <span className={`${caption} !whitespace-normal line-clamp-2`}>{deadlineText}</span>
      </button>

      {/* Tablet and computer: the full row */}
      <div className="flex items-center gap-4 p-4 max-md:hidden sm:p-5">
        {ringFor(true)}
        <div className="min-w-0 flex-1">
          <h2 className="title-card">{t('plan_today')}</h2>
          {next ? (
            <>
              <p className="mt-1 truncate font-print text-[16.5px] text-graphite-soft dark:text-paper/70">{next.title}</p>
              {next.to ? (
                <Link to={next.to} data-testid="glance-start" className="tap mt-2 btn btn-sm btn-primary">
                  {t('trials_start')}
                </Link>
              ) : (
                <button type="button" onClick={() => onStart(next.id)} data-testid="glance-start" className="tap mt-2 btn btn-sm btn-primary">
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  {t('trials_start')}
                </button>
              )}
            </>
          ) : (
            <>
              <p className="mt-1 small-print">{t(goal.total ? 'dash_todayDone' : 'dash_todayEmpty')}</p>
              {!goal.total && (
                <button type="button" onClick={onAdd} className="tap mt-2 btn btn-sm btn-quiet">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t('add')}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 max-md:hidden sm:p-5">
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
        className="tap flex items-center gap-3 rounded-r-[16px] p-4 text-left hover:bg-highlight-yellow/20 max-md:hidden dark:hover:bg-white/5 sm:p-5"
      >
        {deadline ? (
          <span className="font-hand text-[4rem] font-bold leading-[0.8] tabular-nums text-graphite dark:text-paper">{deadline.days}</span>
        ) : (
          <CalendarClock className="h-10 w-10 text-graphite/50 dark:text-paper/50" strokeWidth={1.5} aria-hidden="true" />
        )}
        <span className="font-print text-[16px] leading-5 text-graphite-soft dark:text-paper/70">{deadlineText}</span>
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
// page with its red margin.
function QuickList() {
  const { t } = useT()
  return (
    <ToolCard id="todo" icon={ClipboardList} tint="bg-highlight-pink" title={t('dash_tabList')}>
      <div className="relative mt-4 overflow-hidden rounded-xl border-2 border-graphite/80 bg-[#FFFDF3] dark:border-paper/25">
        <span aria-hidden="true" className="absolute inset-y-0 left-[38px] w-px bg-[#F7A8A8]/80" />
        <div className="relative pb-3 pl-[50px] pr-2 pt-2">
          <TodoList />
        </div>
      </div>
    </ToolCard>
  )
}

// On a phone or tablet the dashboard shows one part at a time, picked from a
// bar along the bottom of the screen where a thumb can reach it, in the order
// the student arranged on the computer.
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
  const today = dayKey(new Date())
  const [assignments, setAssignments] = usePlan()
  const [deadlines, setDeadlines] = useStoredState(
    DEADLINES_KEY,
    fromOldExamDate(readStored(EXAM_KEY, defaultExamDate()), t('deadline_spm')),
    cleanDeadlines,
  )
  const [rounds, setRounds] = useStoredState(TIMER_KEY, { date: today, count: 0 })
  const [focusId, setFocusId] = useState(null)
  const [selectedDay, setSelectedDay] = useState(today)
  const [addSignal, setAddSignal] = useState(0)
  const [layout, setLayout] = useStoredState(LAYOUT_KEY, DEFAULT_LAYOUT, cleanLayout)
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
    setLayout((current) => (current.closed.includes(id) ? setClosed(current, id, false) : current))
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
  const nextToday = sortAssignments(assignments.filter((item) => !item.done && item.due && item.due <= today))[0] ?? null
  const deadline = nextDeadline(deadlines, today)
  const focusItem = assignments.find((item) => item.id === focusId && !item.done) ?? null

  // Returns the new count so the timer can say it straight away.
  const onBlockDone = useCallback(
    (assignmentId) => {
      const stored = readStored(TIMER_KEY, { date: today, count: 0 })
      const count = (stored?.date === today ? stored.count : 0) + 1
      setRounds({ date: today, count })
      markStudied()
      if (assignmentId) {
        setAssignments((list) =>
          list.map((item) => (item.id === assignmentId ? { ...item, focusBlocks: item.focusBlocks + 1 } : item)),
        )
      }
      return count
    },
    [today, setRounds, setAssignments],
  )

  // The timer starts where it is; on a phone a small bar at the bottom shows it
  // instead of yanking the page away from the list.
  function focusOn(id) {
    setFocusId(id)
  }

  const toggleAssignment = useCallback(
    (id) => setAssignments((list) => list.map((item) => (item.id === id ? toggleDone(item, today) : item))),
    [setAssignments, today],
  )

  const dateLabel = new Date().toLocaleDateString(dateLocale(lang), { weekday: 'long', day: 'numeric', month: 'long' })

  const tiles = [
    { id: 'notes', node: <NotesProgress /> },
    { id: 'papers', node: <PapersProgress /> },
    { id: 'todo', node: <QuickList /> },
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
          onFocus={focusOn}
          addSignal={addSignal}
        />
      ),
    },
    {
      id: 'timer',
      // The timer is small on purpose; it has nothing more to show full size.
      fixed: true,
      node: (
        <Pomodoro
          blocksToday={blocksToday}
          onBlockDone={onBlockDone}
          focusItem={focusItem}
          onClearFocus={() => setFocusId(null)}
        />
      ),
    },
    {
      id: 'calendar',
      node: (
        <DeskCalendar
          summary={new Date().toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })}
          items={assignments}
          setItems={setAssignments}
          today={today}
          deadlines={deadlines}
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
    { id: 'png', icon: GraduationCap, tint: 'bg-highlight-orange', name: t('dash_png'), node: <PngCalculator /> },
  ]

  const tools = [
    {
      id: 'countdown',
      icon: CalendarClock,
      tint: 'bg-highlight-green',
      name: t('dash_tabCountdown'),
      badge: deadline ? deadline.days : null,
      node: <ExamCountdown deadlines={deadlines} setDeadlines={setDeadlines} today={today} />,
    },
    {
      id: 'tools',
      icon: Briefcase,
      tint: 'bg-highlight-orange',
      name: t('tools_title'),
      badge: hidden.length || null,
      node: (
        <ToolsDrawer
          items={drawerItems}
          pick={toolsPick}
          onPick={setToolsPick}
          onClose={() => setOpenTool(null)}
          hostOf={(id) => parked.current[id]}
          onRestore={(id) => {
            setOpenTool(null)
            setToolsPick(null)
            window.dispatchEvent(new Event(BOARD_ANIMATE))
            setLayout((current) => setHidden(current, id, false))
            requestAnimationFrame(() => showTile(id, true))
          }}
        />
      ),
    },
    {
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
            setLayout({ ...next, hidden: layout.hidden })
          }}
        />
      ),
    },
  ]

  // The page is ruled like a notebook, and the ruling lines up with the board's
  // grid so every tile sits on a line. Re-measured whenever anything above the
  // board changes height.
  useLayoutEffect(() => {
    const page = pageRef.current
    const align = () => {
      const grid = page.querySelector('[data-board] > div')
      if (!grid) return
      const offset = (grid.getBoundingClientRect().top - page.getBoundingClientRect().top) % LINE
      page.style.setProperty('--rule-offset', `${offset}px`)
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
    <div className="page-in ruled-page" ref={pageRef}>
      <div className="page-container pb-10 pt-6 lg:pb-12 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1 className="title-page">
            <span className="sr-only">{t('navDashboard')}: </span>
            {dateLabel}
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

        <Glance
          goal={goal}
          next={nextToday}
          today={today}
          deadline={deadline}
          onAdd={() => {
            setAddSignal((value) => value + 1)
            showTile('assignments')
          }}
          onStart={(id) => {
            setFocusId(id)
            showTile('timer')
          }}
          onExam={() => setOpenTool('countdown')}
          onPlan={() => showTile('assignments')}
        />

        <TodayStrip today={today} deadline={deadline} />

        <TileBoard
          tiles={tiles}
          layout={layout}
          setLayout={setLayout}
          active={active}
          lined
          parked={parked}
          onParkedClose={() => setOpenTool(null)}
          onRemove={(id) => {
            window.dispatchEvent(new Event(BOARD_ANIMATE))
            setLayout((current) => setHidden(current, id, true))
          }}
        />
        <BottomTabs order={layout.order.filter((id) => !hidden.includes(id))} active={active} overdue={stats.overdue} onPick={showTile} />

        {!isDefaultLayout(layout) && (
          <p className="mt-8 text-center small-print">
            <button
              type="button"
              data-testid="reset-layout"
              onClick={() => setLayout(DEFAULT_LAYOUT)}
              className="tap-row min-h-10 underline underline-offset-4 hover:text-graphite dark:hover:text-paper"
            >
              {t('dash_resetLayout')}
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
