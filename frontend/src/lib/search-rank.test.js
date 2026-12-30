import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankEntries } from './search-rank.js'

const entry = (overrides) => ({
  s: 'subject',
  st: 'Subject · Form 4',
  id: 1,
  t: 'Untitled',
  sl: 'untitled',
  k: '',
  h: '',
  ...overrides,
})

const chemistry = entry({
  t: 'Consumer and Industrial Chemistry',
  k: 'chemistry consumer and industrial chemistry',
  h: 'chemistry consumer and industrial chemistry the functions of alloys and soap in industry',
})

const addMath = entry({
  id: 2,
  s: 'add-math-t4',
  t: 'Functions and Quadratic Functions',
  k: 'additional mathematics · form 4 functions and quadratic functions functions and composite functions',
  h: 'additional mathematics · form 4 functions and quadratic functions function notation and composite functions',
})

test('a chapter whose title is the query outranks a passing mention in a note', () => {
  const ranked = rankEntries([chemistry, addMath], 'functions')
  assert.equal(ranked[0].t, 'Functions and Quadratic Functions')
})

test('every word of a multi-word query must match', () => {
  assert.equal(rankEntries([chemistry, addMath], 'composite functions').length, 1)
  assert.equal(rankEntries([chemistry, addMath], 'functions titration').length, 0)
})

test('the subject name is searchable, so "additional mathematics" still finds it', () => {
  const ranked = rankEntries([chemistry, addMath], 'additional mathematics')
  assert.deepEqual(ranked.map((r) => r.id), [2])
})

test('an empty query returns nothing', () => {
  assert.deepEqual(rankEntries([chemistry, addMath], '   '), [])
})

test('a Malay chapter title counts as much as the English one', () => {
  const forces = entry({ t: 'Force and Motion I', tb: 'Daya dan Gerakan I', k: 'fizik daya dan gerakan i', h: 'fizik daya dan gerakan i' })
  const mention = entry({ id: 2, t: 'Gravitation', k: 'daya', h: 'daya dan gerakan' })
  assert.deepEqual(rankEntries([mention, forces], 'daya dan').map((hit) => hit.t), ['Force and Motion I', 'Gravitation'])
})

test('a chapter number means that chapter', () => {
  const chapters = [2, 3, 12].map((id) => entry({ id, k: `sejarah tingkatan 5 bab ${id} chapter ${id} topik ${id}.2`, h: 'tahun 1957' }))
  const ids = (query) => rankEntries(chapters, query).map((hit) => hit.id)
  assert.deepEqual(ids('sejarah 5 bab 2'), [2])
  assert.deepEqual(ids('bab3'), [3])
  assert.deepEqual(ids('chapter 12'), [12])
  assert.deepEqual(ids('3.2'), [3])
  assert.deepEqual(ids('1957'), [2, 3, 12])
  assert.deepEqual(ids('bab'), [2, 3, 12])
})

test('the letters inside another word come last', () => {
  const inside = entry({ id: 1, h: 'bandnama perang' })
  const whole = entry({ id: 2, h: 'nukleus dna sel' })
  assert.deepEqual(rankEntries([inside, whole], 'DNA').map((hit) => hit.id), [2, 1])
})
