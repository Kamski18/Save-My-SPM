import { test } from 'node:test'
import assert from 'node:assert/strict'
import { passwordStrength, STRENGTH_LABELS } from './password.js'

test('anything under eight characters reads as too short', () => {
  for (const value of ['', 'a', 'short', 'Abc123!']) {
    assert.equal(passwordStrength(value).score, 0)
    assert.equal(passwordStrength(value).label, STRENGTH_LABELS[0])
  }
})

test('a long passphrase scores on length alone', () => {
  const result = passwordStrength('correcthorsebattery')
  assert.equal(result.score, 3)
  assert.equal(result.label, 'Good')
})

test('length and variety add up', () => {
  assert.equal(passwordStrength('kucingcomel7').score, 2) // 12 chars, no variety
  assert.equal(passwordStrength('KucingComel7').score, 3) // 12 chars, mixed case + digit
  assert.equal(passwordStrength('KucingComel7!panjang').score, 4)
  assert.equal(passwordStrength('KucingComel7!panjang').label, 'Strong')
})

test('the score never leaves the four segments', () => {
  const longest = passwordStrength('Abcdefghijklmnop1!Abcdefghijklmnop1!')
  assert.equal(longest.score, 4)
  assert.equal(longest.label, 'Strong')
})

test('variety counts the character classes present', () => {
  assert.equal(passwordStrength('abcdefgh').variety, 1)
  assert.equal(passwordStrength('abcDEF12').variety, 3)
  assert.equal(passwordStrength('abcDEF12!').variety, 4)
})

test('non-string input does not throw', () => {
  assert.equal(passwordStrength(undefined).score, 0)
  assert.equal(passwordStrength(null).score, 0)
})
