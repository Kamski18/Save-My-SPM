import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fits, withoutFinished } from './quiz-run.js'

const run = { size: 3, index: 1, answers: { 0: 2 }, seed: 'a' }

test('a saved run is dropped when the set changed or the data is damaged', () => {
  assert.equal(fits(run, 3), true)
  assert.equal(fits(run, 4), false)
  assert.equal(fits({ ...run, index: 3 }, 3), false)
  assert.equal(fits({ ...run, answers: [] }, 3), false)
  assert.equal(fits('x', 3), false)
  assert.equal(fits(undefined, 3), false)
})

test('finished sets are dropped, except the one on screen', () => {
  const runs = { a: { done: true }, b: { done: false }, c: null }
  assert.deepEqual(Object.keys(withoutFinished(runs)), ['b', 'c'])
  assert.deepEqual(Object.keys(withoutFinished(runs, 'a')), ['a', 'b', 'c'])
  const same = { b: { done: false } }
  assert.equal(withoutFinished(same), same)
})
