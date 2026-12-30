import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultExamDate, spmYears, withExamDate, cleanDeadlines, fromOldExamDate, newDeadline, nextDeadline } from './deadlines.js'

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

test('the exam date starts at the next 1 December, a year later in Form 4', () => {
  assert.equal(defaultExamDate('', new Date(2026, 5, 1)), '2026-12-01')
  assert.equal(defaultExamDate('', new Date(2026, 11, 1, 8)), '2026-12-01')
  assert.equal(defaultExamDate('form-5', new Date(2026, 11, 22)), '2027-12-01')
  // Form 4 in any month of 2026 sits SPM 2027; from January the next Form 4 sits 2028.
  for (const month of [0, 5, 10, 11]) assert.equal(defaultExamDate('form-4', new Date(2026, month, 28)), '2027-12-01')
  assert.equal(defaultExamDate('form-4', new Date(2027, 0, 2)), '2028-12-01')
  assert.equal(defaultExamDate('form-5', new Date(2027, 0, 2)), '2027-12-01')
  assert.deepEqual(spmYears(new Date(2026, 11, 22)), [2027, 2028])
})

test('setting the exam replaces the starting date and keeps the rest', () => {
  const list = [{ id: 'deadline-exam', title: 'SPM', date: '2027-12-01' }, { id: 'mine', title: 'Trial', date: '2027-08-01' }]
  assert.deepEqual(withExamDate(list, '2027-11-15', 'SPM').map((item) => [item.id, item.date]), [['mine', '2027-08-01'], ['deadline-exam', '2027-11-15']])
})
