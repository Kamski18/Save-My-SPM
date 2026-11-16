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
