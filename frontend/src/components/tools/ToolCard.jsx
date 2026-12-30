import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, GripVertical, X } from 'lucide-react'
import { useT } from '../../lib/i18n'

// Grows a small control's touch area to about 44px without changing how it
// looks, so a checkbox drawn at 20px is still easy to hit with a thumb.
export const HIT = "relative before:absolute before:-inset-2.5 before:content-['']"

// How the surroundings control a card: the board lets it move and minimize, a
// pop-up panel lets it close. Without either it is a plain card.
export const CardContext = createContext(null)

const CONTROL =
  'tap grid h-9 w-9 shrink-0 place-items-center rounded-lg text-graphite-muted transition-colors hover:bg-graphite/5 hover:text-graphite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school dark:text-paper/50 dark:hover:bg-white/10 dark:hover:text-paper'

const STEPS = [
  { direction: 'up', icon: ArrowUp, label: 'dash_moveUp' },
  { direction: 'down', icon: ArrowDown, label: 'dash_moveDown' },
  { direction: 'left', icon: ArrowLeft, label: 'dash_moveLeft' },
  { direction: 'right', icon: ArrowRight, label: 'dash_moveRight' },
]
const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

// Drag it, press the arrow keys on it, or tap it for buttons that do the same.
function MoveHandle({ tile }) {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  return (
    <div
      ref={wrapRef}
      className="relative -ml-2 shrink-0 sm:-ml-3"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
        if (!ARROWS[event.key]) return
        event.preventDefault()
        if (event.shiftKey) tile.onStepSize(ARROWS[event.key])
        else tile.onStep(ARROWS[event.key])
      }}
    >
      <button
        type="button"
        data-tile-handle
        aria-label={t('dash_moveTile', { name: tile.name })}
        aria-expanded={open}
        title={t('dash_moveHintGrid')}
        onClick={() => {
          if (!tile.wasDragged()) setOpen((value) => !value)
        }}
        className={`${CONTROL} cursor-grab !touch-none active:cursor-grabbing`}
      >
        <GripVertical className="h-5 w-5" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="group"
          aria-label={t('dash_moveTile', { name: tile.name })}
          className="absolute left-0 top-full z-10 mt-1 flex gap-1 rounded-xl border-2 border-graphite bg-paper p-1 shadow-lift dark:border-paper/30 dark:bg-surface-dark"
        >
          {STEPS.map(({ direction, icon: Icon, label }) => (
            <button
              key={direction}
              type="button"
              disabled={!tile.canStep(direction)}
              onClick={() => tile.onStep(direction)}
              aria-label={t(label)}
              title={t(label)}
              className={`${CONTROL} h-10 w-10 text-graphite disabled:cursor-not-allowed disabled:opacity-30 dark:text-paper`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// A tile on a computer is resized like a window, from any edge or corner. The
// strips reach a little past the border so they are easy to catch.
const EDGES = [
  { sides: 'n', at: '-top-1.5 inset-x-3 h-3 cursor-ns-resize' },
  { sides: 's', at: '-bottom-1.5 inset-x-3 h-3 cursor-ns-resize' },
  { sides: 'w', at: '-left-1.5 inset-y-3 w-3 cursor-ew-resize' },
  { sides: 'e', at: '-right-1.5 inset-y-3 w-3 cursor-ew-resize' },
  { sides: 'nw', at: '-left-1.5 -top-1.5 h-5 w-5 cursor-nwse-resize' },
  { sides: 'ne', at: '-right-1.5 -top-1.5 h-5 w-5 cursor-nesw-resize' },
  { sides: 'sw', at: '-bottom-1.5 -left-1.5 h-5 w-5 cursor-nesw-resize' },
  { sides: 'se', at: '-bottom-1.5 -right-1.5 h-6 w-6 cursor-nwse-resize' },
]

// The notebook card every desk tool sits in: a pasted note with a coloured tab
// for its icon, a handwritten title. Minimized,
// it is only the title row with `summary`, the one fact worth keeping in view.
// The body stays mounted, so a running timer or a half-filled form survives.
export default function ToolCard({
  id,
  icon: Icon,
  tint = 'bg-highlight-yellow',
  title,
  action,
  summary,
  className = '',
  children,
}) {
  const { t } = useT()
  const card = useContext(CardContext)
  const tile = card?.kind === 'tile' ? card : null
  const panel = card?.kind === 'panel' ? card : null
  const closed = Boolean(tile?.closed)
  const full = Boolean(tile?.expanded)
  // On a phone a tile fills the screen on its own, so it needs no box, no
  // handle to move it and no button to fold it away.
  const bare = Boolean(tile && !tile.wide && !tile.stacked && !full)
  const bodyId = `${id}-body`
  // Only a computer's board can be arranged.
  const boxed = Boolean(tile?.wide && !full)
  // On a phone a long title keeps its width and the button goes under it.
  const wraps = Boolean(tile && !tile.wide && !full && action)
  const opens = Boolean(tile && !full && tile.canOpen !== false)

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative scroll-mt-[136px] lg:scroll-mt-24 ${boxed ? 'h-full' : ''} ${boxed && closed ? 'flex flex-col justify-center' : ''} ${
        opens && !bare ? 'cursor-pointer transition-shadow hover:shadow-lift' : ''
      } ${
        panel ? 'p-4 sm:p-5' : bare ? 'pb-4 pt-2' : `sheet ${closed ? 'px-4 py-2.5 sm:px-5' : 'p-4 sm:p-5'}`
      } ${className}`}
    >
      <div data-tile-inner className={boxed ? 'flow-root origin-top-left' : undefined}>
        <div
          className={`flex items-center gap-2 sm:gap-2.5 ${wraps ? 'flex-wrap justify-between' : ''}`}
          data-tile-header={tile ? '' : undefined}
        >
          {boxed && <MoveHandle tile={tile} />}
          <div className={`flex min-w-0 items-center gap-2 sm:gap-2.5 ${wraps ? '' : 'flex-1'}`}>
            <span
              className={`h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite text-graphite dark:border-paper/25 ${tint} ${
                tile && full ? 'hidden sm:grid' : 'grid'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id={`${id}-title`}
              className={`min-w-0 flex-1 break-words font-hand font-bold leading-none text-graphite dark:text-paper ${bare ? 'text-[1.9rem]' : 'text-2xl'}`}
            >
              {opens ? (
                <button
                  type="button"
                  data-tile-open
                  onClick={tile.onExpand}
                  title={t('dash_fullSize', { name: tile.name })}
                  className="max-w-full break-words rounded-md pr-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school"
                >
                  {title}
                </button>
              ) : (
                title
              )}
            </h2>
          </div>
          {closed && summary && (
            <span className="max-w-[45%] shrink-0 truncate font-print text-[15.5px] tabular-nums text-graphite-muted dark:text-paper/55">
              {summary}
            </span>
          )}
          {!closed && action && <div className="shrink-0">{action}</div>}
          {tile && full && (
            <button
              type="button"
              data-tile-full
              onClick={tile.onExpand}
              aria-pressed={full}
              aria-label={t(full ? 'dash_shrink' : 'dash_fullSize', { name: tile.name })}
              title={t(full ? 'dash_shrink' : 'dash_fullSize', { name: tile.name })}
              className={`${CONTROL} ${full ? '-mr-2 bg-graphite/5 dark:bg-white/10' : ''}`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {boxed && (
            <button
              type="button"
              data-tile-toggle
              onClick={tile.onToggle}
              aria-expanded={!closed}
              aria-controls={bodyId}
              aria-label={t(closed ? 'dash_expand' : 'dash_minimize', { name: tile.name })}
              title={t(closed ? 'dash_expand' : 'dash_minimize', { name: tile.name })}
              className={`${CONTROL} ${tile.onRemove ? '' : '-mr-2'}`}
            >
              <ChevronDown
                className={`h-5 w-5 transition-transform motion-reduce:transition-none ${closed ? '' : 'rotate-180'}`}
                aria-hidden="true"
              />
            </button>
          )}
          {boxed && tile.onRemove && (
            <button
              type="button"
              data-tile-remove
              onClick={tile.onRemove}
              aria-label={t('tools_remove', { name: tile.name })}
              title={t('tools_remove', { name: tile.name })}
              className={`${CONTROL} -mr-2 hover:text-doodle-red`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {panel && (
            <button type="button" onClick={panel.onClose} aria-label={t('dash_close')} className={`${CONTROL} -mr-2`}>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div
          id={bodyId}
          hidden={closed}
          className="[container-type:inline-size]"
        >
          {children}
        </div>
      </div>
      {boxed && !closed && (
        <>
          <svg
            viewBox="0 0 10 10"
            className="pointer-events-none absolute bottom-1 right-1 h-3 w-3 text-graphite/35 dark:text-paper/35"
            aria-hidden="true"
          >
            <path d="M9 3 3 9M9 6.5 6.5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {EDGES.map(({ sides, at }) => (
            <span
              key={sides}
              role="presentation"
              data-tile-resize={sides}
              data-no-open
              title={sides === 'se' ? t('dash_resize') : undefined}
              onPointerDown={(event) => tile.onResize(event, sides)}
              onDoubleClick={tile.onResetSize}
              className={`absolute z-[2] touch-none ${at}`}
            />
          ))}
        </>
      )}
    </section>
  )
}
