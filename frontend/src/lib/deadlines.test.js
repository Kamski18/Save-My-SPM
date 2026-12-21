import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanDeadlines, fromOldExamDate, newDeadline, nextDeadline } from './deadlines.js'

test('deadlines are cleaned and sorted by date', () => {
  const list = cleanDeadlines([
    { title: 'Trial', date: '2027-08-01' },
    { title: '  ', date: '2027-01-01' },
    { title: 'Bad', date: 'soon' },
    { title: 'SPM', date: '2027-11-02' },
    { title: 'Project', date: '2027-03-15' },
  ])
  assert.deepEqual(list.map((row) => row.title), ['Project', 'Trial', 'SPM'])
})

test('the closest deadline still to come is the one shown', () => {
  const list = [
    newDeadline('Past', '2026-12-01'),
    newDeadline('SPM', '2027-11-02'),
    newDeadline('Trial', '2027-08-01'),
  ]
  const next = nextDeadline(list, '2026-12-21')
  assert.equal(next.title, 'Trial')
  assert.equal(next.days, 223)
  assert.equal(nextDeadline(list, '2027-11-02').days, 0)
  assert.equal(nextDeadline(list, '2027-11-03'), null)
})

test('the old single exam date carries over', () => {
  assert.deepEqual(fromOldExamDate('2027-11-02', 'First paper'), [{ id: 'deadline-exam', title: 'First paper', date: '2027-11-02' }])
  assert.deepEqual(fromOldExamDate('', 'First paper'), [])
})
