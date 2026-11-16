import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeStudy } from './study.js'

test('mergeStudy keeps both devices bookmarks and highlights, without duplicates', () => {
  const merged = mergeStudy(
    { bookmarks: ['physics/1'], highlights: [{ id: 'a', color: 'sage' }] },
    { bookmarks: ['physics/1', 'chem/2'], highlights: [{ id: 'a', color: 'rose' }, { id: 'b' }] },
  )
  assert.deepEqual(merged.bookmarks, ['physics/1', 'chem/2'])
  assert.deepEqual(
    merged.highlights.map((item) => item.id),
    ['a', 'b'],
  )
})

test('mergeStudy keeps the newer reading position per chapter', () => {
  const merged = mergeStudy(
    { positions: { 'chem/1': { topic: 'old', at: 1 } } },
    { positions: { 'chem/1': { topic: 'new', at: 2 }, 'chem/2': { topic: 'two', at: 5 } } },
  )
  assert.equal(merged.positions['chem/1'].topic, 'new')
  assert.equal(merged.positions['chem/2'].topic, 'two')
})

test('mergeStudy survives a first sign-in with no server row', () => {
  const merged = mergeStudy({ bookmarks: ['a/b'], highlights: [], positions: {} }, null)
  assert.deepEqual(merged.bookmarks, ['a/b'])
  assert.deepEqual(merged.positions, {})
})
