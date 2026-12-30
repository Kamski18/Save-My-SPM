import test from 'node:test'
import assert from 'node:assert/strict'
import { firstWeek } from './first-week.js'
import { DEFAULT_TIMETABLE } from './timetable.js'

const chapter = (name, n, practice = true) => ({ to: `/subject/${name}/c${n}`, practice: practice ? `/subject/${name}/c${n}?tab=quiz` : null, title: `${name} ${n}` })
const paper = (name) => ({ to: `/trials/${name}/paper/paper-1`, title: `${name} paper` })
// A Tuesday, at noon.
const base = {
  today: '2026-12-29', nowMinute: 720, timetable: DEFAULT_TIMETABLE,
  practiseTitle: (title) => `Practise ${title}`, workTitle: (title) => `Work on ${title}`,
  subjects: ['Physics', 'History'],
  chapters: { Physics: [1, 2, 3].map((n) => chapter('physics', n)), History: [1, 2, 3].map((n) => chapter('history', n)) },
  papers: { Physics: [paper('physics')], History: [paper('history')] },
}
const lines = (plan) => plan.map((item) => [item.due, item.start, item.title].filter(Boolean).join(' '))

test('a week of sessions, subjects taking turns, each read before it is practised', () => {
  assert.deepEqual(lines(firstWeek({ ...base, goal: 'steady' })), [
    '2026-12-29 20:00 physics 1',
    '2026-12-30 20:00 history 1',
    '2026-12-31 20:00 Practise physics 1',
    '2027-01-01 20:00 Practise history 1',
    '2027-01-02 10:00 physics paper',
    '2027-01-03 10:00 history paper',
    '2027-01-04 20:00 physics 2',
  ])
})

test('the goal changes what comes first', () => {
  const first = (goal) => firstWeek({ ...base, goal, subjects: ['Physics'] }).slice(0, 4).map((item) => item.title)
  assert.deepEqual(first('papers'), ['physics paper', 'physics 1', 'Practise physics 1', 'physics 2'])
  assert.deepEqual(first('chapters'), ['physics 1', 'Practise physics 1', 'physics 2', 'Practise physics 2'])
})

test('assignments keep their dates and get the first sessions, soonest first', () => {
  const plan = firstWeek({
    ...base,
    assignments: [{ title: 'Folio', due: '2027-01-08', subject: 'History' }, { title: 'Essay', due: '2026-12-29' }, { title: 'Someday' }],
  })
  assert.deepEqual(lines(plan).slice(0, 4), ['2026-12-29 20:00 Essay', '2026-12-30 20:00 Work on Folio', '2026-12-31 20:00 Work on Someday', '2027-01-01 20:00 physics 1'])
  assert.ok(lines(plan).includes('2027-01-08 Folio'))
  assert.equal(plan.at(-1).title, 'Someday')
})

test('an assignment due before there is a free hour still goes on the plan', () => {
  const plan = firstWeek({ ...base, subjects: [], nowMinute: 23 * 60, assignments: [{ title: 'Essay', due: '2026-12-29' }] })
  assert.deepEqual(plan, [{ title: 'Essay', subject: '', due: '2026-12-29', kind: 'homework' }])
})

test('a week with no free hour still gets a few tasks, without times', () => {
  const timetable = { ...DEFAULT_TIMETABLE, busy: [{ id: 'x', kind: 'other', name: '', days: [0, 1, 2, 3, 4, 5, 6], start: '07:00', end: '23:00' }] }
  const plan = firstWeek({ ...base, timetable })
  assert.equal(plan.length, 5)
  assert.ok(plan.every((item) => !item.start && item.due))
})

test('nothing is planned twice, and subjects with little to do are fine', () => {
  const old = [{ to: '/subject/physics/c1', due: '2026-12-30', start: '20:30', minutes: 60 }, { due: '2026-12-31', start: '20:00', minutes: 60, done: true }]
  const plan = firstWeek({ ...base, plan: old })
  assert.ok(!plan.some((item) => item.to === '/subject/physics/c1'))
  assert.deepEqual(plan.map((item) => item.due).slice(0, 3), ['2026-12-29', '2026-12-31', '2027-01-01'])
  assert.equal(firstWeek({ ...base, subjects: ['English'], papers: { English: [paper('english')] } }).length, 1)
  assert.deepEqual(firstWeek({ ...base, subjects: [] }), [])
})
