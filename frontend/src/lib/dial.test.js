import { test } from 'node:test'
import assert from 'node:assert/strict'
import { marksAtAngle } from './dial.js'

test('marksAtAngle reads the dial like a clock', () => {
  assert.equal(marksAtAngle(0, 20), 0)
  assert.equal(marksAtAngle(90, 20), 5)
  assert.equal(marksAtAngle(180, 20), 10)
  assert.equal(marksAtAngle(270, 20), 15)
  assert.equal(marksAtAngle(359, 20), 20)
})

test('marksAtAngle wraps negative and over-turned angles', () => {
  assert.equal(marksAtAngle(-90, 12), 9)
  assert.equal(marksAtAngle(450, 12), 3)
})
