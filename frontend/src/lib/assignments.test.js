import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addDays,
  dueBucket,
  dueText,
  groupAssignments,
  newAssignment,
  normalizeAssignments,
  sortAssignments,
  subjectProgress,
  summarize,
  toggleDone,
} from './assignments.js'

const TODAY = '2026-12-16'

function make(fields) {
  return normalizeAssignments([{ title: 'Task', createdAt: 1, ...fields }])[0]
}

test('addDays crosses month and year edges', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
})

test('dueBucket sorts open work by how close the deadline is', () => {
  assert.equal(dueBucket(make({ due: '2026-12-15' }), TODAY), 'overdue')
  assert.equal(dueBucket(make({ due: TODAY }), TODAY), 'today')
  assert.equal(dueBucket(make({ due: '2026-12-23' }), TODAY), 'week')
  assert.equal(dueBucket(make({ due: '2026-12-24' }), TODAY), 'later')
  assert.equal(dueBucket(make({}), TODAY), 'someday')
  assert.equal(dueBucket(make({ due: '2026-12-01', done: true }), TODAY), 'done')
})

test('dueText names the wording for a deadline', () => {
  const text = (due) => dueText(make({ due }), TODAY)
  assert.deepEqual(text(TODAY), { key: 'due_today' })
  assert.deepEqual(text('2026-12-17'), { key: 'due_tomorrow' })
  assert.deepEqual(text('2026-12-15'), { key: 'due_lateOne' })
  assert.deepEqual(text('2026-12-13'), { key: 'due_late', n: 3 })
  assert.deepEqual(text('2026-12-20'), { key: 'due_days', n: 4 })
  assert.deepEqual(text('2027-01-27'), { key: 'due_weeks', n: 6 })
  assert.deepEqual(text(''), { key: 'due_none' })
})

test('normalizeAssignments drops junk and fills defaults', () => {
  const rows = normalizeAssignments([
    null,
    { title: '   ' },
    { title: 'Essay', kind: 'nope', priority: 'urgent', due: '16/12/2026', steps: [{ label: 'Draft' }, {}] },
  ])
  assert.equal(rows.length, 1)
  assert.equal(rows[0].kind, 'assignment')
  assert.equal(rows[0].priority, 'normal')
  assert.equal(rows[0].due, '')
  assert.deepEqual(rows[0].steps.map((step) => step.label), ['Draft'])
  assert.deepEqual(normalizeAssignments('oops'), [])
})

test('sortAssignments puts the soonest deadline first and finished work last', () => {
  const list = [
    make({ id: 'none', createdAt: 1 }),
    make({ id: 'late', due: '2026-12-30', createdAt: 2 }),
    make({ id: 'soon-low', due: '2026-12-18', priority: 'low', createdAt: 3 }),
    make({ id: 'soon-high', due: '2026-12-18', priority: 'high', createdAt: 4 }),
    make({ id: 'done', due: '2026-12-17', done: true, doneOn: TODAY, createdAt: 5 }),
  ]
  assert.deepEqual(
    sortAssignments(list).map((item) => item.id),
    ['soon-high', 'soon-low', 'late', 'none', 'done'],
  )
})

test('groupAssignments only returns groups that have something in them', () => {
  const groups = groupAssignments([make({ due: TODAY }), make({ due: '2026-12-01' })], TODAY)
  assert.deepEqual(groups.map((group) => group.id), ['overdue', 'today'])
})

test('summarize counts the week and finds the next deadline', () => {
  const list = [
    make({ id: 'a', due: '2026-12-10' }),
    make({ id: 'b', due: TODAY }),
    make({ id: 'c', due: '2026-12-20' }),
    make({ id: 'd', due: '2027-02-01' }),
    make({ id: 'e', done: true, doneOn: '2026-12-12' }),
    make({ id: 'f', done: true, doneOn: '2026-11-01' }),
  ]
  const stats = summarize(list, TODAY)
  assert.equal(stats.overdue, 1)
  assert.equal(stats.dueToday, 1)
  assert.equal(stats.dueWeek, 2)
  assert.equal(stats.open, 4)
  assert.equal(stats.doneWeek, 1)
  assert.equal(stats.next.id, 'b')
})

test('subjectProgress groups by subject with General for blanks', () => {
  const rows = subjectProgress([
    make({ subject: 'Physics' }),
    make({ subject: 'Physics', done: true }),
    make({}),
  ])
  assert.deepEqual(rows, [
    { subject: 'Physics', open: 1, done: 1 },
    { subject: 'General', open: 1, done: 0 },
  ])
})

test('toggleDone stamps and clears the finish day', () => {
  const item = newAssignment({ title: 'Lab report' }, 10)
  const done = toggleDone(item, TODAY)
  assert.equal(done.done, true)
  assert.equal(done.doneOn, TODAY)
  assert.equal(toggleDone(done, TODAY).doneOn, '')
})

test('times are kept, cleaned and sort items within a day', async () => {
  const { normalizeAssignments, sortAssignments, groupBy, minutesOf, timeOf } = await import('./assignments.js')
  const [a, b, c] = normalizeAssignments([
    { title: 'Late', due: '2026-12-21', start: '19:00', minutes: 50 },
    { title: 'Early', due: '2026-12-21', start: '07:30', minutes: 2000 },
    { title: 'Any time', due: '2026-12-21', start: '25:00' },
  ])
  assert.equal(a.minutes, 45)
  assert.equal(b.minutes, 720)
  assert.equal(c.start, '')
  assert.deepEqual(sortAssignments([a, c, b]).map((row) => row.title), ['Early', 'Late', 'Any time'])
  assert.equal(minutesOf('07:30'), 450)
  assert.equal(timeOf(1439), '23:45')
  const byPriority = groupBy(normalizeAssignments([{ title: 'x', priority: 'low' }, { title: 'y', priority: 'high' }]), 'priority', '2026-12-21')
  assert.deepEqual(byPriority.map((group) => group.id), ['high', 'low'])
})
