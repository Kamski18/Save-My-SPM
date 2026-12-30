import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Check, Flag, ListChecks, ListTodo, Pencil, Plus, Timer, Trash2, X } from 'lucide-react'
import ToolCard, { CardContext, HIT } from './ToolCard'
import BookCover from '../ui/subject-art'
import {
  KINDS,
  PRIORITIES,
  addDays,
  dueBucket,
  dueText,
  groupBy,
  parseDay,
  newAssignment,
  normalizeAssignments,
  toggleDone,
} from '../../lib/assignments'
import { isSubject, subjectId, subjectName } from '../../lib/subject-name'
import { burst, squish } from '../../lib/motion'
import { dateLocale, useT } from '../../lib/i18n'
import { oneTap } from '../../lib/one-tap'

const LABEL = 'block small-print'

// Late is red and today is orange; everything else stays quiet.
const BUCKET_TONE = {
  overdue: '!border-doodle-red/60 !text-[#B3362B] dark:!text-[#F2A29A]',
  today: '!border-graphite/50 !bg-highlight-orange !text-graphite',
}

const EMPTY_FORM = { title: '', subject: '', kind: 'assignment', due: '', start: '', priority: 'normal', notes: '' }
// A plan can hold a whole term of tasks. The tile shows the first ones.
const FIRST = 12
const SORTS = ['due', 'priority', 'subject', 'added']

