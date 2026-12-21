import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CardContext } from './ToolCard'
import { GRID, HEIGHT_MIN, WIDTH_MIN, heightOf, moveTile, setClosed, setSize, stepTile, widthOf } from '../../lib/dashboard-layout'
import { useT } from '../../lib/i18n'

const WIDE = '(min-width: 1024px)'
const DRAG_AFTER = 6
const EDGE = 90
const GAP = 20
// Rows of the computer grid are this tall; a tile spans as many as its height
// needs, so tiles of any height pack together without gaps.
const ROW = 4
// A lined board (the dashboard) uses the ruling of the paper instead: every
// tile starts and ends on a line, with one empty line between tiles.
export const LINE = 28

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const onChange = () => setWide(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return wide
}

// Send this just before changing a board's layout from outside (a template)
// so the tiles slide to their new places.
export const BOARD_ANIMATE = 'sms-board-animate'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A board of tiles. On a computer they sit on a grid six columns wide; each
// keeps its own width and height, and they pack into whatever gaps there are,
// so making one tile bigger moves the others but never resizes them. On a phone
// they stack, or show one at a time when the page has a tab bar.
//
// Each tile is rendered into an element of its own that is moved around the
// grid. React never sees the move, so a running timer, an open form or a
// half-typed task is still there after a tile changes place.
// Tiles taken off the board (`layout.hidden`) stay mounted in their own host,
// parked off the page, so a running timer keeps going and a half-typed task is
// kept. `parked` receives the hosts so the Tools tab can show one; there the
// tile acts as a pop-up panel, closed with `onParkedClose`.
export default function TileBoard({ tiles, layout, setLayout, active, stacked = false, lined = false, onRemove = null, parked = null, onParkedClose }) {
  const { t } = useT()
  const wide = useWide()
  const boardRef = useRef(null)
  const gridRef = useRef(null)
  const before = useRef(null)
  const dragged = useRef(false)
  const [drag, setDrag] = useState(null)
  const [resizing, setResizing] = useState(null)
  const [said, setSaid] = useState('')
  // The tile opened to full size, shown over the page. Its host element moves
  // into the overlay, so nothing inside it restarts.
  const [full, setFull] = useState(null)
  const overlayRef = useRef(null)

  const [hosts] = useState(() =>
    Object.fromEntries(
      tiles.map(({ id }) => {
        const host = document.createElement('div')
        host.className = 'min-w-0'
        host.dataset.tile = id
        return [id, host]
      }),
    ),
  )
  // Tiles moved to the Tools tab are not on the board at all.
  const onBoard = useMemo(() => layout.order.filter((id) => !(layout.hidden || []).includes(id)), [layout.order, layout.hidden])
  const shown = useMemo(
    () => (wide || stacked ? onBoard : [onBoard.includes(active) ? active : onBoard[0]].filter(Boolean)),
    [onBoard, wide, stacked, active],
  )
  const nameOf = (id) => tiles.find((tile) => tile.id === id)?.name
  if (parked) parked.current = hosts

  const fitAll = useRef(() => {})
  // Each host spans the rows its content needs. Measured, not rendered, so a
  // tile that grows (a new task, an opened chapter) takes its room at once.
  useEffect(() => {
    const row = lined ? LINE : ROW
    const gap = lined ? LINE : GAP
    const fit = (host) => {
      const inner = host.firstElementChild
      const section = inner?.querySelector('section')
      if (!wide || !inner || host.parentElement !== gridRef.current) {
        host.style.gridRowEnd = ''
        host.style.paddingBottom = ''
        if (section) section.style.minHeight = ''
        return
      }
      // The height the content needs, read from its last piece rather than the
      // box, so a box stretched down to the next line can still shrink again.
      let height = inner.getBoundingClientRect().height
      // A tile given a height is exactly that tall. Reading its box instead
      // would include the stretch to the line below, so it could never shrink.
      if (lined && section?.style.height) height = parseFloat(section.style.height)
      else if (lined && section) {
        const flow = [...section.children].filter((child) => !child.hidden && getComputedStyle(child).position !== 'absolute')
        const last = flow[flow.length - 1]
        const style = getComputedStyle(section)
        if (last) {
          height =
            last.getBoundingClientRect().bottom -
            section.getBoundingClientRect().top +
            parseFloat(style.paddingBottom) +
            parseFloat(style.borderBottomWidth)
        }
      }
      const span = Math.ceil((height + gap) / row)
      host.style.paddingBottom = `${gap}px`
      host.style.gridRowEnd = `span ${span}`
      if (lined && section) section.style.minHeight = `${span * row - gap}px`
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const host = entry.target.closest('[data-tile]')
        if (host) fit(host)
      }
    })
    fitAll.current = () => Object.values(hosts).forEach(fit)
    for (const host of Object.values(hosts)) {
      fit(host)
      const inner = host.firstElementChild
      if (!inner) continue
      observer.observe(inner)
      const section = inner.querySelector('section')
      if (section) for (const child of section.children) observer.observe(child)
    }
    return () => observer.disconnect()
    // Re-run when tiles come back from the Tools tab, so they are measured and
    // watched like the rest.
  }, [hosts, wide, full, lined, onBoard])

  // A height set by hand changes the box without changing what is inside it,
  // which the observer above cannot see, so the tile is fitted again here.
  // Without this a tile made taller kept its old floor and never shrank back.
  useLayoutEffect(() => fitAll.current(), [layout.sizes])

  useLayoutEffect(() => {
    const focused = document.activeElement
    for (const id of Object.keys(hosts)) {
      hosts[id].style.gridColumnEnd = wide ? `span ${widthOf(layout, id)}` : ''
    }
    const wanted = shown.filter((id) => id !== full).map((id) => hosts[id])
    const current = [...gridRef.current.children]
    if (wanted.length !== current.length || wanted.some((host, position) => host !== current[position])) {
      gridRef.current.replaceChildren(...wanted)
    }
    if (full && hosts[full].parentElement !== overlayRef.current) overlayRef.current.append(hosts[full])
    if (focused && focused !== document.activeElement && boardRef.current.contains(focused)) {
      focused.focus({ preventScroll: true })
    }

    // Tiles slide from where they were to where they are now.
    const old = before.current
    before.current = null
    if (!wide && !stacked && !old && !reduced()) {
      hosts[shown[0]]?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
        duration: 200,
        easing: 'ease-out',
      })
    }
    if (!old || reduced()) return
    for (const [id, host] of Object.entries(hosts)) {
      if (id === old.skip) continue
      host.getAnimations().forEach((animation) => animation.cancel())
      const now = host.getBoundingClientRect()
      // A tile coming back from the Tools tab was nowhere on the page, so it
      // has nothing to slide from.
      if (!old[id]?.width || !now.width) continue
      const x = old[id].left - now.left
      const y = old[id].top - now.top
      if (Math.abs(x) + Math.abs(y) > 1) {
        host.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        })
      }
    }
  }, [shown, hosts, full, wide, stacked, layout])

  // While a tile is full size the page behind it stays still, and Escape or the
  // backdrop puts it back.
  useEffect(() => {
    if (!full) return undefined
    const scrollY = window.scrollY
    document.documentElement.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setFull(null)
    }
    window.addEventListener('keydown', onKey)
    overlayRef.current?.querySelector('[data-tile-full]')?.focus()
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      window.scrollTo({ top: scrollY, behavior: 'instant' })
      requestAnimationFrame(() => hosts[full]?.querySelector('[data-tile-open]')?.focus({ preventScroll: true }))
    }
  }, [full, hosts])

  // Every change of place animates: each tile is measured where it is now
  // (mid-slide included) and slides from there to where it lands.
  const commit = useCallback(
    (next, skip = null) => {
      before.current = {
        ...Object.fromEntries(Object.entries(hosts).map(([id, host]) => [id, host.getBoundingClientRect()])),
        skip,
      }
      setLayout(next)
    },
    [hosts, setLayout],
  )

  useEffect(() => {
    const onAnimate = () => {
      before.current = Object.fromEntries(Object.entries(hosts).map(([id, host]) => [id, host.getBoundingClientRect()]))
    }
    window.addEventListener(BOARD_ANIMATE, onAnimate)
    return () => window.removeEventListener(BOARD_ANIMATE, onAnimate)
  }, [hosts])

  function step(id, direction) {
    const next = stepTile(layout, id, direction)
    if (!next) return
    commit(next)
    setSaid(t('dash_moved', { name: nameOf(id), n: next.order.indexOf(id) + 1, total: next.order.length }))
    requestAnimationFrame(() => hosts[id].scrollIntoView({ block: 'nearest' }))
  }

  // Dragging reorders live: when the pointer goes over another tile, the
  // dragged one takes its place and the rest slide out of the way.
  function tileUnder(id, x, y) {
    return shown.find((item) => {
      if (item === id || item === full) return false
      const rect = hosts[item].getBoundingClientRect()
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom - (wide ? GAP : 0)
    })
  }
  const latest = useRef(null)
  latest.current = { tileUnder, commit, layout }

  function startDrag(event, id) {
    if (event.button !== 0 || !event.isPrimary) return
    const onHandle = event.target.closest('[data-tile-handle]')
    const onHeader = event.target.closest('[data-tile-header]')
    // A finger on the title row scrolls the page, so touch drags by the grip.
    if (!onHandle && (!onHeader || event.pointerType !== 'mouse' || event.target.closest('button, a, input'))) return

    const start = { x: event.clientX, y: event.clientY }
    const point = { ...start }
    const original = layout
    let moving = false
    let passed = null
    let frame = 0
    dragged.current = false

    const show = () => {
      setDrag({ id, x: point.x, y: point.y })
      const { tileUnder: under, commit: save, layout: current } = latest.current
      const over = under(id, point.x, point.y)
      if (!over) {
        passed = null
        return
      }
      if (over === passed) return
      passed = over
      const order = current.order
      const later = order.indexOf(id) < order.indexOf(over)
      const rest = order.filter((item) => item !== id)
      save(moveTile(current, id, later ? rest[rest.indexOf(over) + 1] ?? null : over))
    }
    const scroll = () => {
      const top = 130
      const speed =
        point.y < top ? (point.y - top) / 6 : point.y > window.innerHeight - EDGE ? (point.y - window.innerHeight + EDGE) / 6 : 0
      if (speed) {
        window.scrollBy({ top: speed, behavior: 'instant' })
        show()
      }
      frame = requestAnimationFrame(scroll)
    }
    const move = (next) => {
      if (next.pointerId !== event.pointerId) return
      point.x = next.clientX
      point.y = next.clientY
      if (!moving) {
        if (Math.hypot(point.x - start.x, point.y - start.y) < DRAG_AFTER) return
        moving = true
        dragged.current = true
        document.body.style.userSelect = 'none'
        window.getSelection()?.removeAllRanges()
        frame = requestAnimationFrame(scroll)
      }
      next.preventDefault()
      show()
    }
    const finish = (keep) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      cancelAnimationFrame(frame)
      document.body.style.userSelect = ''
      setDrag(null)
      setTimeout(() => {
        dragged.current = false
      })
      if (!keep && moving) latest.current.commit(original)
    }
    const up = (next) => next.pointerId === event.pointerId && finish(true)
    const cancel = (next) => next.pointerId === event.pointerId && finish(false)
    const key = (next) => next.key === 'Escape' && finish(false)
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
  }

  // The corner grip sets this tile's own width, in grid columns, and height.
  // While dragging, the tile follows the pointer exactly; its place on the grid
  // snaps underneath, the others slide to make room, and on release the tile
  // settles into its place. Nothing else on the board changes size.
  function startResize(event, id) {
    if (event.button !== 0 || !event.isPrimary) return
    event.preventDefault()
    event.stopPropagation()
    const host = hosts[id]
    const section = host.querySelector('section')
    const box = host.getBoundingClientRect()
    const startHeight = section.getBoundingClientRect().height
    const grid = gridRef.current.getBoundingClientRect()
    const column = (grid.width - GAP * (GRID - 1)) / GRID
    const start = { x: event.clientX, y: event.clientY }
    let w = widthOf(layout, id)
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'nwse-resize'
    dragged.current = true
    host.style.zIndex = '5'
    let frame = 0
    const move = (moved) => {
      if (moved.pointerId !== event.pointerId) return
      const width = Math.min(grid.right - box.left, Math.max(column * 2 + GAP, moved.clientX - box.left + 12))
      const h = Math.max(HEIGHT_MIN, startHeight + moved.clientY - start.y)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        section.style.width = `${width}px`
        const snapped = Math.min(GRID, Math.max(WIDTH_MIN, Math.round((width + GAP) / (column + GAP))))
        if (snapped !== w) {
          w = snapped
          latest.current.commit(setSize(latest.current.layout, id, { w, h }, lined ? LINE : 0), id)
        } else {
          setLayout((current) => setSize(current, id, { h }, lined ? LINE : 0))
        }
        setResizing({ id, w })
      })
    }
    const up = (moved) => {
      if (moved.pointerId !== event.pointerId) return
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      cancelAnimationFrame(frame)
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
      setResizing(null)
      // Settle into the snapped width, then let the grid own it again.
      const target = host.getBoundingClientRect().width
      section.style.transition = reduced() ? '' : 'width 220ms cubic-bezier(0.22, 1, 0.36, 1)'
      section.style.width = `${target}px`
      setTimeout(() => {
        section.style.transition = ''
        section.style.width = ''
        host.style.zIndex = ''
      }, reduced() ? 0 : 240)
      setTimeout(() => {
        dragged.current = false
      })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  // A click on a tile's own surface opens it full size; buttons, links, fields
  // and the parts of a tile that are dragged keep doing their own thing.
  function openOnClick(event, id) {
    if (tiles.find((tile) => tile.id === id)?.fixed) return
    if (full === id || dragged.current || event.defaultPrevented) return
    if (window.getSelection()?.toString()) return
    if (event.target.closest('button, a, input, select, textarea, label, summary, [role="button"], [contenteditable], [data-no-open], dialog')) return
    setFull(id)
  }

  return (
    <div ref={boardRef} data-board className="relative mt-3 lg:mt-5">
      <div
        ref={gridRef}
        className="grid gap-5"
        style={
          wide
            ? { gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`, gridAutoRows: `${lined ? LINE : ROW}px`, gridAutoFlow: 'row dense', columnGap: GAP, rowGap: 0 }
            : undefined
        }
      />

      {tiles.map(({ id, name, node, fixed }) =>
        createPortal(
          <CardContext.Provider
            value={onBoard.includes(id) ? {
              kind: 'tile',
              name,
              wide,
              stacked,
              closed: wide && full !== id && layout.closed.includes(id),
              expanded: full === id,
              onExpand: () => setFull((current) => (current === id ? null : id)),
              canOpen: !fixed,
              onRemove: onRemove && (() => onRemove(id)),
              onToggle: () => commit((current) => setClosed(current, id, !current.closed.includes(id))),
              onStep: (direction) => step(id, direction),
              canStep: (direction) => Boolean(stepTile(layout, id, direction)),
              wasDragged: () => dragged.current,
              height: wide && full !== id ? heightOf(layout, id) : null,
              resizing: resizing?.id === id ? resizing.w : null,
              onResize: (event) => startResize(event, id),
              onResetSize: () => commit((current) => setSize(current, id, { h: null })),
            } : { kind: 'panel', onClose: onParkedClose }}
          >
            <div
              onPointerDown={onBoard.includes(id) ? (event) => startDrag(event, id) : undefined}
              onClick={onBoard.includes(id) ? (event) => openOnClick(event, id) : undefined}
              className={`transition-opacity ${drag?.id === id ? 'opacity-40' : ''}`}
            >
              {node}
            </div>
          </CardContext.Provider>,
          hosts[id],
          id,
        ),
      )}

      {drag &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-50 rounded-xl border-2 border-graphite bg-highlight-yellow px-4 py-2 font-hand text-xl font-bold text-graphite shadow-lift"
            style={{ transform: `translate(${drag.x + 12}px, ${drag.y - 20}px) rotate(-2deg)` }}
          >
            {nameOf(drag.id)}
          </div>,
          document.body,
        )}
      {createPortal(
        <div
          hidden={!full}
          role="dialog"
          aria-modal="true"
          aria-label={full ? nameOf(full) : undefined}
          data-lenis-prevent
          onClick={(event) => {
            if (event.target === event.currentTarget) setFull(null)
          }}
          className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-graphite/55 p-2 backdrop-blur-sm motion-safe:animate-[overlay-in_180ms_ease-out] sm:p-6"
        >
          <div
            ref={overlayRef}
            onClick={(event) => {
              if (event.target === event.currentTarget) setFull(null)
            }}
            className="mx-auto min-h-full max-w-7xl [&>div]:grid [&>div]:min-h-[calc(100dvh-1rem)] sm:[&>div]:min-h-[calc(100dvh-3rem)] [&>div>div]:grid [&_section.sheet]:bg-paper dark:[&_section.sheet]:bg-surface-dark"
          />
        </div>,
        document.body,
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  )
}
