import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, Check, Plus, X } from 'lucide-react'
import { useT } from '../lib/i18n'
import { oneTap } from '../lib/one-tap'

// One list, two places: the landing page pins it to the notebook card and the
// tools page opens the same tasks at the top. Storage is this browser, no
// account, same as bookmarks.

const TODO_KEY = 'sms-landing-todos'

// The sample rows are written in the reader's language the first time only;
// after that they are the reader's own list and stay as saved.
const TODO_SEED = [
  { id: 'seed-add-maths', key: 'todoSeedAddMaths', done: true },
  { id: 'seed-chemistry-moles', key: 'todoSeedChemistry', done: true },
  { id: 'seed-sejarah-bab-4', key: 'todoSeedSejarah', done: false },
  { id: 'seed-physics-circuits', key: 'todoSeedPhysics', done: false },
]

function readTodos(t) {
  try {
    const saved = JSON.parse(localStorage.getItem(TODO_KEY) || 'null')
    if (Array.isArray(saved)) {
      return saved
        .filter((row) => row && typeof row.label === 'string')
        .map((row, index) => ({
          id: typeof row.id === 'string' ? row.id : `row-${index}`,
          label: row.label,
          done: Boolean(row.done),
        }))
    }
  } catch {
    // A blocked or corrupt store just starts from the sample list.
  }
  return TODO_SEED.map(({ key, ...row }) => ({ ...row, label: t(key) }))
}

// The notebook tone sits on the cream landing card; the page tone matches the
// tool cards, which follow the light and dark themes.
const TONES = {
  notebook: {
    row: 'min-h-9 gap-3 border-[#BFE3F0] py-1',
    box: "relative h-[21px] w-[21px] rounded-[5px] border-graphite before:absolute before:-inset-2.5 before:content-['']",
    idleBox: 'bg-paper hover:bg-highlight-green/40',
    text: 'font-print text-[19px] leading-none',
    idleText: 'text-graphite',
    doneText: 'text-graphite/70 line-through decoration-graphite/50',
    remove: 'text-graphite/60 hover:bg-highlight-pink/50 hover:text-graphite focus-visible:text-graphite',
    // The cream card stays paper in both themes, so its add row keeps ink.
    addBox: 'border-graphite/40 text-graphite/40',
    addButton:
      'border-graphite text-graphite disabled:border-graphite/25 disabled:text-graphite/55',
    addInput: 'text-graphite placeholder:text-graphite/60',
  },
  page: {
    // On the tools page the box and the cross get a thumb-sized touch area.
    row: 'min-h-11 gap-3 border-rule py-1.5 dark:border-rule-dark sm:min-h-10',
    box: "relative h-5 w-5 rounded-md border-graphite before:absolute before:-inset-2.5 before:content-[''] dark:border-paper/40",
    idleBox: 'bg-paper hover:bg-highlight-green/40 dark:bg-transparent',
    text: 'font-print text-[16.5px] leading-6',
    idleText: 'text-graphite dark:text-paper',
    doneText: 'text-graphite/70 line-through dark:text-paper/60',
    remove:
      "relative text-graphite-muted before:absolute before:-inset-2.5 before:content-[''] hover:text-doodle-red focus-visible:text-doodle-red dark:text-paper/40",
    addBox: 'border-graphite/40 text-graphite/40 dark:border-paper/25 dark:text-paper/35',
    addButton:
      'max-sm:px-3 max-sm:py-2 border-graphite text-graphite disabled:border-graphite/20 disabled:text-graphite/25 dark:border-paper/30 dark:text-paper dark:enabled:hover:text-graphite dark:disabled:border-paper/15 dark:disabled:text-paper/25',
    addInput: 'text-graphite placeholder:text-graphite/60 dark:text-paper dark:placeholder:text-paper/55',
  },
}

