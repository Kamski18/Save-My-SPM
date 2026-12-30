import test from 'node:test'
import assert from 'node:assert/strict'
import { chaptersToPlan, paperDaysFor, planUntil } from './exam-plan.js'

const chapter = (n, extra = {}) => ({ to: `/subject/physics/c${n}`, practice: `/subject/physics/c${n}?tab=quiz`, title: `Chapter ${n}`, read: false, score: null, ...extra })
const paper = (n) => ({ to: `/trials/t${n}/paper/paper-1`, title: `Paper ${n}` })
const many = (count, make) => Array.from({ length: count }, (_, index) => make(index + 1))
const perDay = (items) => Math.max(0, ...Object.values(items.reduce((days, item) => ({ ...days, [item.due]: (days[item.due] || 0) + 1 }), {})))

test('weak chapters lead, weakest first, then unread ones; finished ones are left out', () => {
  const list = chaptersToPlan([chapter(1), chapter(2, { read: true, score: 90 }), chapter(3, { read: true, score: 55 }), chapter(4, { score: 20 }), chapter(5, { read: true })])
  assert.deepEqual(list.map((item) => [item.title, item.kind]), [['Chapter 4', 'weak'], ['Chapter 3', 'weak'], ['Chapter 1', 'unread']])
})

test('chapters are spread out and the last days are past papers', () => {
  const { items, left } = planUntil({ today: '2026-12-01', date: '2026-12-22', chapters: many(6, chapter), papers: many(10, paper) })
  assert.equal(left, 0)
  const chapters = items.filter((item) => item.kind !== 'paper')
  const papers = items.filter((item) => item.kind === 'paper')
  assert.equal(chapters.length, 6)
  assert.equal(papers.length, paperDaysFor(20))
  assert.equal(perDay(items), 1)
  assert.equal(chapters[0].due, '2026-12-02')
  assert.ok(chapters.at(-1).due < papers[0].due)
  // The day before the exam, never the exam day itself.
  assert.equal(papers.at(-1).due, '2026-12-21')
})

test('never more than a couple a day, and what does not fit is counted', () => {
  const { items, left } = planUntil({ today: '2026-12-01', date: '2026-12-06', chapters: many(20, chapter), papers: many(3, paper) })
  assert.equal(perDay(items), 2)
  assert.equal(items.filter((item) => item.kind !== 'paper').length, 6)
  assert.equal(left, 14)
})

test('days that already have work are left alone and nothing is planned twice', () => {
  const plan = [
    { to: '/subject/physics/c1', due: '2026-12-02', done: false },
    { to: '', due: '2026-12-02', done: false },
    { to: '/subject/physics/c2', due: '2026-12-03', done: true },
  ]
  const { items } = planUntil({ today: '2026-12-01', date: '2026-12-05', chapters: many(3, chapter), plan })
  assert.ok(!items.some((item) => item.to === '/subject/physics/c1'))
  assert.ok(items.some((item) => item.to === '/subject/physics/c2'))
  assert.ok(!items.some((item) => item.due === '2026-12-02'))
})

test('a weak chapter already read goes to its questions', () => {
  const { items } = planUntil({ today: '2026-12-01', date: '2026-12-10', chapters: [chapter(1, { read: true, score: 30 }), chapter(2, { score: 30 })] })
  assert.deepEqual(items.map((item) => item.to), ['/subject/physics/c1?tab=quiz', '/subject/physics/c2'])
})

test('tomorrow, today and past exams', () => {
  assert.deepEqual(planUntil({ today: '2026-12-01', date: '2026-12-02', chapters: many(3, chapter), papers: many(3, paper) }).items.map((item) => item.due), ['2026-12-01', '2026-12-01'])
  assert.deepEqual(planUntil({ today: '2026-12-01', date: '2026-12-01', chapters: many(3, chapter) }), { items: [], left: 0 })
  assert.deepEqual(planUntil({ today: '2026-12-01', date: '2026-11-01', chapters: many(3, chapter) }), { items: [], left: 0 })
})
