import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CardContext } from './ToolCard'
import { setClosed, setSpots, spotOf } from '../../lib/dashboard-layout'
import { COLS, arrange, arrangeMove, landing, stepOnGrid } from '../../lib/tile-grid'
import { useT } from '../../lib/i18n'

const WIDE = '(min-width: 1024px)'
const DRAG_AFTER = 6
const EDGE = 90
// The room a tile's content is drawn for. In a narrower tile it is drawn at
// this width and made smaller, the way a picture of a page would be.
const FULL_WIDTH = 330
// Content never gets smaller than this, so it can still be read; the tile stops
// shrinking there instead of cutting anything off.
const SMALLEST = 0.6
const MIN_WIDTH = 232
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Tiles can be arranged only where there is room for more than one across.
export function useWide() {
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

const partsOf = (host) => {
  const section = host.querySelector('section')
  return { section, inner: section?.querySelector(':scope > [data-tile-inner]') }
}

// Draws a tile's content to fit a box `width` by `height` pixels, smaller when
// it has to be, and returns how tall the tile must be to show all of it.
// Without a height the tile is as tall as its content.
function fitContent(host, width, height = null) {
  const { section, inner } = partsOf(host)
  if (!inner) return height ?? 0
  const style = getComputedStyle(section)
  const sides = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth)
  const ends = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
  const room = width - sides
  const draw = (scale) => {
    inner.style.width = `${room / scale}px`
    inner.style.transform = scale < 1 ? `scale(${scale})` : ''
    return Math.ceil(inner.offsetHeight * scale + ends)
  }
  const largest = Math.min(1, room / FULL_WIDTH)
  let need = draw(largest)
  if (height == null || need <= height) return need
  let low = Math.min(SMALLEST, largest)
  need = draw(low)
  if (need >= height) return need
  let high = largest
  for (let step = 0; step < 5; step += 1) {
    const middle = (low + high) / 2
    if (draw(middle) <= height) low = middle
    else high = middle
  }
  return draw(low)
}

function clearBox(host) {
  Object.assign(host.style, { position: '', left: '', top: '', width: '', height: '', transition: '' })
  const { inner } = partsOf(host)
  if (inner) Object.assign(inner.style, { width: '', transform: '' })
}

