import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_LAYOUT,
  TILES,
  cleanLayout,
  isDefaultLayout,
  setClosed,
  setSpots,
  spotOf,
} from './dashboard-layout.js'

test('a broken or older layout is repaired without losing a tile', () => {
  assert.equal(cleanLayout(null), DEFAULT_LAYOUT)
  assert.equal(cleanLayout({ order: 'x' }), DEFAULT_LAYOUT)
  const fixed = cleanLayout({
    order: ['timer', 'gone', 'timer', 'notes'],
    right: ['gone'],
    closed: ['notes', 'gone'],
    sizes: { timer: { w: 99, h: 20 }, gone: { w: 3 }, notes: 'x' },
  })
  assert.deepEqual([...fixed.order].sort(), [...TILES].sort())
  assert.deepEqual(fixed.order.slice(0, 2), ['timer', 'notes'])
  assert.deepEqual(fixed.closed, ['notes'])
  assert.deepEqual(fixed.sizes, { timer: { w: 6 } })
})

test('older saved sizes become squares of the grid', () => {
  const old = cleanLayout({ order: TILES, closed: [], sizes: { notes: { w: 4, h: 520 } } })
  assert.deepEqual(spotOf(old, 'notes'), { id: 'notes', w: 31, h: 20 })
  assert.deepEqual(spotOf(old, 'timer'), { id: 'timer', w: 15, h: null })
})

test('places on the grid are saved, cleaned and set the running order', () => {
  const placed = [
    { id: 'notes', x: 0, y: 0, w: 20, h: 10 },
    { id: 'assignments', x: 0, y: 11, w: 20, h: 9 },
    { id: 'timer', x: 21, y: 4, w: 15, h: 8 },
  ]
  const saved = setSpots(DEFAULT_LAYOUT, placed, { notes: 10 })
  assert.deepEqual(saved.order.slice(0, 3), ['notes', 'timer', 'assignments'])
  assert.deepEqual(saved.spots.notes, { x: 0, y: 0, w: 20, h: 10, rest: true })
  assert.deepEqual(saved.spots.assignments, { x: 0, y: 11, w: 20, rest: true })
  assert.deepEqual(saved.spots.timer, { x: 21, y: 4, w: 15, rest: false })
  assert.equal(isDefaultLayout(saved), false)
  assert.deepEqual(cleanLayout(JSON.parse(JSON.stringify(saved))).spots, saved.spots)
  const broken = cleanLayout({ order: TILES, spots: { notes: { x: 90, y: -4, w: 99 }, timer: { x: 'a', y: 1, w: 9 }, gone: { x: 1, y: 1, w: 9 } } })
  assert.deepEqual(broken.spots, { notes: { x: 0, y: 0, w: 47, rest: false } })
})

test('minimizing and spotting a changed layout', () => {
  assert.equal(isDefaultLayout(DEFAULT_LAYOUT), true)
  const closed = setClosed(DEFAULT_LAYOUT, 'timer', true)
  assert.deepEqual(closed.closed, ['timer'])
  assert.equal(isDefaultLayout(closed), false)
  assert.deepEqual(setClosed(closed, 'timer', false).closed, [])
  assert.equal(isDefaultLayout({ ...DEFAULT_LAYOUT, sizes: { notes: { w: 4 } } }), false)
  assert.equal(isDefaultLayout({ ...DEFAULT_LAYOUT, order: [...TILES].reverse() }), false)
})

test('every template is a whole, clean layout', async () => {
  const { TEMPLATES, templateOf } = await import('./dashboard-layout.js')
  for (const { id, layout } of TEMPLATES) {
    assert.deepEqual([...layout.order].sort(), [...TILES].sort(), id)
    assert.deepEqual(cleanLayout(layout).order, layout.order, id)
    assert.equal(templateOf(layout), id)
  }
  assert.equal(templateOf({ ...DEFAULT_LAYOUT, sizes: { notes: { w: 5 } } }), null)
})

test('tiles taken off the board are remembered, and older layouts get the default ones', async () => {
  const { setHidden } = await import('./dashboard-layout.js')
  assert.deepEqual(cleanLayout({ order: TILES, closed: [] }).hidden, ['saved', 'todo'])
  assert.deepEqual(cleanLayout({ order: TILES, closed: [], hidden: ['timer', 'gone'] }).hidden, ['timer'])
  const off = setHidden(DEFAULT_LAYOUT, 'timer', true)
  assert.deepEqual(off.hidden, ['saved', 'todo', 'timer'])
  assert.equal(isDefaultLayout(off), false)
  assert.equal(isDefaultLayout(setHidden(off, 'timer', false)), true)
})
