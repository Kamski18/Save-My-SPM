import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkFriendName, friendError } from './friend-name.js'

test('a typed username is trimmed and lower-cased', () => {
  assert.equal(checkFriendName('  Aisyah_09 '), 'aisyah_09')
  assert.equal(checkFriendName('bob'), 'bob')
})

test('names outside the username rules are refused before any lookup', () => {
  for (const value of ['', 'ab', 'a'.repeat(21), 'has space', 'not-aname', 'na@me.com', null, undefined]) {
    assert.throws(() => checkFriendName(value), /3–20 letters, numbers or underscores/)
  }
})

test('a missing table is reported as a setup step, not a crash', () => {
  assert.match(friendError({ code: '42P01' }), /not set up/)
  assert.match(friendError({ code: 'PGRST205' }), /not set up/)
})

test('adding the same name twice says so', () => {
  assert.match(friendError({ code: '23505' }), /already in your friends/)
})

test('every other error keeps its own message', () => {
  assert.equal(friendError({ code: '42501', message: 'permission denied' }), 'permission denied')
  assert.equal(friendError(null), '')
})
