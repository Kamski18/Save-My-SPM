import { test } from 'node:test'
import assert from 'node:assert/strict'
import { challengeVerdict, formatSeconds } from './challenge.js'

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
