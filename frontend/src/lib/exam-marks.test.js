import test from 'node:test'
import assert from 'node:assert/strict'
import { NO_MARKS, cleanMarks, gradeOf, newestChange, readMark, readTotal, subjectTrends, withExam, withTarget, withoutExam } from './exam-marks.js'

const exam = (id, date, marks, total = 100) => ({ id, kind: 'mid', name: '', date, total, marks })

test('a typed mark is a number in range, empty, or refused', () => {
  assert.equal(readMark('72', 100), 72)
  assert.equal(readMark(' 72,5 ', 100), 72.5)
  assert.equal(readMark('0', 100), 0)
  assert.equal(readMark('', 100), null)
  for (const bad of ['101', '-3', '7o', '1e2']) assert.ok(Number.isNaN(readMark(bad, 100)), bad)
  assert.equal(readTotal('40'), 40)
  for (const bad of ['', '0', 'x']) assert.ok(Number.isNaN(readTotal(bad)), bad)
})

test('grades change exactly on the school cut-offs', () => {
  assert.deepEqual([100, 90, 89, 80, 79, 70, 65, 60, 55, 50, 45, 40, 39, 0].map(gradeOf), ['A+', 'A+', 'A', 'A', 'A-', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'G', 'G'])
})

test('exams added in any order are compared by date, as percentages', () => {
  let state = withExam(NO_MARKS, exam('b', '2026-10-01', { Physics: 66, History: 50 }))
  state = withExam(state, exam('a', '2026-05-01', { Physics: 20, Biology: 30 }, 40))
  const [history, physics, biology] = subjectTrends(state)
  assert.deepEqual([history.subject, history.change], ['History', null])
  assert.deepEqual([physics.subject, physics.last, physics.change], ['Physics', 66, 16])
  assert.deepEqual([biology.subject, biology.last], ['Biology', 75])
  // Biology was not in the newest exam and History had nothing before it.
  assert.deepEqual(newestChange(state), { up: 1, down: 0, same: 0 })
  assert.equal(newestChange(withoutExam(state, 'a')), null)
})

test('saving an exam again replaces it', () => {
  const state = withExam(withExam(NO_MARKS, exam('a', '2026-05-01', { Physics: 20 })), exam('a', '2026-05-02', { Physics: 30 }))
  assert.equal(state.exams.length, 1)
  assert.equal(state.exams[0].marks.Physics, 30)
})

test('a target says how many marks are left, and can be cleared', () => {
  const state = withExam(NO_MARKS, exam('a', '2026-05-01', { Physics: 66 }))
  assert.equal(subjectTrends(withTarget(state, 'Physics', 'A'))[0].toGo, 14)
  assert.equal(subjectTrends(withTarget(state, 'Physics', 'C'))[0].toGo, 0)
  assert.equal(subjectTrends(withTarget(withTarget(state, 'Physics', 'A'), 'Physics', ''))[0].toGo, null)
})

test('damaged storage never reaches the page', () => {
  assert.deepEqual(cleanMarks(null), NO_MARKS)
  assert.deepEqual(cleanMarks([]), NO_MARKS)
  const state = cleanMarks({
    exams: [null, exam('x', 'soon', { Physics: 1 }), exam('y', '2026-05-01', { Physics: 120 }), exam('z', '2026-05-01', { Physics: 60, History: 'x' })],
    targets: { Physics: 'Z', History: 'A' },
  })
  assert.deepEqual(state.exams.map((row) => row.marks), [{ Physics: 60 }])
  assert.deepEqual(state.targets, { History: 'A' })
})