// With `onPlan` a line that is not done yet can move into the dashboard's plan.
export default function TodoList({ tone = 'notebook', className = '', onPlan = null }) {
  const style = TONES[tone] ?? TONES.notebook
  const { t } = useT()
  const [items, setShown] = useState(() => readTodos(t))
  const blocked = useRef(false)
  const [draft, setDraft] = useState('')
  const [moved, setMoved] = useState('')

  // The same list may be open in another tab: follow it, and change what is
  // stored now rather than write an older copy over it.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === TODO_KEY) setShown(readTodos(t))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [t])

  function setItems(change) {
    const next = change(blocked.current ? items : readTodos(t))
    setShown(next)
    try {
      localStorage.setItem(TODO_KEY, JSON.stringify(next))
    } catch {
      // Private mode: the list still works for this visit.
      blocked.current = true
    }
  }

  const add = (event) => {
    event.preventDefault()
    const label = draft.trim()
    if (!label) return
    setItems((list) => [
      ...list,
      { id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, label, done: false },
    ])
    setDraft('')
  }

  const toggle = (id) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    )

  const remove = (id) => setItems((list) => list.filter((item) => item.id !== id))

  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.id} className={`flex items-center border-b ${style.row}`}>
          <button
            type="button"
            onClick={(event) => {
              oneTap(event)
              const box = event.currentTarget
              // Animation code is fetched on the first tick, not with the page.
              import('../lib/motion')
                .then(({ burst, squish }) => {
                  if (!item.done) burst(box, { count: 9, spread: 32 })
                  squish(box, 0.22)
                })
                .catch(() => {})
              toggle(item.id)
            }}
            aria-pressed={item.done}
            aria-label={t(item.done ? 'todoMarkNotDone' : 'todoMarkDone', { task: item.label })}
            className={[
              'grid shrink-0 place-items-center border-2 transition-colors',
              style.box,
              item.done ? 'bg-doodle-green' : style.idleBox,
            ].join(' ')}
          >
            {item.done && <Check className="h-3.5 w-3.5 text-paper" strokeWidth={3.5} />}
          </button>
          <span className={['min-w-0 break-words', style.text, item.done ? style.doneText : style.idleText].join(' ')}>
            {item.label}
          </span>
          {onPlan && !item.done && (
            <button
              type="button"
              data-testid="todo-to-plan"
              onClick={(event) => {
                oneTap(event)
                burst(event.currentTarget, { count: 9, spread: 32 })
                onPlan(item.label)
                remove(item.id)
                setMoved(item.label)
              }}
              aria-label={t('flow_listToPlan', { task: item.label })}
              title={t('flow_listToPlan', { task: item.label })}
              className={`relative ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors before:absolute before:-inset-1.5 before:content-[''] ${style.remove} !text-graphite/70 hover:!bg-highlight-yellow hover:!text-graphite`}
            >
              <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={(event) => {
              oneTap(event)
              remove(item.id)
            }}
            aria-label={t('todoRemove', { task: item.label })}
            className={`${onPlan && !item.done ? 'ml-1.5' : 'ml-auto'} relative grid h-6 w-6 shrink-0 before:absolute before:-inset-2.5 before:content-[''] place-items-center rounded-md transition-colors ${style.remove}`}
          >
            <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          </button>
        </li>
      ))}

      <li className={`border-b ${style.row.split(' ').filter((token) => token.startsWith('border-')).join(' ')}`}>
        <form onSubmit={add} className="flex min-h-9 items-center gap-3 py-1">
          <span
            aria-hidden="true"
            className={`grid h-[21px] w-[21px] shrink-0 place-items-center rounded-[5px] border-2 border-dashed ${style.addBox}`}
          >
            <Plus className="h-3 w-3" strokeWidth={3.5} />
          </span>
          {/* The button leads the field so it sits on the left of the row, clear
              of the sticky notes taped over the right edge on the landing card. */}
          <button
            type="submit"
            disabled={!draft.trim()}
            className={`shrink-0 rounded-md border-2 px-2 py-1 font-print text-[15px] leading-none transition-colors enabled:hover:bg-highlight-green ${style.addButton}`}
          >
            {t('add')}
          </button>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t('todoPlaceholder')}
            aria-label={t('todoAddLabel')}
            maxLength={80}
            className={`w-0 min-w-0 flex-1 bg-transparent font-print text-[17px] leading-none focus:outline-none ${style.addInput}`}
          />
        </form>
      </li>
      {onPlan && (
        <li>
          <span role="status" className={moved ? 'block break-words pt-2 font-print text-[15.5px] leading-5 text-graphite-soft' : 'sr-only'}>
            {moved && t('flow_listMoved', { task: moved })}
          </span>
        </li>
      )}
    </ul>
  )
}
