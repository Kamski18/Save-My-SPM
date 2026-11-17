import { test } from 'node:test'
import assert from 'node:assert/strict'
import { marksOf, scoreSet, summariseAttempts } from './scoring.js'

const mcq = (answer, marks) => ({ q: 'q', choices: ['a', 'b', 'c', 'd'], answer, marks })
const open = { q: 'explain', a: 'because' }

test('marksOf falls back to one mark', () => {
  assert.equal(marksOf({}), 1)
  assert.equal(marksOf({ marks: 0 }), 1)
  assert.equal(marksOf({ marks: 'x' }), 1)
  assert.equal(marksOf({ marks: 4 }), 4)
})

test('scoreSet counts marks, not questions', () => {
  const questions = [mcq(1, 3), mcq(0, 1), mcq(2, 2)]
  const result = scoreSet(questions, { 0: 1, 1: 3, 2: 2 })
  assert.equal(result.earned, 5) // 3 + 0 + 2
  assert.equal(result.total, 6)
  assert.equal(result.correct, 2)
  assert.equal(result.count, 3)
  assert.equal(result.percentage, 83)
})

test('scoreSet ignores open-ended questions', () => {
  const result = scoreSet([open, mcq(1)], { 0: 'because', 1: 1 })
  assert.equal(result.count, 1)
  assert.equal(result.total, 1)
  assert.equal(result.earned, 1)
})

test('scoreSet with no graded questions scores zero, not NaN', () => {
  const result = scoreSet([open], {})
  assert.equal(result.percentage, 0)
  assert.equal(result.total, 0)
})

test('summariseAttempts needs enough answers before labelling a weakness', () => {
  const rows = [
    // two wrong answers are not yet a weakness
    { topic: 't2', set_label: 'Topic 2', correct: false, marks: 1 },
    { topic: 't2', set_label: 'Topic 2', correct: false, marks: 1 },
    { topic: 't1', set_label: 'Topic 1', correct: true, marks: 1 },
    { topic: 't1', set_label: 'Topic 1', correct: true, marks: 1 },
    { topic: 't1', set_label: 'Topic 1', correct: true, marks: 1 },
  ]
  const summary = summariseAttempts(rows)
  assert.equal(summary.strengths.length, 1)
  assert.equal(summary.strengths[0].key, 't1')
  assert.equal(summary.weaknesses.length, 0)
  assert.equal(summary.totalAnswered, 5)
})

test('summariseAttempts sorts strengths high to low and weaknesses low first', () => {
  const rows = []
  const push = (topic, correct, times) => {
    for (let i = 0; i < times; i += 1) rows.push({ topic, correct, marks: 1 })
  }
  push('best', true, 4)
  push('good', true, 3)
  push('bad', false, 4)
  push('worse', false, 3)

  const summary = summariseAttempts(rows)
  assert.deepEqual(summary.strengths.map((group) => group.key), ['best', 'good'])
  assert.deepEqual(summary.weaknesses.map((group) => group.key), ['worse', 'bad'])
})

test('summariseAttempts scores only the newest run of a set', () => {
  const rows = [
    // Same created_at = the same finished set.
    { topic: 't', correct: true, marks: 1, created_at: 'r2' },
    { topic: 't', correct: true, marks: 1, created_at: 'r2' },
    { topic: 't', correct: false, marks: 1, created_at: 'r1' },
    { topic: 't', correct: false, marks: 1, created_at: 'r1' },
  ]
  const summary = summariseAttempts(rows)
  assert.equal(summary.topics[0].percentage, 100)
  assert.equal(summary.topics[0].attempts, 2)
  assert.equal(summary.totalAnswered, 4)
})

test('summariseAttempts weights attempts by their marks', () => {
  const rows = [
    { topic: 't', correct: true, marks: 4 },
    { topic: 't', correct: true, marks: 4 },
    { topic: 't', correct: true, marks: 4 },
    { topic: 't', correct: false, marks: 1 },
  ]
  const summary = summariseAttempts(rows)
  assert.equal(summary.strengths[0].percentage, 92) // 12 / 13
})
