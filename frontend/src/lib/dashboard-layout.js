import { COLS, settle } from './tile-grid.js'

// How a student has arranged a board of tiles (the dashboard, the analysis
// page): one running order, each tile's own size, and which are minimized.
// A ready-made layout only gives an order and widths, in sixths of the board,
// and the tiles pack into any gap they fit. Once a tile is moved or resized on a
// computer, `spots` holds each tile's exact place on the board's grid (see
// tile-grid.js). A phone ignores all of it and shows the default order. Saved in
// this browser.
export const LAYOUT_KEY = 'sms-dashboard-layout'

export const GRID = 6
export const WIDTH_MIN = 2
export const HEIGHT_MIN = 160

export const TILES = ['assignments', 'notes', 'calendar', 'todo', 'papers', 'timer', 'saved']

export const DEFAULT_LAYOUT = {
  order: TILES,
  closed: [],
  // Taken off the board with their X and kept in the Tools tab instead.
  hidden: ['saved', 'todo'],
  // Width in grid columns, and a height in pixels when the student set one.
  sizes: {},
  widths: { assignments: 3, notes: 3, calendar: 4, todo: 2, papers: 2, timer: 2, saved: 2 },
}

const clampWidth = (value) => Math.min(GRID, Math.max(WIDTH_MIN, Math.round(Number(value) || 3)))

export function cleanLayout(value) {
  return cleanLayoutFor(DEFAULT_LAYOUT)(value)
}

// Stored layouts may come from an older version, so unknown tiles are dropped,
// new ones are added at the end and sizes out of range are pulled back in.
export const cleanLayoutFor = (defaults) => (value) => {
  const tiles = defaults.order
  if (!value || !Array.isArray(value.order)) return defaults
  const known = (list) => [...new Set(Array.isArray(list) ? list : [])].filter((id) => tiles.includes(id))
  const order = known(value.order)
  const sizes = {}
  for (const [id, size] of Object.entries(value.sizes && typeof value.sizes === 'object' ? value.sizes : {})) {
    if (!tiles.includes(id) || !size || typeof size !== 'object') continue
    const clean = {}
    if (size.w != null) clean.w = clampWidth(size.w)
    if (Number.isFinite(size.h) && size.h >= HEIGHT_MIN) clean.h = Math.round(size.h)
    if (Object.keys(clean).length) sizes[id] = clean
  }
  const spots = cleanSpots(value.spots, tiles)
  return {
    ...defaults,
    order: [...order, ...tiles.filter((id) => !order.includes(id))],
    closed: known(value.closed),
    hidden: Array.isArray(value.hidden) ? known(value.hidden) : defaults.hidden || [],
    sizes,
    ...(Object.keys(spots).length ? { spots } : {}),
  }
}

const whole = (value, min, max) => (Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : null)

function cleanSpots(value, tiles) {
  const spots = {}
  for (const [id, spot] of Object.entries(value && typeof value === 'object' ? value : {})) {
    if (!tiles.includes(id) || !spot || typeof spot !== 'object') continue
    const w = whole(spot.w, 6, COLS)
    const x = whole(spot.x, 0, COLS - (w ?? COLS))
    const y = whole(spot.y, 0, 2000)
    if (w == null || x == null || y == null) continue
    const h = whole(spot.h, 1, 400)
    spots[id] = { x, y, w, ...(h == null ? {} : { h }), rest: spot.rest === true }
  }
  return spots
}

export function widthOf(layout, id) {
  return layout.sizes?.[id]?.w ?? layout.widths?.[id] ?? 3
}

// Heights used to be saved in pixels, on rows about this tall.
const OLD_ROW = 26

// A tile's place and size on the grid. Without a place it has no x or y, and
// without a height of its own (`h: null`) it is as tall as its content.
export function spotOf(layout, id) {
  const spot = layout.spots?.[id]
  if (spot) return { id, ...spot, h: spot.h ?? null }
  const old = layout.sizes?.[id]?.h
  return { id, w: Math.round(((COLS + 1) * widthOf(layout, id)) / GRID) - 1, h: old ? Math.round(old / OLD_ROW) : null }
}

