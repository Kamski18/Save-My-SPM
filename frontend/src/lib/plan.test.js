import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fromPlanner, plannedItem, withFinished, withPlanned, withoutPlanned } from './plan.js'
import { normalizeAssignments, todayGoal } from './assignments.js'

const TODAY = '2026-12-16'
const TO = '/subject/physics-t4/measurement'
const chapter = { to: TO, title: 'Measurement', subject: 'Physics', due: TODAY }

test('planning a chapter twice moves it instead of adding a second one', () => {
  const once = withPlanned([], chapter, 1)
  const twice = withPlanned(once, { ...chapter, due: '2026-12-18' }, 2)
  assert.equal(twice.length, 1)
  assert.equal(twice[0].due, '2026-12-18')
  assert.equal(twice[0].kind, 'revision')
})

test('finishing ticks the planned chapter only, and it can be planned again', () => {
  const other = withPlanned([], { ...chapter, to: '/subject/physics-t4/gas-laws' }, 1)
  const done = withFinished(withPlanned(other, chapter, 2), TO, TODAY)
  assert.deepEqual(done.map((item) => item.done), [false, true])
  assert.equal(done[1].doneOn, TODAY)
  assert.equal(plannedItem(done, TO), null)
  assert.equal(withPlanned(done, chapter, 3).length, 3)
})

test('taking it off the plan keeps finished history', () => {
  const done = withFinished(withPlanned([], chapter, 1), TO, TODAY)
  const list = withPlanned(done, chapter, 2)
  assert.deepEqual(withoutPlanned(list, TO).map((item) => item.done), [true])
})

test('a plan link can only point at a chapter or a paper on this site', () => {
  const links = ['//evil.example/a/b', 'https://x.test', '/admin', 'javascript:alert(1)', '/trials/kedah-2026/paper/paper-1', TO]
  const clean = normalizeAssignments(links.map((to) => ({ title: 'x', to }))).map((item) => item.to)
  assert.deepEqual(clean, ['', '', '', '', '/trials/kedah-2026/paper/paper-1', TO])
})

test("today's goal counts late work, today's work and what was finished today", () => {
  const list = normalizeAssignments([
    { title: 'late', due: '2026-12-14' },
    { title: 'today', due: TODAY },
    { title: 'later', due: '2026-12-20' },
    { title: 'undated' },
    { title: 'ticked', done: true, doneOn: TODAY },
    { title: 'old', done: true, doneOn: '2026-12-10' },
  ])
  assert.deepEqual(todayGoal(list, TODAY), { done: 1, total: 3 })
})

test('the old day planner joins the plan without a wall of late work', () => {
  const rows = fromPlanner(
    {
      '2026-12-10': [{ id: 'a', text: 'Late one', done: false }, { id: 'b', text: 'Finished', done: true }],
      [TODAY]: [{ id: 'c', text: 'Today', done: false, colour: 'blue' }, { text: ' ' }],
      junk: 'x',
    },
    TODAY,
  )
  assert.deepEqual(
    rows.map(({ title, due, done, doneOn }) => ({ title, due, done, doneOn })),
    [
      { title: 'Late one', due: '', done: false, doneOn: '' },
      { title: 'Finished', due: '2026-12-10', done: true, doneOn: '2026-12-10' },
      { title: 'Today', due: TODAY, done: false, doneOn: '' },
    ],
  )
  assert.deepEqual(fromPlanner(null, TODAY), [])
})
