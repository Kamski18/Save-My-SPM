import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown, NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react'
import ToolCard from '../tools/ToolCard'
import { useStoredState } from '../tools/storage'
import BookCover from '../ui/subject-art'
import { dayKey, parseDay } from '../../lib/assignments'
import {
  EXAM_KINDS, EXAM_MARKS_KEY, NO_MARKS, TARGETS,
  cleanMarks, gradeFrom, gradeOf, newExamId, newestChange, percentOf, readMark, readTotal, subjectTrends, withExam, withTarget, withoutExam,
} from '../../lib/exam-marks'
import { dateLocale, useT } from '../../lib/i18n'
import { mergeSubjects } from '../../lib/insights'
import { MIN_ATTEMPTS } from '../../lib/scoring'
import { useSetup } from '../../lib/setup'
import { SHELF, chaptersOf, papersPath, slugsOf } from '../../lib/shelf'
import { subjectId, subjectName } from '../../lib/subject-name'

// Every SPM candidate sits these, so they are offered before anything is known.
const CORE = ['Malay Language', 'English', 'Mathematics', 'History']

export const useExamMarks = () => useStoredState(EXAM_MARKS_KEY, NO_MARKS, cleanMarks)

// "Mid-year exam", or the name the student gave it.
const examName = (exam, t) => (exam.kind === 'other' && exam.name) || t(`marks_${exam.kind}`)
const monthOf = (date, lang) => parseDay(date).toLocaleDateString(dateLocale(lang), { month: 'short', year: 'numeric' })

