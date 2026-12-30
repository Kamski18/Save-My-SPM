import test from 'node:test'
import assert from 'node:assert/strict'
import { nextAction, nextAfterSet, suggestionsFor } from './study-loop.js'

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

test('chosen subjects lead the weak spots, and something new fills what is left', () => {
  const weakIn = (slug, right) =>
    [...Array(4)].map((_, i) => ({ ...row('Topic 1.1 · A', i < right), set_key: `topic/${slug}/c/1.1/easy`, subject: slug }))
  const fresh = [{ id: 'start:chemistry/c1', kind: 'start', subject: 'chemistry', title: 'Moles', to: '/subject/chemistry/c1' }]
  const out = suggestionsFor({ rows: [...weakIn('physics', 0), ...weakIn('chemistry', 2)], mine: ['chemistry'], fresh })
  assert.deepEqual(out.map((item) => [item.kind, item.subject]), [['weak', 'chemistry'], ['weak', 'physics'], ['start', 'chemistry']])
  // Without a choice the weakest is first, as before.
  assert.equal(suggestionsFor({ rows: [...weakIn('physics', 0), ...weakIn('chemistry', 2)] })[0].subject, 'physics')
  const planned = suggestionsFor({ fresh, plan: [{ to: '/subject/chemistry/c1', done: false }] })
  assert.deepEqual(planned, [])
})

test('there is always one next action', () => {
  const today = '2026-12-22'
  const task = (id, due, done = false) => ({ id, title: id, due, done, start: '', priority: 'normal', createdAt: 0 })
  const suggestion = { id: 's', to: '/x' }
  const paper = { to: '/trials/a/paper/paper-1' }
  const pick = (options) => {
    const next = nextAction({ today, paper, ...options })
    return [next.source, next.item.id || next.item.to]
  }
  assert.deepEqual(pick({ plan: [task('later', '2026-12-25'), task('late', '2026-12-20')], suggestions: [suggestion] }), ['plan', 'late'])
  assert.deepEqual(pick({ plan: [task('done', today, true), task('later', '2026-12-25')], suggestions: [suggestion] }), ['suggestion', 's'])
  assert.deepEqual(pick({ plan: [task('someday', '')] }), ['ahead', 'someday'])
  assert.deepEqual(pick({}), ['paper', '/trials/a/paper/paper-1'])
})

test('after a set: the notes again, the next topic, the next chapter, then papers', () => {
  const chapters = [{ slug: 'a', title: 'A' }, { slug: 'b', title: 'B' }]
  // Numbers can skip, as they do in the History notes.
  const topics = { a: [{ id: '1.1', title: 'One' }, { id: '1.3', title: 'Three' }], b: [{ id: '2.1', title: 'Two' }] }
  const after = (topic, chapter, percentage) =>
    nextAfterSet({ place: { subject: 'physics', chapter, topic }, percentage, chapters, topics: topics[chapter] })
  assert.deepEqual(after('1.1', 'a', 40), { kind: 'reread', title: 'One', to: '/subject/physics/a#topic-1.1' })
  assert.deepEqual(after('1.1', 'a', 80), { kind: 'topic', title: 'Three', to: '/subject/physics/a#topic-1.3' })
  assert.deepEqual(after('1.3', 'a', 80), { kind: 'chapter', title: 'B', to: '/subject/physics/b' })
  assert.equal(after(null, 'a', 80).to, '/subject/physics/b')
  assert.equal(after(null, 'a', 30).to, '/subject/physics/a')
  assert.equal(after('2.1', 'b', 80).kind, 'papers')
  assert.equal(after('1.1', 'gone', 80), null)
})
