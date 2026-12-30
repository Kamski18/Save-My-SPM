import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanRedo, pileBySubject, pileOf, reasonsOf, subjectOfSet, withReason, withResult, withoutItem, withoutReasons } from './redo.js'

const PAPER = 'trial/sejarah-kedah-2026/paper-1'
const row = (set_key, key, correct, created_at = '2026-12-01T00:00:00Z') => ({ set_key, question_key: String(key), correct, marks: 1, created_at })

test('the pile is what the newest try missed', () => {
  const rows = [row(PAPER, 0, false), row(PAPER, 1, false), row(PAPER, 0, true, '2026-12-02'), row(PAPER, 1, false, '2026-12-02'), row(PAPER, 2, false, '2026-12-02')]
  assert.deepEqual(pileOf(rows).map((item) => item.index), [1, 2])
})

test('a question put right leaves, and only a newer miss brings it back', () => {
  const rows = [row(PAPER, 0, false), row(PAPER, 1, false)]
  const [first] = pileOf(rows)
  const notes = withResult({}, first, true)
  assert.deepEqual(pileOf(rows, notes).map((item) => item.index), [1])
  assert.equal(pileOf([...rows, row(PAPER, 0, false, '2026-12-05')], notes).length, 1)
  assert.equal(pileOf([...rows, row(PAPER, 0, false, '2026-12-05')], notes)[0].index, 0)
})

test('one missed again goes to the back and keeps its reason', () => {
  const rows = [row(PAPER, 0, false), row(PAPER, 1, false)]
  let notes = withReason({}, `${PAPER}#0`, 'careless')
  notes = withResult(notes, pileOf(rows, notes)[0], false, '2026-12-09T00:00:00Z')
  assert.deepEqual(pileOf(rows, notes).map((item) => [item.index, item.why]), [[1, null], [0, 'careless']])
})

test('reasons: the same tap takes it back, a new try clears them, strangers do not count', () => {
  const id = `${PAPER}#0`
  let notes = withReason({}, id, 'time')
  notes = withReason(notes, 'trial/other/paper-1#3', 'careless')
  assert.deepEqual(reasonsOf([row(PAPER, 0, false)], notes), [{ why: 'time', count: 1 }])
  assert.deepEqual(reasonsOf([row(PAPER, 0, false)], withReason(notes, id, 'time')), [])
  assert.deepEqual(Object.keys(withoutReasons(notes, PAPER)), ['trial/other/paper-1#3'])
  assert.deepEqual(reasonsOf([row(PAPER, 0, false)], withoutItem(notes, { id, run: 'x' })), [])
})

test('only sets whose questions can be found again join the pile', () => {
  assert.equal(subjectOfSet(PAPER), 'History')
  assert.equal(subjectOfSet('topic/physics-t4/ch-1/1.1/easy'), 'Physics')
  assert.equal(subjectOfSet('chapter/chemistry-t4/ch-1/easy'), null)
  assert.equal(subjectOfSet('topic/chemistry-t4/ch-1/1.1/easy'), 'Chemistry')
  assert.equal(subjectOfSet('community/123'), null)
  assert.equal(subjectOfSet('trial/gone/paper-1'), null)
  const pile = pileOf([row(PAPER, 0, false), row('topic/physics-t4/ch-1/1.1/easy', 0, false), row('topic/physics-t4/ch-1/1.1/easy', 1, false), row('community/1', 0, false)])
  assert.deepEqual(pileBySubject(pile), [{ subject: 'Physics', count: 2 }, { subject: 'History', count: 1 }])
})

test('damaged notes are dropped', () => {
  assert.deepEqual(cleanRedo([1]), {})
  assert.deepEqual(cleanRedo({ a: { why: 'nope' }, b: 3, c: { out: true, run: 'x', junk: 1 } }), { c: { out: true, run: 'x' } })
})
