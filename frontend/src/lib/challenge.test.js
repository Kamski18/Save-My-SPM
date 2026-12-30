import { test } from 'node:test'
import assert from 'node:assert/strict'
import { challengeVerdict, formatSeconds, packQuestions, playable, readPassage } from './challenge.js'

test('challengeVerdict is pending until the opponent plays', () => {
  assert.equal(challengeVerdict({ challenger_correct: 8, opponent_correct: null }).state, 'pending')
})

test('challengeVerdict waits while the challenger has not sat their own challenge', () => {
  const row = { challenger_correct: null, opponent_correct: 6 }
  assert.equal(challengeVerdict(row).state, 'pending')
})

test('challengeVerdict picks the higher correct count', () => {
  assert.equal(challengeVerdict({ challenger_correct: 9, opponent_correct: 7 }).state, 'challenger')
  assert.equal(challengeVerdict({ challenger_correct: 6, opponent_correct: 7 }).state, 'opponent')
})

test('challengeVerdict breaks a correct-count tie on time only when asked', () => {
  const even = { challenger_correct: 8, opponent_correct: 8, challenger_seconds: 100, opponent_seconds: 60 }
  assert.equal(challengeVerdict(even).state, 'draw')
  assert.equal(challengeVerdict({ ...even, by_time: true }).state, 'opponent')
  assert.equal(challengeVerdict({ ...even, by_time: true, challenger_seconds: 30 }).state, 'challenger')
})

test('challengeVerdict draws when corrects and time are both level', () => {
  const row = { challenger_correct: 5, opponent_correct: 5, by_time: true, challenger_seconds: 90, opponent_seconds: 90 }
  assert.equal(challengeVerdict(row).state, 'draw')
})

test('formatSeconds reads like a stopwatch', () => {
  assert.equal(formatSeconds(12), '12s')
  assert.equal(formatSeconds(95), '1:35')
  assert.equal(formatSeconds(600), '10:00')
})

test('a reading text travels once, and every question on it finds it', () => {
  const passage = { id: 'p1', title: 'A letter', text: 'Dear Ali' }
  const packed = packQuestions([{ q: 'a' }, { q: 'b', passage }, { q: 'c', passage }])
  assert.equal(JSON.stringify(packed).match(/Dear Ali/g).length, 1)
  assert.equal(readPassage(packed, 0), null)
  assert.deepEqual(readPassage(packed, 1), { title: 'A letter', text: 'Dear Ali', first: true })
  assert.deepEqual(readPassage(packed, 2), { title: 'A letter', text: 'Dear Ali', first: false })
  assert.equal(readPassage([{ passage: 7 }, { passage: { text: 3 } }], 0), null)
})

test('only questions both players can tick go in, with the right answers', () => {
  const set = [{ q: 'fill', choices: [], type: 'fill', answer: 'x' }, { q: 'mcq', choices: ['a', 'b'], answer: 1 }, { q: 'no key', choices: ['a', 'b'], needsKey: true }]
  assert.deepEqual(playable(set, { 0: 'x', 1: 1 }), { questions: [set[1]], answers: { 0: 1 } })
})
