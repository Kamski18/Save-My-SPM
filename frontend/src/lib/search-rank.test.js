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
