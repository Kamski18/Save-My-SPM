import { test } from 'node:test'
import assert from 'node:assert/strict'
import { breakdownOf, paperTrackerOf, placeOf } from './insights.js'

const row = (set_key, correct, created_at = '2026-12-01', extra = {}) => ({ set_key, correct, marks: 1, created_at, ...extra })

test('answers fold into subject, chapter and subtopic, weakest first', () => {
  const rows = [
    ...[1, 1, 1, 0].map((ok, i) => row('topic/physics-t4/ch-1/1.1/easy', Boolean(ok), 'b', { topic: 'Topic 1.1 · Quantities', question_key: String(i) })),
    ...[0, 0, 1].map((ok, i) => row('topic/physics-t4/ch-1/1.2/easy', Boolean(ok), 'b', { topic: 'Topic 1.2 · Investigation', question_key: String(i) })),
    // An older try of 1.2 is ignored.
    ...[1, 1, 1].map((ok, i) => row('topic/physics-t4/ch-1/1.2/easy', Boolean(ok), 'a', { question_key: String(i) })),
  ]
  const [physics] = breakdownOf(rows)
  assert.equal(physics.answered, 7)
  const [chapter] = physics.chapters
  assert.deepEqual(chapter.topics.map((topic) => [topic.key, topic.label, topic.percentage]), [
    ['1.2', 'Investigation', 33],
    ['1.1', 'Quantities', 75],
  ])
})

test('a trial question finds its chapter through the topical index', () => {
  const place = placeOf(row('trial/sejarah-batu-pahat-2026/paper-1', true, 'a', { question_key: '2' }))
  assert.equal(place?.chapter, 'bab-2-kebangkitan-nasionalisme')
})

test('the paper tracker lists tries in order with the wrong questions', () => {
  const rows = [
    row('trial/x/paper-1', true, '2026-12-02', { question_key: '0' }),
    row('trial/x/paper-1', false, '2026-12-02', { question_key: '1' }),
    row('trial/x/paper-1', false, '2026-12-01', { question_key: '0' }),
    row('trial/x/paper-1', false, '2026-12-01', { question_key: '1' }),
  ]
  const [paper] = paperTrackerOf(rows, { y: { 'paper-1': { progress: { done: 3, total: 40 } } } }).filter((item) => item.trialId === 'x')
  assert.deepEqual(paper.runs.map((run) => run.percentage), [0, 50])
  assert.deepEqual(paper.last.wrong, [2])
  assert.equal(paper.best, 50)
  assert.equal(paper.tries, 2)
})
