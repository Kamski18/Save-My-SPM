import test from 'node:test'
import assert from 'node:assert/strict'
import { bestFirst, explainedQuestions, explainedSubjects, placeOfKey, uploadsIn } from './explained.js'

const KEDAH = 'trial/matematik-kedah-2026/paper-1'
const row = (id, question_key, hour, likes = 0, author = 'a') => ({ id, question_key, author, likes, created_at: `2026-12-01T0${hour}:00:00Z` })

test('a stored key leads back to its question', () => {
  assert.deepEqual(placeOfKey(`${KEDAH}/4`), { setKey: KEDAH, index: 4, subject: 'Mathematics', upload: '' })
  assert.equal(placeOfKey('community/abc-1/0').upload, 'abc-1')
  for (const bad of ['', null, 'trial/gone-2020/paper-1/3', `${KEDAH}/x`, `${KEDAH}/`, 'chapter/a/b/1']) assert.equal(placeOfKey(bad), null)
})

test('one entry per question, newest or most helpful first', () => {
  const rows = [row(1, `${KEDAH}/0`, 1, 5), row(2, `${KEDAH}/1`, 2), row(3, `${KEDAH}/0`, 3), row(3, `${KEDAH}/0`, 3)]
  assert.deepEqual(explainedQuestions(rows).map((entry) => entry.index), [0, 1])
  const later = [...rows, row(4, `${KEDAH}/1`, 4)]
  assert.deepEqual(explainedQuestions(later).map((entry) => entry.index), [1, 0])
  assert.deepEqual(explainedQuestions(later, { order: 'top' }).map((entry) => entry.index), [0, 1])
})

test('muted writers and uploads that are gone are left out', () => {
  const rows = [row(1, `${KEDAH}/0`, 1, 0, 'rude'), row(2, 'community/u1/0', 2), row(3, 'community/u2/0', 3)]
  const entries = explainedQuestions(rows, { muted: new Set(['rude']), uploads: { u1: { subject: 'Physics' } } })
  assert.deepEqual(entries.map((entry) => entry.key), ['community/u1/0'])
  assert.deepEqual(explainedSubjects(entries), ['Physics'])
  assert.deepEqual(uploadsIn(rows), ['u1', 'u2'])
})

test('the most liked explanation leads, then the first written', () => {
  assert.deepEqual(bestFirst([row(1, 'k', 3), row(2, 'k', 1), row(3, 'k', 4, 2)]).map((item) => item.id), [3, 2, 1])
})