// A board of tiles. On a computer they sit on squared paper: a tile can be
// dragged anywhere and resized from any edge or corner, and lands on the
// squares. The others make way but never change size. On a phone they stay in
// one column in a fixed order, or show one at a time when the page has a tab bar.
//
// While a tile is dragged or resized nothing goes through React: its box is
// moved directly, once per frame, and the layout is saved when it is let go.
//
// Each tile is rendered into an element of its own. React never sees it move,
// so a running timer, an open form or a half-typed task is still there after a
// tile changes place.
// Tiles taken off the board (`layout.hidden`) stay mounted in their own host,
// parked off the page, so a running timer keeps going and a half-typed task is
// kept. `parked` receives the hosts so the Tools tab can show one; there the
// tile acts as a pop-up panel, closed with `onParkedClose`.
export default function TileBoard({ tiles, layout, setLayout, active, stacked = false, onRemove = null, parked = null, onParkedClose }) {
  const { t } = useT()
  const wide = useWide()
  const boardRef = useRef(null)
  const gridRef = useRef(null)
  const before = useRef(null)
  const dragged = useRef(false)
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

  const targetRef = useRef(null)
  // The board as last arranged, in squares, and what is being dragged on it.
  const placed = useRef([])
  const gesture = useRef(null)
  // How tall each tile came out, in squares, and what that was measured from.
  const measured = useRef({})
  const live = useRef(null)
  live.current = { layout, onBoard, full }

  const cellOf = () => gridRef.current.clientWidth / COLS

  // The height in squares a tile needs for a width and, if set, a height.
  const rowsFor = useCallback(
    (id, w, h) => {
      const cell = cellOf()
      const key = `${w}/${h}/${cell}`
      const known = measured.current[id]
      if (known && (known.key === key || hosts[id].parentElement !== gridRef.current)) return known.rows
      const need = fitContent(hosts[id], w * cell, h == null ? null : h * cell)
      const rows = Math.max(h ?? 0, Math.ceil((need - 1) / cell))
      const { inner } = partsOf(hosts[id])
      measured.current[id] = { key, rows, tall: inner?.offsetHeight, wide: inner?.offsetWidth }
      return rows
    },
    [hosts],
  )

  // Every tile on the board with its place and its height as it is now.
  const itemsNow = useCallback(() => {
    const { layout: now, onBoard: ids, full: opened } = live.current
    return ids.map((id) => {
      const spot = spotOf(now, id)
      const closed = now.closed.includes(id) && opened !== id
      return { ...spot, h: rowsFor(id, spot.w, closed ? null : spot.h) }
    })
  }, [rowsFor])

  // Puts the tiles where `next` says. A tile that changes place slides there
  // from wherever it is, mid-slide included.
  const paint = useCallback(
    (next, { slide = false, skip = null } = {}) => {
      const cell = cellOf()
      const old = Object.fromEntries(placed.current.map((item) => [item.id, item]))
      const board = gridRef.current.getBoundingClientRect()
      const seen = {}
      if (slide && !reduced()) {
        for (const { id, x, y } of next) {
          if (id !== skip && old[id] && (old[id].x !== x || old[id].y !== y)) seen[id] = hosts[id].getBoundingClientRect()
        }
      }
      for (const { id, x, y, w, h } of next) {
        if (id === skip || hosts[id].parentElement !== gridRef.current) continue
        Object.assign(hosts[id].style, {
          position: 'absolute',
          left: `${x * cell}px`,
          top: `${y * cell}px`,
          width: `${w * cell}px`,
          height: `${h * cell}px`,
        })
        if (!seen[id]) continue
        hosts[id].getAnimations().forEach((animation) => animation.cancel())
        const from = `translate(${seen[id].left - board.left - x * cell}px, ${seen[id].top - board.top - y * cell}px)`
        hosts[id].animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: EASE })
      }
      placed.current = next
      const bottom = Math.max(0, ...next.map((item) => item.y + item.h)) * cell
      // The page does not get shorter under a tile that is still being dragged.
      const least = gesture.current ? parseFloat(gridRef.current.style.height) || 0 : 0
      gridRef.current.style.height = `${Math.max(bottom, least)}px`
    },
    [hosts],
  )

  // The board follows its own width, and every tile its content: a new task or
  // an opened chapter takes its room at once.
  useEffect(() => {
    if (!wide) return undefined
    const observer = new ResizeObserver((entries) => {
      let changed = false
      for (const { target } of entries) {
        if (target === gridRef.current) {
          if (measured.current.width !== target.clientWidth) changed = true
          measured.current.width = target.clientWidth
          continue
        }
        const id = target.closest('[data-tile]')?.dataset.tile
        const known = measured.current[id]
        if (!known || id === gesture.current?.id || hosts[id].parentElement !== gridRef.current) continue
        if (known.tall === target.offsetHeight && known.wide === target.offsetWidth) continue
        delete measured.current[id]
        changed = true
      }
      // With a tile in hand, whatever changed is measured again when it is let go.
      if (changed && !gesture.current) paint(arrange(itemsNow()))
    })
    observer.observe(gridRef.current)
    for (const id of onBoard) {
      const { inner } = partsOf(hosts[id])
      if (inner) observer.observe(inner)
    }
    return () => observer.disconnect()
  }, [hosts, wide, onBoard, full, itemsNow, paint])

  useLayoutEffect(() => {
    const focused = document.activeElement
    const wanted = shown.filter((id) => id !== full).map((id) => hosts[id])
    const current = [...gridRef.current.children].filter((child) => child !== targetRef.current)
    for (const [id, host] of Object.entries(hosts)) {
      if (!wide || !wanted.includes(host)) clearBox(host)
      if (!wide) delete measured.current[id]
    }
    if (wanted.length !== current.length || wanted.some((host, position) => host !== current[position])) {
      gridRef.current.replaceChildren(targetRef.current, ...wanted)
    }
    if (full && hosts[full].parentElement !== overlayRef.current) overlayRef.current.append(hosts[full])
    if (focused && focused !== document.activeElement && boardRef.current.contains(focused)) {
      focused.focus({ preventScroll: true })
    }

    const old = before.current
    before.current = null
    if (wide) {
      // A minimized tile is only its title row, so it is measured again.
      for (const id of old?.changed || []) delete measured.current[id]
      if (!gesture.current) paint(arrange(itemsNow()), { slide: Boolean(old) })
      return
    }
    gridRef.current.style.height = ''
    placed.current = []

    if (!stacked && !old && !reduced()) {
      hosts[shown[0]]?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
        duration: 200,
        easing: 'ease-out',
      })
    }
  }, [shown, hosts, full, wide, stacked, layout, itemsNow, paint])

  // While a tile is full size the page behind it stays still, and Escape or the
  // backdrop puts it back.
  useEffect(() => {
    if (!full) return undefined
    const scrollY = window.scrollY
    const page = document.getElementById('root')
    document.documentElement.style.overflow = 'hidden'
    page.inert = true
    const onKey = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setFull(null)
    }
    window.addEventListener('keydown', onKey)
    overlayRef.current?.querySelector('[data-tile-full]')?.focus()
    return () => {
      document.documentElement.style.overflow = ''
      page.inert = false
      window.removeEventListener('keydown', onKey)
      window.scrollTo({ top: scrollY, behavior: 'instant' })
      requestAnimationFrame(() => hosts[full]?.querySelector('[data-tile-open]')?.focus({ preventScroll: true }))
    }
  }, [full, hosts])

  // Every change of place animates, from where each tile is now. `changed`
  // names tiles whose content changed with the layout.
  const commit = useCallback(
    (next, changed = []) => {
      before.current = { changed }
      setLayout(next)
    },
    [setLayout],
  )

  useEffect(() => {
    const onAnimate = () => {
      before.current = { changed: [] }
    }
    window.addEventListener(BOARD_ANIMATE, onAnimate)
    return () => window.removeEventListener(BOARD_ANIMATE, onAnimate)
  }, [])

  // Saves where everything on the board is. `size` sets one tile's own height,
  // or `null` to let it fit its content again.
  function save(next, size = {}) {
    const heights = Object.fromEntries(next.map(({ id }) => [id, id in size ? size[id] : spotOf(layout, id).h]))
    commit((current) => setSpots(current, next, heights))
  }

  function step(id, direction) {
    const next = stepOnGrid(placed.current, id, direction)
    if (!next) return
    save(next)
    const spot = next.find((item) => item.id === id)
    setSaid(t('dash_movedGrid', { name: nameOf(id), x: spot.x + 1, y: spot.y + 1 }))
    requestAnimationFrame(() => hosts[id].scrollIntoView({ block: 'nearest' }))
  }

  // Shift and an arrow key: one square wider, narrower, taller or shorter.
  function stepSize(id, direction) {
    const from = placed.current.find((item) => item.id === id)
    if (!from || layout.closed.includes(id)) return
    const cell = cellOf()
    const w = from.w + (direction === 'right') - (direction === 'left')
    const h = from.h + (direction === 'down') - (direction === 'up')
    if (w * cell < MIN_WIDTH || from.x + w > COLS || h < 2) return
    const spot = { ...from, w, h: rowsFor(id, w, h) }
    save(arrange(placed.current, spot), { [id]: spot.h })
    setSaid(t('dash_sized', { name: nameOf(id), w: spot.w, h: spot.h }))
  }

  // Follows one pointer from press to release. `begin` runs once it has really
  // moved, `frame` at most once per screen frame with the pointer's place, also
  // while the page scrolls under it, and `end` with whether to keep the result.
  // A clear sheet over the page holds the cursor meanwhile: setting it on the body
  // would restyle the whole page and make the tile stutter as it is picked up.
  function track(event, { threshold, cursor = 'grabbing', begin, frame, end }) {
    const start = { x: event.clientX, y: event.clientY }
    const point = { ...start }
    let moving = false
    let dirty = false
    let request = 0
    let scrolled = window.scrollY
    const sheet = document.createElement('div')
    const noSelect = (next) => next.preventDefault()
    const noMenu = (next) => moving && next.preventDefault()
    dragged.current = false
    const tick = () => {
      const speed =
        point.y < 130 ? (point.y - 130) / 6 : point.y > window.innerHeight - EDGE ? (point.y - window.innerHeight + EDGE) / 6 : 0
      if (speed && point.y !== start.y) window.scrollBy({ top: speed, behavior: 'instant' })
      if (window.scrollY !== scrolled) dirty = true
      scrolled = window.scrollY
      if (dirty) frame(point)
      dirty = false
      request = requestAnimationFrame(tick)
    }
    const move = (next) => {
      if (next.pointerId !== event.pointerId) return
      // Let go outside the window, or while a menu was open: it lands where it is.
      if (!(next.buttons & 1)) {
        finish(true)
        return
      }
      point.x = next.clientX
      point.y = next.clientY
      if (!moving) {
        if (Math.hypot(point.x - start.x, point.y - start.y) < threshold) return
        moving = true
        dragged.current = true
        sheet.style.cssText = `position:fixed;inset:0;z-index:60;cursor:${cursor}`
        document.body.append(sheet)
        window.getSelection()?.removeAllRanges()
        begin()
        request = requestAnimationFrame(tick)
      }
      next.preventDefault()
      dirty = true
    }
    const finish = (keep) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key, true)
      stop.current = null
      cancelAnimationFrame(request)
      window.removeEventListener('selectstart', noSelect)
      window.removeEventListener('contextmenu', noMenu, true)
      sheet.remove()
      setTimeout(() => {
        dragged.current = false
      })
      if (!moving) return
      if (keep && dirty) frame(point)
      end(keep)
    }
    const up = (next) => next.pointerId === event.pointerId && finish(true)
    const cancel = (next) => next.pointerId === event.pointerId && finish(false)
    const key = (next) => {
      if (next.key !== 'Escape') return
      next.preventDefault()
      finish(false)
    }
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key, true)
    window.addEventListener('selectstart', noSelect)
    window.addEventListener('contextmenu', noMenu, true)
    stop.current = () => finish(false)
  }
  // Leaving the page, or a window made phone sized, lets go of the tile.
  const stop = useRef(null)
  useEffect(() => () => stop.current?.(), [wide])

  // Shows the squares and where the tile will land while it is in hand.
  function hold(id, kind) {
    const host = hosts[id]
    host.getAnimations().forEach((animation) => animation.cancel())
    host.style.transition = ''
    host.dataset.held = kind
    boardRef.current.dataset.held = kind
    gesture.current = { id }
  }

  function showTarget({ x, y, w, h }) {
    const cell = cellOf()
    Object.assign(targetRef.current.style, { left: `${x * cell}px`, top: `${y * cell}px`, width: `${w * cell}px`, height: `${h * cell}px` })
  }

  // The tile glides the last few pixels onto the squares.
  function release(id, next, size) {
    const host = hosts[id]
    gesture.current = null
    delete host.dataset.held
    delete boardRef.current.dataset.held
    delete measured.current[id]
    if (!reduced()) {
      host.style.transition = ['left', 'top', 'width', 'height'].map((side) => `${side} 180ms ${EASE}`).join(', ')
      setTimeout(() => {
        if (gesture.current?.id !== id) host.style.transition = ''
      }, 200)
    }
    if (next) save(next, size)
    else paint(arrange(itemsNow()), { slide: true })
  }

  const samePlace = (a, b) => a && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h

  // Dragging on the grid: the tile stays under the pointer, the squares it will
  // land on are marked, and the others make way as soon as that changes.
  function startMove(event, id) {
    const host = hosts[id]
    const box = host.getBoundingClientRect()
    const grab = { x: event.clientX - box.left, y: event.clientY - box.top }
    let base = []
    let from = null
    let spot = null
    let next = null
    track(event, {
      threshold: DRAG_AFTER,
      begin: () => {
        base = placed.current
        from = base.find((item) => item.id === id)
        hold(id, 'move')
      },
      frame: (point) => {
        const cell = cellOf()
        const board = gridRef.current.getBoundingClientRect()
        const left = Math.min(board.width - from.w * cell, Math.max(0, point.x - grab.x - board.left))
        const top = Math.max(0, point.y - grab.y - board.top)
        host.style.left = `${left}px`
        host.style.top = `${top}px`
        const wanted = landing(
          { ...from, x: Math.round(left / cell), y: Math.round(top / cell) },
          from,
          base.filter((item) => item.id !== id),
        )
        if (samePlace(spot, wanted)) return
        spot = wanted
        showTarget(spot)
        next = arrangeMove(base, spot, from)
        paint(next, { slide: true, skip: id })
      },
      end: (keep) => release(id, keep && next),
    })
  }

  // Resizing works like a window: the edges being pulled follow the pointer and
  // the opposite ones stay where they are. The content is redrawn to fit on
  // every frame, and the tile stops where it could no longer be read.
  function startResize(event, id, sides) {
    if (event.button !== 0 || !event.isPrimary) return
    event.preventDefault()
    event.stopPropagation()
    const host = hosts[id]
    const start = { x: event.clientX, y: event.clientY - gridRef.current.getBoundingClientRect().top }
    let base = []
    let from = null
    let box = null
    let spot = null
    let next = null
    track(event, {
      threshold: 2,
      cursor: getComputedStyle(event.target).cursor,
      begin: () => {
        const cell = cellOf()
        base = placed.current
        from = base.find((item) => item.id === id)
        box = { left: from.x * cell, top: from.y * cell, right: (from.x + from.w) * cell, bottom: (from.y + from.h) * cell }
        hold(id, 'resize')
      },
      frame: (point) => {
        const cell = cellOf()
        const board = gridRef.current.getBoundingClientRect()
        const dx = point.x - start.x
        const dy = point.y - board.top - start.y
        let { left, top, right, bottom } = box
        if (sides.includes('w')) left = Math.max(0, Math.min(right - MIN_WIDTH, left + dx))
        if (sides.includes('e')) right = Math.min(board.width, Math.max(left + MIN_WIDTH, right + dx))
        if (sides.includes('n')) top = Math.max(0, Math.min(bottom - cell * 2, top + dy))
        if (sides.includes('s')) bottom = Math.max(top + cell * 2, bottom + dy)
        const need = fitContent(host, right - left, bottom - top)
        if (need > bottom - top) {
          if (sides.includes('n')) top = Math.max(0, bottom - need)
          bottom = top + need
        }
        Object.assign(host.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` })

        // Only the pulled edges look for a new line to sit on.
        const least = Math.ceil(MIN_WIDTH / cell)
        let x = from.x
        let w = from.w
        if (sides.includes('w')) {
          x = Math.max(0, Math.min(from.x + from.w - least, Math.round(left / cell)))
          w = from.x + from.w - x
        } else if (sides.includes('e')) w = Math.min(COLS - x, Math.max(least, Math.round(right / cell) - x))
        let y = Math.round(top / cell)
        let h = Math.max(Math.round(bottom / cell) - y, need >= bottom - top ? Math.ceil((need - 1) / cell) : 1)
        if (sides.includes('n') && bottom === box.bottom) {
          y = Math.max(0, from.y + from.h - h)
          h = from.y + from.h - y
        }
        const wanted = { ...from, x, y, w, h }
        if (samePlace(spot, wanted)) return
        spot = wanted
        showTarget(spot)
        next = arrange(base, spot)
        paint(next, { slide: true, skip: id })
      },
      end: (keep) => {
        release(id, keep && next, { [id]: spot?.h })
      },
    })
  }

  function startDrag(event, id) {
    if (event.button !== 0 || !event.isPrimary) return
    const onHandle = event.target.closest('[data-tile-handle]')
    const onHeader = event.target.closest('[data-tile-header]')
    // A finger on the title row scrolls the page, so touch drags by the grip.
    if (!onHandle && (!onHeader || event.pointerType !== 'mouse' || event.target.closest('button, a, input'))) return
    startMove(event, id)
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
      <div ref={gridRef} data-grid className={wide ? 'relative' : 'grid gap-5'} style={{ '--cells': COLS }}>
        <div ref={targetRef} data-tile-target aria-hidden="true" />
      </div>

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
              onToggle: () => commit((current) => setClosed(current, id, !current.closed.includes(id)), [id]),
              onStep: (direction) => step(id, direction),
              onStepSize: (direction) => stepSize(id, direction),
              canStep: (direction) => placed.current.length === 0 || Boolean(stepOnGrid(placed.current, id, direction)),
              wasDragged: () => dragged.current,
              onResize: (event, sides) => startResize(event, id, sides),
              onResetSize: () => save(placed.current, { [id]: null }),
            } : { kind: 'panel', onClose: onParkedClose }}
          >
            <div
              onPointerDown={wide && onBoard.includes(id) ? (event) => startDrag(event, id) : undefined}
              onClick={onBoard.includes(id) ? (event) => openOnClick(event, id) : undefined}
              className="h-full"
            >
              {node}
            </div>
          </CardContext.Provider>,
          hosts[id],
          id,
        ),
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
