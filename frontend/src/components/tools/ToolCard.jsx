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
        tile.onStep(ARROWS[event.key])
      }}
    >
      <button
        type="button"
        data-tile-handle
        aria-label={t('dash_moveTile', { name: tile.name })}
        aria-expanded={open}
        title={t('dash_moveHint')}
        onClick={() => {
          if (!tile.wasDragged()) setOpen((value) => !value)
        }}
        className={`${CONTROL} cursor-grab touch-none active:cursor-grabbing`}
      >
        <GripVertical className="h-5 w-5" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="group"
          aria-label={t('dash_moveTile', { name: tile.name })}
          className="absolute left-0 top-full z-10 mt-1 flex gap-1 rounded-xl border-2 border-graphite bg-paper p-1 shadow-lift dark:border-paper/30 dark:bg-surface-dark"
        >
          {STEPS.filter(({ direction }) => direction === 'up' || direction === 'down').map(
            ({ direction, icon: Icon, label }) => (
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
            ),
          )}
        </div>
      )}
    </div>
  )
}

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
  const sized = Boolean(tile?.height && !closed && !full)
  const opens = Boolean(tile && !full && tile.canOpen !== false)

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      style={sized ? { height: tile.height } : undefined}
      className={`relative scroll-mt-[136px] lg:scroll-mt-24 ${sized ? 'flex flex-col' : ''} ${
        opens && !bare ? 'cursor-pointer transition-shadow hover:shadow-lift' : ''
      } ${tile?.resizing ? 'ring-4 ring-doodle-blue/40' : ''} ${
        panel ? 'p-4 sm:p-5' : bare ? 'pb-4 pt-2' : `sheet ${closed ? 'px-4 py-2.5 sm:px-5' : 'p-4 sm:p-5'}`
      } ${className}`}
    >
      <div
        className="flex items-center gap-2 sm:gap-2.5"
        data-tile-header={tile ? '' : undefined}
      >
        {tile && !full && !bare && <MoveHandle tile={tile} />}
        <span
          className={`h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-graphite text-graphite dark:border-paper/25 ${tint} ${
            tile && !bare ? 'hidden sm:grid' : 'grid'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2
          id={`${id}-title`}
          className={`min-w-0 flex-1 font-hand font-bold leading-none text-graphite dark:text-paper ${bare ? 'text-[1.9rem]' : 'text-2xl'}`}
        >
          {opens ? (
            <button
              type="button"
              data-tile-open
              onClick={tile.onExpand}
              title={t('dash_fullSize', { name: tile.name })}
              className="max-w-full truncate rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school"
            >
              {title}
            </button>
          ) : (
            title
          )}
        </h2>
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
        {tile && !full && !bare && (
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
        {tile?.onRemove && !full && !bare && (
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
        data-lenis-prevent={sized ? '' : undefined}
        className={`[container-type:inline-size] ${sized ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]' : ''}`}
      >
        {children}
      </div>
      {tile?.wide && !full && !closed && (
        <span
          role="presentation"
          data-tile-resize
          data-no-open
          title={t('dash_resize')}
          onPointerDown={tile.onResize}
          onDoubleClick={tile.onResetSize}
          className={`absolute bottom-0 z-[2] grid h-6 w-6 touch-none place-items-end p-1 text-graphite/35 hover:text-graphite dark:text-paper/35 dark:hover:text-paper ${
            'right-0 cursor-nwse-resize'
          }`}
        >
          <svg viewBox="0 0 10 10" className="h-3 w-3" aria-hidden="true">
            <path d="M9 3 3 9M9 6.5 6.5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </section>
  )
}