function AssignmentForm({ initial, subjects, today, onSubmit, onCancel, submitLabel }) {
  const { t, lang } = useT()
  const [form, setForm] = useState({ ...initial, subject: subjectName(initial.subject, lang) })
  const titleRef = useRef(null)
  const formRef = useRef(null)

  // Bring the whole form into view before the keyboard opens, so on a phone
  // the student sees the title field and not the middle of the list.
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      titleRef.current?.focus()
      return
    }
    // Only what the form shows, so a tick or a finished block made while it was
    // open is kept.
    const fields = Object.fromEntries(Object.keys(EMPTY_FORM).map((key) => [key, form[key]]))
    onSubmit({ ...fields, subject: subjectId(form.subject) })
  }

  const quickDates = [
    { label: t('plan_today'), value: today },
    { label: t('plan_tomorrow'), value: addDays(today, 1) },
    { label: t('plan_week'), value: addDays(today, 7) },
  ]

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      className="sheet-quiet mt-4 grid scroll-mt-[136px] gap-3 p-3 sm:p-4 lg:scroll-mt-24"
    >
      <label className={LABEL}>
        {t('task_title')}
        <input
          ref={titleRef}
          value={form.title}
          onChange={set('title')}
          placeholder={t('task_titleHint')}
          maxLength={140}
          className="mt-1 field"
        />
      </label>

      <div className="grid gap-3 [@container(min-width:560px)]:grid-cols-2">
        <label className={LABEL}>
          {t('community_subject')}
          <input
            value={form.subject}
            onChange={set('subject')}
            list="assignment-subjects"
            maxLength={60}
            className="mt-1 field"
          />
          <datalist id="assignment-subjects">
            {subjects.map((name) => (
              <option key={name} value={subjectName(name, lang)} />
            ))}
          </datalist>
        </label>
        <div>
          <label className={LABEL}>
            {t('task_due')}
            <span className="mt-1 flex flex-wrap gap-2">
              <input type="date" value={form.due} onChange={set('due')} className="field !w-auto min-w-0 flex-[1_1_9rem]" />
              <input type="time" step={900} value={form.start} onChange={set('start')} aria-label={t('week_time')} className="field !w-auto flex-[1_1_7.5rem]" />
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickDates.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setForm((current) => ({ ...current, due: current.due === item.value ? '' : item.value }))}
            aria-pressed={form.due === item.value}
            className={`tap btn btn-sm btn-quiet ${form.due === item.value ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setForm((current) => ({ ...current, priority: current.priority === 'high' ? 'normal' : 'high' }))}
          aria-pressed={form.priority === 'high'}
          className={`tap btn btn-sm btn-quiet ${form.priority === 'high' ? '!border-doodle-red !bg-highlight-pink !text-graphite' : ''}`}
        >
          <Flag className="h-4 w-4" aria-hidden="true" />
          {t('priority_high')}
        </button>
      </div>

      <details open={Boolean(initial.notes) || undefined}>
        <summary className="tap-row inline-flex min-h-10 cursor-pointer items-center small-print hover:underline">
          {t('task_more')}
        </summary>
        <div className="mt-1 grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={LABEL}>
              {t('task_kind')}
              <select value={form.kind} onChange={set('kind')} className="mt-1 field">
                {KINDS.map((id) => (
                  <option key={id} value={id}>
                    {t(`kind_${id}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className={LABEL}>
              {t('task_priority')}
              <select value={form.priority} onChange={set('priority')} className="mt-1 field">
                {PRIORITIES.map((id) => (
                  <option key={id} value={id}>
                    {t(`priority_${id}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className={LABEL}>
            {t('task_notes')}
            <textarea value={form.notes} onChange={set('notes')} rows={2} maxLength={600} className="mt-1 field" />
          </label>
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" className="tap btn btn-primary">
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="tap btn btn-quiet">
          {t('account_cancel')}
        </button>
      </div>
    </form>
  )
}

// Ticking a task off pops a little puff of bubbles; unticking just squashes.
function TickBox({ done, onClick, label, small = false }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        oneTap(event)
        const box = event.currentTarget
        if (!done) burst(box, { count: small ? 8 : 12, spread: small ? 30 : 46 })
        squish(box, 0.22)
        onClick(event)
      }}
      aria-pressed={done}
      aria-label={label}
      className={[
        `tap ${HIT} grid shrink-0 place-items-center rounded-md border-2 transition-colors`,
        small ? 'h-5 w-5' : 'h-7 w-7',
        done
          ? 'border-doodle-green bg-doodle-green text-paper'
          : 'border-graphite bg-paper hover:bg-highlight-green/50 dark:border-paper/45 dark:bg-transparent',
      ].join(' ')}
    >
      {done && <Check className={small ? 'h-3 w-3' : 'h-4 w-4'} strokeWidth={4} aria-hidden="true" />}
    </button>
  )
}

function Steps({ item, onChange }) {
  const { t } = useT()
  const [draft, setDraft] = useState('')

  function add(event) {
    event.preventDefault()
    const label = draft.trim()
    if (!label) return
    onChange([...item.steps, { id: `step-${Date.now()}`, label, done: false }])
    setDraft('')
  }

  return (
    <div>
      <ul className="grid grid-cols-1 gap-2.5">
        {item.steps.map((step) => (
          <li key={step.id} className="flex items-center gap-2.5">
            <TickBox
              small
              done={step.done}
              label={t(step.done ? 'todoMarkNotDone' : 'todoMarkDone', { task: step.label })}
              onClick={() => onChange(item.steps.map((row) => (row.id === step.id ? { ...row, done: !row.done } : row)))}
            />
            <span
              className={`min-w-0 flex-1 break-words font-print text-[16.5px] leading-5 ${
                step.done ? 'text-graphite/50 line-through dark:text-paper/45' : 'text-graphite dark:text-paper/85'
              }`}
            >
              {step.label}
            </span>
            <button
              type="button"
              onClick={(event) => {
                oneTap(event)
                onChange(item.steps.filter((row) => row.id !== step.id))
              }}
              aria-label={t('todoRemove', { task: step.label })}
              className={`tap ${HIT} grid h-6 w-6 shrink-0 place-items-center rounded text-graphite-muted hover:text-doodle-red dark:text-paper/50`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className={`flex items-center gap-2 ${item.steps.length ? 'mt-2.5' : ''}`}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t('task_addStep')}
          aria-label={t('task_addStepTo', { name: item.title })}
          maxLength={120}
          className="min-w-0 flex-1 field"
        />
        <button type="submit" disabled={!draft.trim()} className="tap btn btn-quiet">
          {t('add')}
        </button>
      </form>
    </div>
  )
}

function AssignmentRow({ item, today, wide, focused, onToggle, onFocus, onEdit, onDelete, onSteps, open, onOpen }) {
  const { t, lang } = useT()
  const bucket = dueBucket(item, today)
  const stepsDone = item.steps.filter((step) => step.done).length
  const due = dueText(item, today)
  const focusButton = !item.done && (
    <button
      type="button"
      onClick={onFocus}
      aria-pressed={focused}
      aria-label={t('task_focusOn', { name: item.title })}
      title={t('tools_focus')}
      className={`tap btn btn-sm btn-quiet ${focused ? '!border-doodle-red !bg-highlight-pink !text-graphite' : ''}`}
    >
      <Timer className="h-4 w-4" aria-hidden="true" />
      {item.to && t('tools_focus')}
    </button>
  )

  return (
    <li className={`sheet-quiet ${focused ? '!border-doodle-red' : ''}`}>
      <div className="flex items-center gap-3 p-2.5 sm:p-3">
        <TickBox
          done={item.done}
          onClick={onToggle}
          label={t(item.done ? 'todoMarkNotDone' : 'todoMarkDone', { task: item.title })}
        />
        {isSubject(item.subject) && <BookCover mini name={item.subject} className={`w-8 ${item.done ? 'opacity-50' : ''}`} />}

        <button type="button" onClick={onOpen} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span
            className={`block break-words font-print text-[18px] leading-6 ${
              item.done ? 'text-graphite/50 line-through dark:text-paper/45' : 'text-graphite dark:text-paper'
            }`}
          >
            {item.priority === 'high' && !item.done && (
              <Flag className="mr-1 inline h-4 w-4 -translate-y-0.5 text-doodle-red" aria-label={t('priority_high')} />
            )}
            {item.title}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 small-print">
            {!item.done && <span className={`tag ${BUCKET_TONE[bucket] || ''}`}>{t(due.key, due)}</span>}
            {wide && item.due && (
              <span className="tabular-nums">
                {parseDay(item.due).toLocaleDateString(dateLocale(lang), { weekday: 'short', day: 'numeric', month: 'short' })}
                {item.start && `, ${item.start}`}
              </span>
            )}
            {!wide && item.start && !item.done && <span className="tabular-nums">{item.start}</span>}
            {wide && <span>{t(`kind_${item.kind}`)}</span>}
            {item.subject && !isSubject(item.subject) && <span>{subjectName(item.subject, lang)}</span>}
            {item.steps.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                {stepsDone}/{item.steps.length}
              </span>
            )}
            {item.focusBlocks > 0 && (
              <span className="inline-flex items-center gap-1">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                {item.focusBlocks}
              </span>
            )}
          </span>
        </button>

        {item.to ? (
          <Link
            to={item.to}
            data-testid="plan-open"
            aria-label={t('task_openItem', { name: item.title })}
            className="tap btn btn-sm btn-quiet"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="max-sm:hidden">{t('open')}</span>
          </Link>
        ) : (
          focusButton
        )}
      </div>

      {open && (
        <div className="grid grid-cols-1 gap-3 border-t-2 border-graphite/10 p-3 dark:border-paper/10">
          {item.notes && (
            <p className="whitespace-pre-wrap break-words text-[16px] leading-6 text-graphite-soft dark:text-paper/70">
              {item.notes}
            </p>
          )}
          <Steps item={item} onChange={onSteps} />
          <div className="flex flex-wrap gap-2">
            {item.to && focusButton}
            <button type="button" onClick={onEdit} className="tap btn btn-sm btn-quiet">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {t('task_edit')}
            </button>
            <button type="button" onClick={(event) => {
              oneTap(event)
              onDelete()
            }} className="tap btn btn-sm btn-quiet btn-danger">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('delete')}
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

export default function AssignmentTracker({ items, setItems, today, subjects, summary, focusId, onFocus, onSetup }) {
  const { t, lang } = useT()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [showDone, setShowDone] = useState(false)
  const [subject, setSubject] = useState('')
  const [removed, setRemoved] = useState(null)
  const [status, setStatus] = useState('')
  const expanded = Boolean(useContext(CardContext)?.expanded)
  const [sortBy, setSortBy] = useState('due')
  const by = expanded ? sortBy : 'due'
  const [all, setAll] = useState(false)
  const [addedId, setAddedId] = useState(null)

  useEffect(() => {
    if (!removed) return undefined
    const id = setTimeout(() => setRemoved(null), 8000)
    return () => clearTimeout(id)
  }, [removed])

  const usedSubjects = useMemo(
    () => [...new Set(items.map((item) => subjectId(item.subject)).filter(Boolean))].sort(),
    [items],
  )
  const subjectChoices = useMemo(() => [...new Set([...usedSubjects, ...subjects])], [usedSubjects, subjects])
  const doneCount = items.filter((item) => item.done).length
  const filter = usedSubjects.includes(subject) ? subject : ''
  const everyGroup = groupBy(
    items.filter((item) => item.done === showDone && (!filter || subjectId(item.subject) === filter)),
    showDone ? 'due' : by,
    today,
  )
  const count = everyGroup.reduce((sum, group) => sum + group.items.length, 0)
  const short = !expanded && !all && count > FIRST + 2
  const first = new Set(everyGroup.flatMap((group) => group.items).slice(0, FIRST))
  // Whatever is in use stays in view, however late it is due.
  const kept = (item) => first.has(item) || [addedId, openId, editingId, focusId].includes(item.id)
  const groups = short
    ? everyGroup.map((group) => ({ ...group, total: group.items.length, items: group.items.filter(kept) })).filter((group) => group.items.length)
    : everyGroup
  const groupTitle = (id) =>
    by === 'due' ? t(`bucket_${id}`) : by === 'priority' ? t(`priority_${id}`) : by === 'subject' ? (id ? subjectName(id, lang) : t('plan_noSubject')) : ''

  function update(id, change) {
    setItems((list) => list.map((item) => (item.id === id ? normalizeAssignments([change(item)])[0] : item)))
  }

  function remove(item) {
    setItems((list) => list.filter((row) => row.id !== item.id))
    setRemoved(item)
    setOpenId(null)
    if (focusId === item.id) onFocus(null)
    setStatus(t('task_deleted', { name: item.title }))
  }

  return (
    <ToolCard
      id="assignments"
      icon={ListTodo}
      tint="bg-highlight-yellow"
      title={t('dash_tabAssignments')}
      summary={summary}
      action={
        !adding && (
          <button
            type="button"
            onClick={() => {
              setAdding(true)
              setEditingId(null)
            }}
            data-testid="add-task"
            className="tap btn btn-sm btn-quiet"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('add')}
          </button>
        )
      }
    >
      {adding && (
        <AssignmentForm
          initial={{ ...EMPTY_FORM, subject: filter }}
          subjects={subjectChoices}
          today={today}
          submitLabel={t('task_addSubmit')}
          onSubmit={(form) => {
            const item = newAssignment(form)
            setItems((list) => [...list, item])
            setAdding(false)
            setAddedId(item.id)
            setShowDone(false)
            setStatus(t('task_added', { name: item.title }))
          }}
          onCancel={() => setAdding(false)}
        />
      )}

      {items.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="seg" role="group" aria-label={t('dash_tabAssignments')}>
            <button type="button" className="tap" onClick={() => setShowDone(false)} aria-pressed={!showDone}>
              {t('task_open', { n: items.length - doneCount })}
            </button>
            <button type="button" className="tap" onClick={() => setShowDone(true)} aria-pressed={showDone}>
              {t('task_done', { n: doneCount })}
            </button>
          </div>
          {expanded && !showDone && (
            <div className="seg" role="group" aria-label={t('plan_sortBy')} data-testid="plan-sort">
              {SORTS.map((id) => (
                <button key={id} type="button" className="tap" onClick={() => setSortBy(id)} aria-pressed={sortBy === id}>
                  {t(`plan_sort_${id}`)}
                </button>
              ))}
            </div>
          )}
          {usedSubjects.length > 1 && (
            <select
              value={filter}
              onChange={(event) => setSubject(event.target.value)}
              aria-label={t('trials_filterSubject')}
              className="field !w-auto max-w-full"
            >
              <option value="">{t('trials_allSubjects')}</option>
              {usedSubjects.map((name) => (
                <option key={name} value={name}>
                  {subjectName(name, lang)}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      <p role="status" className="sr-only">
        {status}
      </p>
      {removed && (
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-graphite px-3 py-2 font-print text-[16.5px] text-paper dark:bg-paper dark:text-graphite">
          <span className="min-w-0 flex-1 truncate">{t('task_deleted', { name: removed.title })}</span>
          <button
            type="button"
            onClick={() => {
              setItems((list) => [...list, removed])
              setStatus(t('task_added', { name: removed.title }))
              setRemoved(null)
            }}
            className="tap shrink-0 underline underline-offset-2"
          >
            {t('task_undo')}
          </button>
        </div>
      )}

      {groups.length === 0 && !adding ? (
        <div className="grid justify-items-center gap-3 px-4 py-8 text-center">
          <ListTodo className="h-14 w-14 text-graphite/25 dark:text-paper/25" strokeWidth={1.5} aria-hidden="true" />
          <p className="title-card">{t(showDone ? 'task_noneDone' : 'task_none')}</p>
          {!items.length && (
            <div className="flex flex-wrap justify-center gap-2">
              {onSetup && (
                <button type="button" onClick={onSetup} data-testid="open-setup" className="tap btn btn-quiet">
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                  {t('flow_setupOpen')}
                </button>
              )}
              <Link to="/home" className="tap btn btn-quiet">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                {t('task_pickChapter')}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className={`mt-4 grid grid-cols-1 gap-5 ${expanded && groups.length > 1 ? 'lg:grid-cols-2 lg:items-start' : ''}`}>
          {groups.map((group) => (
            <div key={group.id}>
              {!showDone && groupTitle(group.id) && (
                <h3
                  className={`font-print text-[16px] ${
                    group.id === 'overdue' ? 'bad' : 'text-graphite-soft dark:text-paper/65'
                  }`}
                >
                  {groupTitle(group.id)}
                  <span className="ml-1.5 text-graphite-muted dark:text-paper/45">{group.total ?? group.items.length}</span>
                </h3>
              )}
              <ul className={`grid grid-cols-1 gap-2 ${showDone ? '' : 'mt-1.5'}`}>
                {group.items.map((item) =>
                  editingId === item.id ? (
                    <li key={item.id}>
                      <AssignmentForm
                        initial={item}
                        subjects={subjectChoices}
                        today={today}
                        submitLabel={t('account_save')}
                        onSubmit={(form) => {
                          update(item.id, (current) => ({ ...current, ...form }))
                          setEditingId(null)
                          setStatus(t('task_saved', { name: form.title.trim() }))
                        }}
                        onCancel={() => setEditingId(null)}
                      />
                    </li>
                  ) : (
                    <AssignmentRow
                      key={item.id}
                      item={item}
                      today={today}
                      wide={expanded}
                      focused={focusId === item.id}
                      open={openId === item.id}
                      onOpen={() => setOpenId((current) => (current === item.id ? null : item.id))}
                      onToggle={() => {
                        update(item.id, (current) => toggleDone(current, today))
                        if (!item.done && focusId === item.id) onFocus(null)
                        setStatus(t(item.done ? 'task_reopened' : 'task_ticked', { name: item.title }))
                      }}
                      onFocus={() => onFocus(focusId === item.id ? null : item.id)}
                      onEdit={() => {
                        setEditingId(item.id)
                        setAdding(false)
                      }}
                      onDelete={() => remove(item)}
                      onSteps={(steps) => update(item.id, (current) => ({ ...current, steps }))}
                    />
                  ),
                )}
              </ul>
            </div>
          ))}
          {!expanded && count > FIRST + 2 && (
            <button type="button" data-testid="plan-all" onClick={() => setAll(!all)} aria-expanded={all} className="tap btn btn-quiet justify-self-start">
              {t(all ? 'plan_showLess' : 'plan_showAll', { n: count })}
            </button>
          )}
        </div>
      )}
    </ToolCard>
  )
}
