// Where tiles sit on a board. The board is squared paper COLS squares wide; a
// tile covers whole squares and one empty square is left between tiles. All
// numbers here are squares, so none of this knows about pixels.
export const COLS = 47

// The most empty rows that stay under everything above. A tile can be set a
// little apart, but one dropped far down, or left there when the rest move away,
// does not leave a blank screen to scroll through.
export const MOST_EMPTY = 6

const acrossFrom = (a, b) => a.x <= b.x + b.w && b.x <= a.x + a.w
const levelWith = (a, b) => a.y <= b.y + b.h && b.y <= a.y + a.h
// Closer than the one empty square between two tiles counts as touching.
export const collides = (a, b) => acrossFrom(a, b) && levelWith(a, b)

const under = (item, list) => Math.max(0, ...list.filter((other) => acrossFrom(item, other)).map((other) => other.y + other.h + 1))
const byPlace = (a, b) => a.y - b.y || a.x - b.x

function firstGap(item, placed) {
  const rows = [0, ...placed.map((other) => other.y + other.h + 1)].sort((a, b) => a - b)
  const columns = [0, ...placed.map((other) => other.x + other.w + 1)].sort((a, b) => a - b)
  for (const y of rows) {
    for (const x of columns) {
      const spot = { ...item, x, y }
      if (x + item.w <= COLS && !placed.some((other) => collides(spot, other))) return spot
    }
  }
  return { ...item, x: 0, y: under({ ...item, x: 0 }, placed) }
}

function closeGaps(placed) {
  let floor = -1
  let up = 0
  const moved = new Map()
  for (const item of [...placed].sort(byPlace)) {
    up += Math.max(0, item.y - up - floor - 1 - MOST_EMPTY)
    moved.set(item.id, item.y - up)
    floor = Math.max(floor, item.y - up + item.h)
  }
  return up ? placed.map((item) => ({ ...item, y: moved.get(item.id) })) : placed
}

// Gives every tile a place. No tile ever changes size here. `rest` marks a tile
// that leans on whatever is above it, so it follows when that grows, shrinks or
// leaves; any other tile stays where it was put unless something needs the room.
// A tile without a place yet takes the first gap it fits. `active` is the one in
// the student's hand: it goes exactly where it says and the rest make way.
export function arrange(items, active = null) {
  const others = items.filter((item) => item.id !== active?.id)
  const placed = []
  for (const item of others.filter((one) => one.y != null).sort(byPlace)) {
    const floor = under(item, placed)
    const spot = { ...item, y: item.rest ? floor : Math.max(item.y, floor) }
    if (active && collides(spot, active)) spot.y = Math.max(floor, active.y + active.h + 1)
    placed.push(spot)
  }
  if (active) placed.push({ ...active })
  for (const item of others.filter((one) => one.y == null)) placed.push(firstGap(item, placed))
  return active ? placed : closeGaps(placed)
}

// Notes which tiles lean on another, for the next time they are arranged.
export function settle(placed) {
  return [...placed].sort(byPlace).map((item) => ({
    ...item,
    rest: item.y === under(item, placed.filter((other) => other.id !== item.id && other.y < item.y)),
  }))
}

const overlap = (start, size, otherStart, otherSize) => Math.min(start + size, otherStart + otherSize) - Math.max(start, otherStart)

// Where a dragged tile lands. Brushing against another tile slides it neatly
// beside it; covering more than half of one trades places with it.
export function landing(target, from, others) {
  const spot = {
    ...target,
    x: Math.min(COLS - target.w, Math.max(0, target.x)),
    y: Math.min(Math.max(-1, ...others.map((other) => other.y + other.h)) + 1 + MOST_EMPTY, Math.max(0, target.y)),
  }
  for (const other of [...others].sort(byPlace)) {
    if (!collides(spot, other)) continue
    const wide = overlap(spot.x, spot.w, other.x, other.w) / Math.min(spot.w, other.w)
    const tall = overlap(spot.y, spot.h, other.y, other.h) / Math.min(spot.h, other.h)
    if (wide < 0.5 && wide <= tall) {
      const x = spot.x + spot.w / 2 < other.x + other.w / 2 ? other.x - spot.w - 1 : other.x + other.w + 1
      if (x >= 0 && x + spot.w <= COLS && !others.some((one) => collides({ ...spot, x }, one))) {
        spot.x = x
        continue
      }
    }
    // Covering its neighbour in the same row: line up so the two can trade.
    if (levelWith(from, other) && !acrossFrom(from, other) && tall >= 0.5) {
      spot.x = from.x < other.x ? Math.min(COLS - spot.w, Math.max(spot.x, from.x + other.w + 1)) : Math.min(spot.x, other.x)
      continue
    }
    const cameFromAbove = acrossFrom(from, other) && from.y < other.y
    if (cameFromAbove && tall >= 0.5) spot.y = Math.max(spot.y, from.y + other.h + 1)
    else if (!cameFromAbove && spot.y > other.y && tall < 0.5) spot.y = other.y + other.h + 1
  }
  return spot
}

// Arranges the board around a dragged tile. The first tile it lands on takes
// the place it left, or moves over beside it, when it fits there.
export function arrangeMove(items, active, from) {
  const others = items.filter((item) => item.id !== active.id).sort(byPlace)
  const swap = others.find((item) => collides(item, active))
  if (!swap) return arrange(others, active)
  const rest = others.filter((item) => item !== swap)
  const free = (spot) =>
    spot.x >= 0 &&
    spot.x + spot.w <= COLS &&
    !collides(spot, active) &&
    ((spot.x === from.x && spot.w <= from.w) || !rest.some((item) => collides(spot, item)))
  const spot = [
    { ...swap, x: from.x, y: from.y },
    { ...swap, x: active.x + active.w + 1 },
    { ...swap, x: active.x - swap.w - 1 },
  ].find(free)
  return arrange(spot ? [...rest, spot] : others, active)
}

// One step with the arrow keys: a square over free paper, or past the tile that
// is in the way.
export function stepOnGrid(items, id, direction) {
  const from = items.find((item) => item.id === id)
  const others = items.filter((item) => item.id !== id).sort(byPlace)
  const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[direction]
  const spot = { ...from, x: from.x + dx, y: from.y + dy }
  if (spot.x < 0 || spot.y < 0 || spot.x + spot.w > COLS) return null
  const hit = others.find((other) => collides(spot, other))
  if (hit) {
    if (direction === 'up') spot.y = hit.y
    if (direction === 'down') spot.y = from.y + hit.h + 1
    if (direction === 'left') spot.x = hit.x
    if (direction === 'right') spot.x = Math.min(COLS, hit.x + hit.w) - spot.w
  }
  return arrangeMove(items, spot, from)
}
