import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MOST_EMPTY, COLS, arrange, arrangeMove, collides, landing, settle, stepOnGrid } from './tile-grid.js'

const at = (list, id) => list.find((item) => item.id === id)
const place = (list, id) => [at(list, id).x, at(list, id).y]
const clear = (list) => list.every((a) => a.x >= 0 && a.y >= 0 && a.x + a.w <= COLS && list.every((b) => a === b || !collides(a, b)))

// Two side by side, one under the left, one under the right.
const board = settle([
  { id: 'a', x: 0, y: 0, w: 23, h: 10 },
  { id: 'b', x: 24, y: 0, w: 23, h: 14 },
  { id: 'c', x: 0, y: 11, w: 23, h: 8 },
  { id: 'd', x: 24, y: 15, w: 23, h: 6 },
])

test('tiles without a place pack into the first gap they fit', () => {
  const packed = arrange([
    { id: 'a', w: 23, h: 10 },
    { id: 'b', w: 23, h: 14 },
    { id: 'c', w: 31, h: 12 },
    { id: 'd', w: 15, h: 5 },
  ])
  assert.deepEqual(place(packed, 'b'), [24, 0])
  assert.deepEqual(place(packed, 'c'), [0, 15])
  assert.deepEqual(place(packed, 'd'), [32, 15])
  assert.ok(clear(packed))
})

test('a growing tile pushes only what is under it, and lets it back', () => {
  const grown = arrange(board.map((item) => (item.id === 'a' ? { ...item, h: 20 } : item)))
  assert.deepEqual(place(grown, 'c'), [0, 21])
  assert.deepEqual(place(grown, 'd'), [24, 15])
  assert.deepEqual(place(arrange(board), 'c'), [0, 11])
})

test('a gap left on purpose stays', () => {
  const gap = settle(board.map((item) => (item.id === 'c' ? { ...item, y: 14 } : item)))
  assert.equal(at(gap, 'c').rest, false)
  assert.deepEqual(place(arrange(gap), 'c'), [0, 14])
})

test('resizing over a neighbour moves it and never changes its size', () => {
  const next = arrange(board, { ...at(board, 'a'), w: 30 })
  assert.ok(clear(next))
  for (const { id, w, h } of board) if (id !== 'a') assert.deepEqual([at(next, id).w, at(next, id).h], [w, h])
  assert.deepEqual(place(next, 'a'), [0, 0])
})

test('brushing a neighbour lands beside it, covering it trades places', () => {
  const from = at(board, 'a')
  const others = board.filter((item) => item.id !== 'a')
  const brushed = landing({ ...from, x: 4 }, from, others)
  assert.equal(brushed.x, 0)
  const over = landing({ ...from, x: 20 }, from, others)
  const swapped = arrangeMove(board, over, from)
  assert.deepEqual(place(swapped, 'b'), [0, 0])
  assert.ok(clear(swapped))
})

test('dragging down past half of the tile below swaps the two', () => {
  const from = at(board, 'a')
  const spot = landing({ ...from, y: 6 }, from, board.filter((item) => item.id !== 'a'))
  const next = arrangeMove(board, spot, from)
  assert.deepEqual(place(next, 'c'), [0, 0])
  assert.deepEqual(place(next, 'a'), [0, 9])
})

test('arrow keys step over free paper and past tiles in the way', () => {
  assert.equal(stepOnGrid(board, 'a', 'up'), null)
  assert.equal(stepOnGrid(board, 'a', 'left'), null)
  assert.deepEqual(place(stepOnGrid(board, 'c', 'up'), 'c'), [0, 0])
  assert.deepEqual(place(stepOnGrid(board, 'a', 'down'), 'c'), [0, 0])
  assert.deepEqual(place(stepOnGrid(board, 'a', 'right'), 'a'), [24, 0])
  assert.deepEqual(place(stepOnGrid(board, 'a', 'right'), 'b'), [0, 0])
})

test('nothing ever overlaps, wherever a tile is dropped or however it is resized', () => {
  for (const { id } of board) {
    const from = at(board, id)
    const others = board.filter((item) => item.id !== id)
    for (let x = 0; x < COLS; x += 3) {
      for (let y = 0; y < 30; y += 2) {
        assert.ok(clear(arrangeMove(board, landing({ ...from, x, y }, from, others), from)), `${id} to ${x},${y}`)
        const w = Math.min(COLS - from.x, 8 + x)
        assert.ok(clear(arrange(board, { ...from, w, h: 4 + y })), `${id} sized ${w}x${4 + y}`)
      }
    }
  }
})

test('a tile left far down is brought back up', () => {
  const at = (list) => Object.fromEntries(arrange(list).map((item) => [item.id, item.y]))
  assert.deepEqual(at([{ id: 'a', x: 0, y: 0, w: 20, h: 10 }, { id: 'b', x: 0, y: 200, w: 20, h: 10 }, { id: 'c', x: 24, y: 203, w: 20, h: 10 }]), {
    a: 0,
    b: 11 + MOST_EMPTY,
    c: 14 + MOST_EMPTY,
  })
  // Side by side with a tall one nothing is empty all the way across.
  assert.equal(at([{ id: 'a', x: 0, y: 0, w: 20, h: 90 }, { id: 'b', x: 24, y: 70, w: 20, h: 10 }]).b, 70)
  assert.equal(landing({ id: 'b', x: 0, y: 900, w: 20, h: 10 }, { x: 0, y: 12, w: 20, h: 10 }, [{ id: 'a', x: 0, y: 0, w: 20, h: 10 }]).y, 11 + MOST_EMPTY)
})
