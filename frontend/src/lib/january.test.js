import test from 'node:test'
import assert from 'node:assert/strict'
import { januaryName, januaryPapers, withJanuary } from './january.js'
import { nextDeadline } from './deadlines.js'

const t = (key, v) => (v ? `${v.subject} ${v.m ? `${v.n}+${v.m}` : v.n}` : key)
const opts = { t, lang: 'en', now: new Date(2026, 11, 23) }
const start = [{ id: 'deadline-exam', title: 'SPM', date: '2027-12-01' }, { id: 'mine', title: 'Trial', date: '2027-08-01' }]
const maths = 'january-2027-mathematics'
const biology = 'january-2027-biology'

test('eight papers are offered until the last one has been sat', () => {
  assert.equal(januaryPapers('2026-12-23').flatMap((row) => row.papers).length, 8)
  assert.deepEqual(januaryPapers('2027-01-14').map((row) => row.id), [biology])
  assert.deepEqual(januaryPapers('2027-01-19'), [])
})

test('January papers stand in for the starting date and keep the rest', () => {
  const list = withJanuary(start, [biology, maths], opts)
  assert.deepEqual(list.map((item) => item.id), [maths, biology, 'mine'])
  assert.equal(nextDeadline(list, '2026-12-23').days, 19)
  assert.deepEqual(withJanuary(list, [biology], opts).map((item) => item.id), [biology, 'mine'])
  // Taking them all off brings the starting date back.
  assert.deepEqual(withJanuary(list, [], opts).map((item) => [item.id, item.date]), [['mine', '2027-08-01'], ['deadline-exam', '2027-12-01']])
})

test('an exam date the student set is kept', () => {
  const own = [{ id: 'deadline-exam', title: 'SPM', date: '2027-11-15' }]
  assert.deepEqual(withJanuary(own, [maths], opts).map((item) => item.id), [maths, 'deadline-exam'])
  assert.deepEqual(withJanuary(own, [], opts), own)
})

test('names follow the language', () => {
  assert.equal(januaryName({ id: biology, title: 'old' }, t, 'bm').title, 'Biologi 1+2')
  assert.equal(januaryName({ id: 'mine', title: 'Trial' }, t, 'en').title, 'Trial')
})
