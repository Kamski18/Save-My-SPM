// How a student has arranged a board of tiles (the dashboard, the analysis
// page): one running order, each tile's own size, and which are minimized.
// On a computer the tiles sit on a grid six columns wide and pack into any gap
// they fit, so resizing one tile never changes the size of another. A phone
// shows the same order as one column. Saved in this browser.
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
  return {
    ...defaults,
    order: [...order, ...tiles.filter((id) => !order.includes(id))],
    closed: known(value.closed),
    hidden: Array.isArray(value.hidden) ? known(value.hidden) : defaults.hidden || [],
    sizes,
  }
}

export function widthOf(layout, id) {
  return layout.sizes?.[id]?.w ?? layout.widths?.[id] ?? 3
}

export function heightOf(layout, id) {
  return layout.sizes?.[id]?.h ?? null
}

// A new size for one tile; `h: null` lets it fit its content again. On a lined
// board (`line`, the ruling in pixels) the height snaps so the tile's bottom
// edge lands on a line, one line short of a whole number of lines.
export function setSize(layout, id, { w, h }, line = 0) {
  const current = { ...layout.sizes?.[id] }
  if (w !== undefined) current.w = clampWidth(w)
  if (h === null) delete current.h
  else if (h !== undefined) {
    const snapped = line ? Math.round((h + line) / line) * line - line : Math.round(h / 10) * 10
    current.h = Math.max(line ? Math.ceil((HEIGHT_MIN + line) / line) * line - line : HEIGHT_MIN, snapped)
  }
  return { ...layout, sizes: { ...layout.sizes, [id]: current } }
}

// Puts a tile in front of `before`, or at the end without one.
export function moveTile(layout, id, before = null) {
  if (before === id) return layout
  const order = layout.order.filter((item) => item !== id)
  order.splice(before && order.includes(before) ? order.indexOf(before) : order.length, 0, id)
  return { ...layout, order }
}

// One place earlier or later, for the arrow keys and the move menu. Returns
// null when there is nowhere to go.
// Tiles kept in the Tools tab are skipped, so every step is one you can see.
export function stepTile(layout, id, direction) {
  const order = layout.order.filter((item) => item === id || !(layout.hidden || []).includes(item))
  const index = order.indexOf(id)
  const earlier = direction === 'up' || direction === 'left'
  if (earlier) return index <= 0 ? null : moveTile(layout, id, order[index - 1])
  if (index === -1 || index === order.length - 1) return null
  // Straight after the next tile you can see.
  return moveTile(layout, id, layout.order[layout.order.indexOf(order[index + 1]) + 1] ?? null)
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
  return (
    TEMPLATES.find(
      ({ layout: template }) =>
        same(layout.order, template.order) &&
        same([...layout.closed].sort(), [...template.closed].sort()) &&
        same(layout.sizes || {}, template.sizes || {}),
    )?.id ?? null
  )
}
