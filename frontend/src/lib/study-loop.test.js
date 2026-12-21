import test from 'node:test'
import assert from 'node:assert/strict'
import { suggestionsFor } from './study-loop.js'

const row = (topic, correct, at = '2026-12-20T10:00:00Z') => ({
  set_key: 'topic/physics/daya/1/easy',
  set_label: 'Physics',
  subject: 'physics',
  topic,
  correct,
  marks: 1,
  created_at: at,
})

test('suggests the half-read chapter, the weakest subtopic, a paper left halfway and a near deadline', () => {
  const rows = [...Array(4)].map((_, i) => row('Topic 1.2 · Momentum', i === 0))
  const out = suggestionsFor({
    rows,
    last: { subject: 'biology', chapter: 'sel', title: 'Cells' },
    lastProgress: { done: 2, total: 5 },
    papers: [{ to: '/trials/a/paper/p1', title: 'Pahang', percent: 40 }],
    deadline: { id: 'd1', title: 'SPM', days: 12 },
  })
  assert.deepEqual(
    out.map((item) => item.kind),
    ['continue', 'weak', 'paper', 'deadline'],
  )
  assert.equal(out[0].percent, 40)
  assert.equal(out[1].percent, 25)
})

test('leaves out what is already planned, finished or waved away', () => {
  const out = suggestionsFor({
    last: { subject: 'biology', chapter: 'sel', title: 'Cells' },
    lastProgress: { done: 5, total: 5 },
    papers: [{ to: '/trials/a/paper/p1', title: 'Pahang', percent: 40 }, { to: '/trials/b/paper/p1', title: 'Johor', percent: 10 }],
    plan: [{ to: '/trials/a/paper/p1', done: false }],
    dismissed: ['paper:/trials/b/paper/p1'],
    deadline: { id: 'd1', title: 'SPM', days: 90 },
  })
  assert.deepEqual(out, [])
})
