import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanClock, secondsLeft } from './timer.js'

const NOW = new Date(2026, 11, 22, 21, 0).getTime()
const MIN = 60000

test('a running timer keeps going while the page is closed', () => {
  const saved = { preset: '25-5', mode: 'focus', at: NOW, endsAt: NOW + 20 * MIN, left: 1200, focusId: 'a' }
  const clock = cleanClock(saved, NOW + 5 * MIN)
  assert.equal(clock.left, 15 * 60)
  assert.equal(clock.focusId, 'a')
  // Ran out meanwhile, the same day: it still gets to end.
  assert.equal(cleanClock(saved, NOW + 60 * MIN).left, 1)
  // Past midnight it goes on, but one that ended yesterday is over.
  assert.equal(cleanClock({ ...saved, endsAt: NOW + 190 * MIN }, NOW + 185 * MIN).left, 5 * 60)
  assert.equal(cleanClock(saved, NOW + 600 * MIN).endsAt, null)
})

test('a paused timer waits for the rest of the day', () => {
  const saved = { preset: '50-10', mode: 'rest', at: NOW, endsAt: null, left: 300 }
  assert.deepEqual([cleanClock(saved, NOW + MIN).preset.id, cleanClock(saved, NOW + MIN).left], ['50-10', 300])
  assert.equal(cleanClock(saved, NOW + 600 * MIN).left, 25 * 60)
})

test('damaged timers start fresh', () => {
  for (const bad of [null, 5, 'x', [], { preset: '25-5' }, { preset: 'no', mode: 'focus', at: NOW }, { preset: '25-5', mode: 'focus', at: NOW, left: -4 }]) {
    assert.equal(cleanClock(bad, NOW).left, 25 * 60)
  }
  assert.equal(secondsLeft(NOW + 1500, NOW), 2)
  assert.equal(secondsLeft(NOW - 1500, NOW), 0)
})
