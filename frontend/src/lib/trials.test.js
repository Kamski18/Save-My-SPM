import test from 'node:test'
import assert from 'node:assert/strict'
import { isRightChoice, partScore, usedChips } from './trials.js'

const part = (answers) => ({ answers })

test('a word is used up once it is placed', () => {
  assert.deepEqual(usedChips(part(['a', 'b']), ['a', 'b', 'c'], ['b', null]), [false, true, false])
})

test('a word printed twice gives two chips', () => {
  const twice = part(['a', 'a'])
  assert.deepEqual(usedChips(twice, ['a', 'x', 'a'], ['a', null]), [true, false, false])
  assert.deepEqual(usedChips(twice, ['a', 'x', 'a'], ['a', 'a']), [true, false, true])
})

test('a word needed twice but printed once can be placed twice', () => {
  const twice = part(['a', 'b', 'a'])
  assert.deepEqual(usedChips(twice, ['a', 'b'], ['a', null, null]), [false, false])
  assert.deepEqual(usedChips(twice, ['a', 'b'], ['a', null, 'a']), [true, false])
})

test('an option printed twice is right under either letter', () => {
  const question = { choices: ['Newton  I', 'Momentum', 'Newton\n\nI'], answer: 0 }
  assert.deepEqual([0, 1, 2, undefined].map((index) => isRightChoice(question, index)), [true, false, true, false])
  assert.equal(isRightChoice({ ...question, answer: null }, 0), false)
  // Drawn options share their words but not their picture.
  assert.equal(isRightChoice({ ...question, optionFigure: { src: 'a.webp' } }, 2), false)
  assert.equal(isRightChoice({ choices: ['', '', 'x'], answer: 0 }, 1), false)
  // The scheme takes A or D.
  assert.deepEqual([0, 1, 3].map((index) => isRightChoice({ choices: ['A', 'B', 'C', 'D'], answer: 0, alsoRight: [3], optionFigure: {} }, index)), [true, false, true])
})

test('a blank is worth one mark, or its share when a part has more marks than blanks', () => {
  const even = { marks: 2, answers: ['a', 'b'] }
  assert.equal(partScore(even, ['A ', 'x']), 1)
  const uneven = { marks: 12, answers: ['a', 'b', 'c', 'd'] }
  assert.equal(partScore(uneven, []), 0)
  assert.equal(partScore(uneven, ['a', 'x', 'c', null]), 6)
  assert.equal(partScore(uneven, ['a', 'b', 'c', 'd']), 12)
})