// Remembers where every tile on the board now sits. `placed` is the arranged
// board; `heights` says which tiles have a height set by hand. The running
// order follows.
export function setSpots(layout, placed, heights) {
  const settled = settle(placed)
  const ids = settled.map((item) => item.id)
  const spots = { ...layout.spots }
  for (const { id, x, y, w, rest } of settled) spots[id] = { x, y, w, ...(heights[id] ? { h: heights[id] } : {}), rest }
  return { ...layout, order: [...ids, ...layout.order.filter((id) => !ids.includes(id))], spots }
}

export function setClosed(layout, id, closed) {
  const others = layout.closed.filter((item) => item !== id)
  return { ...layout, closed: closed ? [...others, id] : others }
}

// Off the board into the Tools tab, or back onto the board where it was.
export function setHidden(layout, id, hidden) {
  const others = (layout.hidden || []).filter((item) => item !== id)
  return { ...layout, hidden: hidden ? [...others, id] : others }
}

export function isDefaultLayout(layout, defaults = DEFAULT_LAYOUT) {
  return (
    !layout.closed.length &&
    [...(layout.hidden || [])].sort().join() === [...(defaults.hidden || [])].sort().join() &&
    !Object.keys(layout.sizes || {}).length &&
    !Object.keys(layout.spots || {}).length &&
    layout.order.join() === defaults.order.join()
  )
}

// Ready-made arrangements of the dashboard, each for a way of working.
export const TEMPLATES = [
  { id: 'balanced', layout: DEFAULT_LAYOUT },
  {
    id: 'planner',
    layout: {
      ...DEFAULT_LAYOUT,
      order: ['assignments', 'todo', 'calendar', 'timer', 'notes', 'papers', 'saved'],
      closed: [],
      sizes: { assignments: { w: 4 }, todo: { w: 2 }, calendar: { w: 4 }, timer: { w: 2 }, notes: { w: 2 }, papers: { w: 2 }, saved: { w: 2 } },
    },
  },
  {
    id: 'study',
    layout: {
      ...DEFAULT_LAYOUT,
      order: ['notes', 'timer', 'assignments', 'saved', 'papers', 'calendar', 'todo'],
      closed: ['todo'],
      sizes: { notes: { w: 4 }, timer: { w: 2 }, assignments: { w: 4 }, saved: { w: 2 }, papers: { w: 3 }, calendar: { w: 3 }, todo: { w: 2 } },
    },
  },
  {
    id: 'exam',
    layout: {
      ...DEFAULT_LAYOUT,
      order: ['papers', 'timer', 'assignments', 'calendar', 'notes', 'todo', 'saved'],
      closed: ['notes', 'todo', 'saved'],
      sizes: { papers: { w: 4 }, timer: { w: 2 }, assignments: { w: 3 }, calendar: { w: 3 }, notes: { w: 2 }, todo: { w: 2 }, saved: { w: 2 } },
    },
  },
  {
    id: 'focus',
    layout: {
      ...DEFAULT_LAYOUT,
      order: ['assignments', 'timer', 'calendar', 'notes', 'papers', 'todo', 'saved'],
      closed: ['notes', 'papers', 'todo', 'saved'],
      sizes: { assignments: { w: 4 }, timer: { w: 2 }, calendar: { w: 6 }, notes: { w: 2 }, papers: { w: 2 }, todo: { w: 2 }, saved: { w: 2 } },
    },
  },
]

// Which template a layout is, if it is still one exactly.
export function templateOf(layout) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  if (Object.keys(layout.spots || {}).length) return null
  return (
    TEMPLATES.find(
      ({ layout: template }) =>
        same(layout.order, template.order) &&
        same([...layout.closed].sort(), [...template.closed].sort()) &&
        same(layout.sizes || {}, template.sizes || {}),
    )?.id ?? null
  )
}
