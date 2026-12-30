import test from 'node:test'
import assert from 'node:assert/strict'
import { rowsOf, runOf, withRun } from './device-attempts.js'
import { breakdownOf } from './insights.js'
import { summariseAttempts } from './scoring.js'

const mcq = (answer) => ({ q: 'x', choices: ['a', 'b'], answer })
const set = { setKey: 'topic/physics/daya/1.1/easy', setLabel: 'Topic 1.1 · Force · easy', subject: 'physics', topic: 'Topic 1.1 · Force' }

test('a finished set becomes the rows the analysis reads', () => {
  const run = runOf(set, [mcq(0), mcq(1), mcq(null), { q: 'written', a: 'y' }, mcq(1)], { 0: 0, 1: 0, 4: 1 }, '2026-12-22T01:00:00Z')
  const rows = rowsOf([run])
  // The one without an answer key and the written one are not scored.
  assert.deepEqual(rows.map((row) => [row.question_key, row.correct]), [['0', true], ['1', false], ['4', true]])
  assert.equal(summariseAttempts(rows).average, 67)
  assert.equal(breakdownOf(rows)[0].chapters[0].topics[0].key, '1.1')
})

test('nothing to mark is nothing to keep', () => {
  assert.equal(runOf(set, [{ q: 'written', a: 'y' }], {}), null)
  assert.equal(runOf({}, [mcq(0)], {}), null)
  assert.deepEqual(withRun([], null), [])
})

test('reopening a finished paper is not another try, a different score is', () => {
  const paper = { setKey: 'trial/fizik-kedah-2026/paper-1' }
  const first = runOf(paper, [mcq(0), mcq(1)], { 0: 0 }, '1')
  const runs = withRun([], first)
  assert.equal(withRun(runs, runOf(paper, [mcq(0), mcq(1)], { 0: 0 }, '2')).length, 1)
  assert.equal(withRun(runs, runOf(paper, [mcq(0), mcq(1)], { 0: 0, 1: 1 }, '3')).length, 2)
  // The same score twice on a practice set is two tries.
  const quiz = withRun([], runOf(set, [mcq(0)], { 0: 0 }, '1'))
  assert.equal(withRun(quiz, runOf(set, [mcq(0)], { 0: 0 }, '2')).length, 2)
})
