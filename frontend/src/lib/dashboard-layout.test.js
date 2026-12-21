import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_LAYOUT,
  TILES,
  cleanLayout,
  heightOf,
  isDefaultLayout,
  moveTile,
  setClosed,
  setSize,
  stepTile,
  widthOf,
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

test('resizing one tile leaves every other tile as it was', () => {
  const resized = setSize(DEFAULT_LAYOUT, 'notes', { w: 5, h: 333 })
  assert.equal(widthOf(resized, 'notes'), 5)
  assert.equal(heightOf(resized, 'notes'), 330)
  for (const id of TILES.filter((item) => item !== 'notes')) {
    assert.equal(widthOf(resized, id), widthOf(DEFAULT_LAYOUT, id))
    assert.equal(heightOf(resized, id), null)
  }
  assert.equal(heightOf(setSize(resized, 'notes', { h: null }), 'notes'), null)
  assert.equal(widthOf(setSize(resized, 'notes', { w: 1 }), 'notes'), 2)
})

test('moving and stepping through the order', () => {
  assert.deepEqual(moveTile(DEFAULT_LAYOUT, 'timer', 'notes').order.slice(0, 3), ['assignments', 'timer', 'notes'])
  assert.equal(moveTile(DEFAULT_LAYOUT, 'assignments', null).order.at(-1), 'assignments')
  assert.equal(stepTile(DEFAULT_LAYOUT, 'assignments', 'up'), null)
  assert.equal(stepTile(DEFAULT_LAYOUT, 'saved', 'down'), null)
  assert.deepEqual(stepTile(DEFAULT_LAYOUT, 'notes', 'down').order.slice(0, 3), ['assignments', 'calendar', 'notes'])
  assert.deepEqual(stepTile(DEFAULT_LAYOUT, 'notes', 'left').order.slice(0, 2), ['notes', 'assignments'])
})

test('dropping a tile on itself changes nothing', () => {
  assert.equal(moveTile(DEFAULT_LAYOUT, 'notes', 'notes'), DEFAULT_LAYOUT)
})

test('minimizing and spotting a changed layout', () => {
  assert.equal(isDefaultLayout(DEFAULT_LAYOUT), true)
  const closed = setClosed(DEFAULT_LAYOUT, 'timer', true)
  assert.deepEqual(closed.closed, ['timer'])
  assert.equal(isDefaultLayout(closed), false)
  assert.deepEqual(setClosed(closed, 'timer', false).closed, [])
  assert.equal(isDefaultLayout(setSize(DEFAULT_LAYOUT, 'notes', { w: 4 })), false)
  assert.equal(isDefaultLayout(moveTile(DEFAULT_LAYOUT, 'timer', 'notes')), false)
})

test('every template is a whole, clean layout', async () => {
  const { TEMPLATES, templateOf } = await import('./dashboard-layout.js')
  for (const { id, layout } of TEMPLATES) {
    assert.deepEqual([...layout.order].sort(), [...TILES].sort(), id)
    assert.deepEqual(cleanLayout(layout).order, layout.order, id)
    assert.equal(templateOf(layout), id)
  }
  assert.equal(templateOf(setSize(DEFAULT_LAYOUT, 'notes', { w: 5 })), null)
})

test('on a lined board a resized tile ends on a line', () => {
  const sized = setSize(DEFAULT_LAYOUT, 'notes', { h: 300 }, 28)
  assert.equal((sized.sizes.notes.h + 28) % 28, 0)
  assert.equal(setSize(DEFAULT_LAYOUT, 'notes', { h: 10 }, 28).sizes.notes.h, 168)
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

test('moving a tile one step skips tiles kept in the Tools tab', () => {
  const layout = cleanLayout(null)
  const seen = (l) => l.order.filter((id) => !l.hidden.includes(id))
  assert.deepEqual(seen(stepTile(layout, 'calendar', 'down')), ['assignments', 'notes', 'papers', 'calendar', 'timer'])
  assert.deepEqual(seen(stepTile(layout, 'papers', 'up')), ['assignments', 'notes', 'papers', 'calendar', 'timer'])
  assert.equal(stepTile(layout, 'timer', 'down'), null)
})
