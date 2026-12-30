import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUsername } from './username.js'

test('randomUsername always passes the profiles check', () => {
  const pattern = /^[a-z0-9_]{3,20}$/
  for (let i = 0; i < 200; i += 1) assert.match(randomUsername(), pattern)
})

test('randomUsername does not hand out the same handle twice', () => {
  const names = new Set(Array.from({ length: 200 }, randomUsername))
  assert.ok(names.size > 195, `only ${names.size} distinct handles in 200 draws`)
})

test('names that would pass for the staff are kept back', async () => {
  const { isReservedName } = await import('./username.js')
  for (const name of ['admin', 'admin1', 'moderator', 'save_my_spm', 'savemyspm_help', 'site_admin', 'official_spm', 'support2']) assert.equal(isReservedName(name), true, name)
  for (const name of ['savemyspm', 'aina', 'administer', 'modena', 'helpful_kid', 'adminah', 'playerab12c', 'ownership', 'spm2027']) assert.equal(isReservedName(name), false, name)
})

test('a new password is long enough and not the first guess', async () => {
  const { passwordProblem } = await import('./username.js')
  assert.equal(passwordProblem('abc123'), 'err_newPassword')
  for (const easy of ['password', 'Password123', '12345678', 'aaaaaaaa', 'qwerty123', 'ainasofea', 'ainasofea123', 'malaysia1']) assert.equal(passwordProblem(easy, 'ainasofea'), 'err_easyPassword', easy)
  for (const good of ['practice1', 'kucing makan nasi', 'X7rt!pq2a', 'sayangkucing']) assert.equal(passwordProblem(good, 'ainasofea'), '', good)
})
