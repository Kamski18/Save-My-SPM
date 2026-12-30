import test from 'node:test'
import assert from 'node:assert/strict'
import { actionsFor, staffError } from './staff-rules.js'

test('a student is offered nothing', () => {
  assert.deepEqual(actionsFor({ mine: null }), [])
})

test('the owner can do everything to a student, and take the role from an admin', () => {
  assert.deepEqual(actionsFor({ mine: 'owner' }), ['timeout', 'ban', 'promote'])
  assert.deepEqual(actionsFor({ mine: 'owner', theirs: 'admin' }), ['demote'])
})

test('an admin cannot promote, or touch the owner, another admin or themselves', () => {
  assert.deepEqual(actionsFor({ mine: 'admin' }), ['timeout', 'ban'])
  assert.deepEqual(actionsFor({ mine: 'admin', held: true }), ['lift', 'timeout', 'ban'])
  assert.deepEqual(actionsFor({ mine: 'admin', theirs: 'admin' }), [])
  assert.deepEqual(actionsFor({ mine: 'admin', theirs: 'owner' }), [])
  assert.deepEqual(actionsFor({ mine: 'owner', self: true }), [])
})

test('refusals become words', () => {
  assert.equal(staffError({ message: 'staff:owner' }), 'st_no_owner')
  assert.equal(staffError({ code: 'PGRST202' }), 'st_setup')
  assert.equal(staffError({ message: 'offline' }), 'st_failed')
  assert.equal(staffError(null), '')
})