// Exam marks from school, side by side over time: which subjects are going up,
// how far each is from its target, and what to practise next. `practice` is the
// site's own breakdown, so a school mark can be set beside practice here.
export default function ExamMarks({ practice, startOpen = false }) {
  const { t, lang } = useT()
  const [state, setState] = useExamMarks()
  // The exam in the form: 'new', an exam being changed, or null.
  const [editing, setEditing] = useState(startOpen ? 'new' : null)
  const [removed, setRemoved] = useState(null)
  const addRef = useRef(null)
  const trends = useMemo(() => subjectTrends(state), [state])
  const change = newestChange(state)
  const practised = useMemo(
    () => new Map(mergeSubjects(practice, (slug) => SHELF.find((name) => slugsOf(name).includes(slug)) || slug).map((row) => [row.key, row])),
    [practice],
  )

  function close() {
    setEditing(null)
    requestAnimationFrame(() => addRef.current?.focus({ preventScroll: true }))
  }

  return (
    <ToolCard
      id="marks"
      icon={NotebookPen}
      tint="bg-highlight-green"
      title={t('marks_title')}
      summary={trends.length ? t('marks_examCount', { n: state.exams.length }) : null}
      action={
        !editing && state.exams.length > 0 && (
          <button ref={addRef} type="button" data-testid="marks-add" onClick={() => setEditing('new')} className="tap btn btn-sm btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('marks_add')}
          </button>
        )
      }
    >
      {editing ? (
        <ExamForm
          key={editing === 'new' ? 'new' : editing.id}
          exam={editing === 'new' ? null : editing}
          known={trends.map((row) => row.subject)}
          onCancel={close}
          onSave={(exam) => {
            setState((current) => withExam(current, exam))
            setRemoved(null)
            close()
          }}
          onDelete={() => {
            setState((current) => withoutExam(current, editing.id))
            setRemoved(editing)
            close()
          }}
        />
      ) : (
        <>
          {removed && (
            <p role="status" className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-highlight-yellow/50 px-3 py-1 font-print text-[16px] text-graphite dark:bg-white/10 dark:text-paper">
              {t('marks_deleted', { exam: examName(removed, t) })}
              <button
                type="button"
                onClick={() => {
                  setState((current) => withExam(current, removed))
                  setRemoved(null)
                }}
                className="tap min-h-11 shrink-0 px-2 underline decoration-2 underline-offset-4"
              >
                {t('task_undo')}
              </button>
            </p>
          )}
          {trends.length ? (
            <div data-testid="marks-board">
              {change && <Changes change={change} />}
              <ul className="mt-4 grid grid-cols-1 gap-2.5">
                {trends.map((row) => (
                  <SubjectMarks
                    key={row.subject}
                    row={row}
                    practice={practised.get(row.subject)}
                    onTarget={(grade) => setState((current) => withTarget(current, row.subject, grade))}
                  />
                ))}
              </ul>
              <h3 className="mt-5 title-card">{t('marks_exams')}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {[...state.exams].reverse().map((exam) => (
                  <li key={exam.id}>
                    <button
                      type="button"
                      data-exam={exam.id}
                      onClick={() => setEditing(exam)}
                      aria-label={t('marks_editExam', { exam: `${examName(exam, t)}, ${monthOf(exam.date, lang)}` })}
                      className="tap sheet-quiet sheet-link flex min-h-11 items-center gap-2 px-3 py-1.5 text-left font-print text-[16px] leading-5 text-graphite dark:text-paper"
                    >
                      <span>
                        {examName(exam, t)}
                        <span className="block text-[14px] leading-4 text-graphite-muted dark:text-paper/60">{monthOf(exam.date, lang)}</span>
                      </span>
                      <Pencil className="h-4 w-4 shrink-0 text-graphite-muted dark:text-paper/55" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-4 small-print">{t('marks_note')}</p>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Rising />
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-print text-[18px] leading-6 text-graphite dark:text-paper">{t('marks_empty')}</p>
                <button ref={addRef} type="button" data-testid="marks-add" onClick={() => setEditing('new')} className="tap mt-3 btn btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t('marks_addFirst')}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </ToolCard>
  )
}

// Three marks going up: the drawing for a tile with nothing in it yet.
function Rising() {
  return (
    <svg viewBox="0 0 120 72" className="h-[4.5rem] w-[7.5rem] shrink-0 text-graphite dark:text-paper" fill="none" aria-hidden="true">
      <path d="M8 6v58h106" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 52 58 36l40-24" className="stroke-school dark:stroke-school-light" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[[24, 52], [58, 36], [98, 12]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5.5" className="fill-highlight-yellow" stroke="currentColor" strokeWidth="2.5" />
      ))}
    </svg>
  )
}

const WAYS = {
  up: { icon: ArrowUp, tone: 'good' },
  down: { icon: ArrowDown, tone: 'bad' },
  same: { icon: ArrowRight, tone: 'text-graphite-muted dark:text-paper/60' },
}

function Changes({ change }) {
  const { t } = useT()
  return (
    <dl data-testid="marks-changes" className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
      {Object.entries(WAYS)
        .filter(([way]) => change[way])
        .map(([way, { icon: Icon, tone }]) => (
          <div key={way} className="flex items-center gap-1.5">
            <Icon className={`h-5 w-5 ${tone}`} strokeWidth={2.6} aria-hidden="true" />
            <dd className="font-hand text-[1.9rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{change[way]}</dd>
            <dt className="small-print">{t(`marks_${way}`)}</dt>
          </div>
        ))}
    </dl>
  )
}

function ChangeChip({ change }) {
  const { t } = useT()
  if (change == null) return null
  const { icon: Icon, tone } = WAYS[change > 0 ? 'up' : change < 0 ? 'down' : 'same']
  return (
    <span className={`inline-flex shrink-0 items-center gap-0.5 font-print text-[16px] leading-5 tabular-nums ${tone}`}>
      <Icon className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
      <span aria-hidden="true">{Math.abs(change)}</span>
      <span className="sr-only">{t(change > 0 ? 'marks_upBy' : change < 0 ? 'marks_downBy' : 'marks_same', { n: Math.abs(change) })}</span>
    </span>
  )
}

function SubjectMarks({ row, practice, onTarget }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false)
  const name = subjectName(row.subject, lang)
  return (
    <li className="sheet-quiet overflow-hidden">
      <button
        type="button"
        data-marks-subject={row.subject}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="tap flex w-full items-center gap-2 p-2.5 text-left sm:gap-3 hover:bg-graphite/[0.03] dark:hover:bg-white/[0.04]"
      >
        <BookCover mini name={row.subject} className="w-9" />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="line-clamp-3 break-words pb-0.5 font-print text-[17px] leading-5 sm:text-[18px] text-graphite dark:text-paper">{name}</span>
          {row.target && (
            <span className="font-print text-[14px] leading-4 text-graphite-muted dark:text-paper/60">
              {row.toGo ? t('marks_toGo', { n: row.toGo, grade: row.target }) : t('marks_reached', { grade: row.target })}
            </span>
          )}
        </span>
        <Spark points={row.points} />
        <span className="flex shrink-0 flex-col-reverse items-end gap-x-3 gap-y-0.5 sm:flex-row sm:items-center">
          <span className="flex justify-end sm:w-10">
            <ChangeChip change={row.change} />
          </span>
          <span className="whitespace-nowrap text-right sm:w-[4.8rem] font-hand text-[1.55rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">
            {row.last}%
            <span className="ml-1 text-[1.2rem] text-graphite-muted dark:text-paper/60">{gradeOf(row.last)}</span>
          </span>
        </span>
        <ChevronDown aria-hidden="true" className={`h-5 w-5 shrink-0 text-graphite-muted transition-transform duration-200 dark:text-paper/55 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="border-t-2 border-graphite/10 p-3 dark:border-white/10 sm:p-4">
          <MarksChart row={row} name={name} />
          {row.points.length === 1 && <p className="mt-1 small-print">{t('marks_oneMore')}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
            <label className="flex items-center gap-2 font-print text-[16px] text-graphite dark:text-paper">
              {t('marks_target')}
              <select value={row.target || ''} onChange={(event) => onTarget(event.target.value)} className="field !w-24">
                <option value="">{t('marks_noTarget')}</option>
                {TARGETS.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </label>
            {practice && practice.answered >= MIN_ATTEMPTS && (
              <span className="font-print text-[16px] text-graphite dark:text-paper">{t('marks_practice', { n: practice.percentage })}</span>
            )}
          </div>
          <NextStep subject={row.subject} practice={practice} />
        </div>
      )}
    </li>
  )
}

// The weakest chapter they have practised here, or else the subject's past papers.
function NextStep({ subject, practice }) {
  const { t, lang } = useT()
  const weakest = practice?.chapters.find((chapter) => chapter.answered >= MIN_ATTEMPTS)
  const chapters = chaptersOf(subject, { lang })
  const chapter = weakest && chapters.find((item) => item.subject === weakest.subject && item.slug === weakest.key)
  const to = chapter ? chapter.practice || chapter.to : papersPath(subject) || chapters.find((item) => item.practice)?.practice
  if (!to) return null
  return (
    <Link to={to} className="tap mt-3 btn btn-quiet !h-auto min-h-11 max-w-full !whitespace-normal py-2">
      <span className="min-w-0 break-words text-left leading-5">{chapter ? t('marks_practise', { chapter: chapter.title }) : t(papersPath(subject) ? 'marks_papers' : 'marks_start')}</span>
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  )
}

// The shape of the marks so far, small enough for a row. The numbers beside it
// say the same, so it is hidden from screen readers. It is drawn to its own
// range, but never one under 30 marks, so a change of 2 does not look like a cliff.
function Spark({ points }) {
  if (points.length < 2) return null
  const shown = points.slice(-6)
  const values = shown.map((point) => point.percent)
  const span = Math.max(30, Math.max(...values) - Math.min(...values))
  const middle = (Math.max(...values) + Math.min(...values)) / 2
  const at = (point, index) => [4 + (index * 56) / (shown.length - 1), 14 - ((point.percent - middle) / span) * 20]
  const [x, y] = at(shown.at(-1), shown.length - 1)
  return (
    <svg viewBox="0 0 64 28" className="h-7 w-16 shrink-0 max-sm:hidden" fill="none" aria-hidden="true">
      <polyline points={shown.map((point, index) => at(point, index).join()).join(' ')} className="stroke-school dark:stroke-school-light" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x} cy={y} r="3.5" className="fill-school dark:fill-school-light" />
    </svg>
  )
}

const HEIGHT = 190
const PAD = { top: 24, right: 20, bottom: 40, left: 34 }

// Every mark of one subject in the order of the exams, with the target as a
// dashed line. The scale is always 0 to 100, so two subjects can be compared.
function MarksChart({ row, name }) {
  const { t, lang } = useT()
  const box = useRef(null)
  const [width, setWidth] = useState(0)
  const [picked, setPicked] = useState(null)
  useLayoutEffect(() => {
    const measure = () => setWidth(box.current.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const { points } = row
  const inner = Math.max(0, width - PAD.left - PAD.right)
  const step = points.length > 1 ? inner / (points.length - 1) : inner
  const x = (index) => (points.length > 1 ? PAD.left + step * index : PAD.left + inner / 2)
  const y = (percent) => PAD.top + (HEIGHT - PAD.top - PAD.bottom) * (1 - percent / 100)
  const goal = row.target ? gradeFrom(row.target) : null
  // Names under the line only as often as they fit, always with the newest.
  const every = Math.max(1, Math.ceil(84 / Math.max(1, step)))
  const labelled = (index) => (points.length - 1 - index) % every === 0
  const anchor = (index) => (points.length === 1 ? 'middle' : index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle')
  // A number sits above its point, or below it where the target line would cross it.
  const numberY = (percent) => {
    const above = y(percent) - 11
    return goal != null && y(goal) > above - 15 && y(goal) < above + 5 ? y(percent) + 20 : above
  }
  const text = (point) => `${examName(point.exam, t)}, ${monthOf(point.exam.date, lang)}: ${point.mark}/${point.exam.total}, ${point.percent}%, ${gradeOf(point.percent)}`
  const tip = picked != null ? points[picked] : null

  return (
    <div ref={box} data-testid="marks-chart" className="relative" onPointerLeave={() => setPicked(null)}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="img" aria-label={t('marks_chart', { subject: name, list: points.map(text).join('; ') })} className="block font-print">
          {[0, 50, 100].map((percent) => (
            <g key={percent}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(percent)} y2={y(percent)} className="stroke-graphite/15 dark:stroke-paper/15" />
              <text x={PAD.left - 8} y={y(percent) + 4} textAnchor="end" className="fill-graphite-muted text-[13px] dark:fill-paper/60">{percent}</text>
            </g>
          ))}
          {goal != null && (
            <>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(goal)} y2={y(goal)} strokeDasharray="6 5" strokeWidth="1.5" className="stroke-graphite dark:stroke-paper" />
              <text x={PAD.left + 4} y={y(goal) - 5} className="chart-halo fill-graphite text-[13px] dark:fill-paper">{t('marks_targetLine', { grade: row.target })}</text>
            </>
          )}
          {picked != null && <line x1={x(picked)} x2={x(picked)} y1={PAD.top} y2={y(0)} className="stroke-graphite/30 dark:stroke-paper/30" />}
          <polyline points={points.map((point, index) => `${x(index)},${y(point.percent)}`).join(' ')} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-school dark:stroke-school-light" />
          {points.map((point, index) => (
            <g key={point.exam.id}>
              <circle cx={x(index)} cy={y(point.percent)} r={picked === index ? 7 : 5} strokeWidth="2" className="fill-school stroke-paper dark:fill-school-light dark:stroke-surface-dark" />
              {labelled(index) && (
                <>
                  <text x={x(index)} y={numberY(point.percent)} textAnchor="middle" className="chart-halo fill-graphite text-[15px] dark:fill-paper">{point.percent}</text>
                  <text x={x(index)} y={HEIGHT - 21} textAnchor={anchor(index)} className="fill-graphite text-[13px] dark:fill-paper/85">{t(`marks_${point.exam.kind}Short`)}</text>
                  <text x={x(index)} y={HEIGHT - 5} textAnchor={anchor(index)} className="fill-graphite-muted text-[13px] dark:fill-paper/60">
                    {parseDay(point.exam.date).toLocaleDateString(dateLocale(lang), { month: 'short', year: '2-digit' })}
                  </text>
                </>
              )}
              <rect
                data-point={index}
                x={x(index) - Math.max(step, 24) / 2}
                y="0"
                width={Math.max(step, 24)}
                height={HEIGHT}
                fill="transparent"
                onPointerEnter={() => setPicked(index)}
                onPointerDown={() => setPicked(index)}
              />
            </g>
          ))}
        </svg>
      )}
      {tip && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-0 z-[1] w-max max-w-[11rem] rounded-lg border-2 border-graphite bg-paper px-2.5 py-1.5 font-print text-[15px] leading-5 text-graphite shadow-note dark:border-paper/30 dark:bg-paper-dark dark:text-paper"
          style={x(picked) > width / 2 ? { right: width - x(picked) + 12 } : { left: x(picked) + 12 }}
        >
          {examName(tip.exam, t)}
          <span className="block tabular-nums">
            {tip.mark}/{tip.exam.total} · {tip.percent}% · {gradeOf(tip.percent)}
          </span>
        </p>
      )}
    </div>
  )
}

// One results slip: which exam, when, out of how many, and a box per subject.
function ExamForm({ exam, known, onSave, onCancel, onDelete }) {
  const { t, lang } = useT()
  const setup = useSetup()
  const today = dayKey(new Date())
  const [kind, setKind] = useState(exam?.kind || 'mid')
  const [name, setName] = useState(exam?.name || '')
  const [date, setDate] = useState(exam?.date || today)
  const [total, setTotal] = useState(String(exam?.total ?? 100))
  const [subjects, setSubjects] = useState(() => {
    const own = [...new Set([...Object.keys(exam?.marks || {}), ...setup.subjects, ...known])]
    const place = (subject) => (SHELF.includes(subject) ? SHELF.indexOf(subject) : SHELF.length)
    return own.length ? own.sort((a, b) => place(a) - place(b)) : CORE
  })
  const [marks, setMarks] = useState(() => Object.fromEntries(Object.entries(exam?.marks || {}).map(([subject, mark]) => [subject, String(mark)])))
  const [other, setOther] = useState(null)
  const [error, setError] = useState('')
  const formRef = useRef(null)
  const focusNext = useRef(null)

  useEffect(() => {
    formRef.current.querySelector('[data-kind][aria-pressed="true"]')?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (!focusNext.current) return
    formRef.current.querySelector(`[data-mark="${CSS.escape(focusNext.current)}"]`)?.focus()
    focusNext.current = null
  }, [subjects])

  const outOf = readTotal(total)
  const read = (subject) => readMark(marks[subject], outOf || 0)
  const rest = SHELF.filter((subject) => !subjects.includes(subject))

  function addSubject(value) {
    const subject = subjectId(value).slice(0, 40)
    if (!subject) return
    focusNext.current = subject
    setSubjects((list) => (list.includes(subject) ? [...list] : [...list, subject]))
    setOther(null)
  }

  function submit(event) {
    event.preventDefault()
    const fail = (message, selector) => {
      setError(t(message))
      formRef.current.querySelector(selector)?.focus()
    }
    if (!date || date > today) return fail('marks_badDate', '[type="date"]')
    if (Number.isNaN(outOf)) return fail('marks_badTotal', '[data-total]')
    const wrong = subjects.find((subject) => Number.isNaN(read(subject)))
    if (wrong) return fail('marks_badMark', `[data-mark="${CSS.escape(wrong)}"]`)
    const filled = Object.fromEntries(subjects.map((subject) => [subject, read(subject)]).filter(([, mark]) => mark != null))
    if (!Object.keys(filled).length) return fail('marks_none', '[data-mark]')
    onSave({ id: exam?.id || newExamId(), kind, name: kind === 'other' ? name.trim() : '', date, total: outOf, marks: filled })
  }

  return (
    <form ref={formRef} data-testid="marks-form" noValidate onSubmit={submit} className="mt-4">
      <div role="group" aria-label={t('marks_which')} className="flex flex-wrap gap-2">
        {EXAM_KINDS.map((id) => (
          <button
            key={id}
            type="button"
            data-kind={id}
            aria-pressed={kind === id}
            onClick={() => setKind(id)}
            className={`tap min-h-11 rounded-full border-2 px-3.5 font-print text-[16px] ${
              kind === id
                ? 'border-graphite bg-highlight-yellow text-graphite dark:border-highlight-yellow dark:bg-highlight-yellow/20 dark:text-paper'
                : 'border-graphite/20 text-graphite-soft hover:border-graphite dark:border-paper/20 dark:text-paper/75 dark:hover:border-paper/50'
            }`}
          >
            {t(`marks_${id}`)}
          </button>
        ))}
      </div>
      {kind === 'other' && (
        <input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} aria-label={t('marks_name')} placeholder={t('marks_name')} className="field mt-3" />
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-40 small-print">
          {t('marks_date')}
          <input type="date" value={date} max={today} onChange={(event) => setDate(event.target.value)} className="field mt-1" />
        </label>
        <label className="w-28 small-print">
          {t('marks_outOf')}
          <input data-total inputMode="decimal" value={total} onChange={(event) => setTotal(event.target.value)} className="field mt-1 tabular-nums" />
        </label>
      </div>

      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-x-6 gap-y-1">
        {subjects.map((subject) => {
          const mark = read(subject)
          const bad = Number.isNaN(mark) && !Number.isNaN(outOf)
          return (
            <li key={subject}>
              <label className="flex min-h-[3.25rem] items-center gap-3">
                <BookCover mini name={subject} className="w-8" />
                <span className="line-clamp-2 min-w-0 flex-1 break-words pb-0.5 font-print text-[17px] leading-5 text-graphite dark:text-paper">{subjectName(subject, lang)}</span>
                <span aria-hidden="true" className="w-7 shrink-0 text-right font-hand text-[1.4rem] font-bold leading-none text-graphite-muted dark:text-paper/65">
                  {mark != null && !Number.isNaN(mark) ? gradeOf(percentOf(mark, outOf)) : ''}
                </span>
                <input
                  data-mark={subject}
                  inputMode="decimal"
                  autoComplete="off"
                  value={marks[subject] ?? ''}
                  onChange={(event) => {
                    setError('')
                    setMarks((current) => ({ ...current, [subject]: event.target.value }))
                  }}
                  aria-label={t('marks_markFor', { subject: subjectName(subject, lang) })}
                  aria-invalid={bad || undefined}
                  className={`field !w-[4.5rem] shrink-0 text-center tabular-nums ${bad ? '!border-doodle-red' : ''}`}
                />
              </label>
            </li>
          )
        })}
      </ul>

      {other == null ? (
        <select value="" onChange={(event) => (event.target.value === 'other' ? setOther('') : addSubject(event.target.value))} aria-label={t('marks_addSubject')} data-testid="marks-subject" className="field mt-3 sm:!w-64">
          <option value="" disabled>{t('marks_addSubject')}</option>
          {rest.map((subject) => (
            <option key={subject} value={subject}>{subjectName(subject, lang)}</option>
          ))}
          <option value="other">{t('marks_otherSubject')}</option>
        </select>
      ) : (
        <div className="mt-3 flex gap-2">
          <input
            autoFocus
            value={other}
            maxLength={40}
            onChange={(event) => setOther(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              addSubject(other)
            }}
            aria-label={t('marks_subjectName')}
            placeholder={t('marks_subjectName')}
            className="field"
          />
          <button type="button" onClick={() => (other.trim() ? addSubject(other) : setOther(null))} className="tap btn btn-quiet">{t('marks_addThis')}</button>
        </div>
      )}

      <p role="alert" className="mt-3 font-print text-[16px] leading-5 bad empty:hidden">{error}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="submit" data-testid="marks-save" className="tap btn btn-primary flex-1 sm:flex-none">{t('marks_save')}</button>
        <button type="button" onClick={onCancel} className="tap btn btn-quiet">{t('st_cancel')}</button>
        {exam && (
          <button type="button" data-testid="marks-delete" onClick={onDelete} className="tap btn btn-quiet btn-danger sm:ml-auto">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t('marks_delete')}
          </button>
        )}
      </div>
    </form>
  )
}
