import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shuffleQuestion, shuffleQuestions } from './quiz-choices.js'

function mcq(index, answer = 0) {
  return {
    q: `Question ${index}?`,
    choices: [`correct ${index}`, `distractor a ${index}`, `distractor b ${index}`, `distractor c ${index}`],
    answer,
  }
}

test('shuffleQuestion keeps the same correct option and all choices', () => {
  const question = mcq(1)
  const shuffled = shuffleQuestion(question, 'bank')

  assert.equal(shuffled.choices[shuffled.answer], 'correct 1')
  assert.deepEqual([...shuffled.choices].sort(), [...question.choices].sort())
  assert.equal(shuffled.q, question.q)
})

test('shuffleQuestion is deterministic and does not mutate its input', () => {
  const question = mcq(2)
  const first = shuffleQuestion(question, 'bank')
  const second = shuffleQuestion(question, 'bank')

  assert.deepEqual(first.choices, second.choices)
  assert.equal(first.answer, second.answer)
  assert.deepEqual(question.choices, mcq(2).choices)
  assert.equal(question.answer, 0)
})

test('a bank whose answers are all A ends up spread across A-D', () => {
  const questions = Array.from({ length: 120 }, (_, index) => mcq(index))

  const positions = [0, 0, 0, 0]
  shuffleQuestions(questions, 'bank').forEach((question, index) => {
    assert.equal(question.choices[question.answer], `correct ${index}`)
    positions[question.answer] += 1
  })

  // Every letter is used, and none carries more than half the answers.
  for (const count of positions) {
    assert.ok(count > 12, `expected every letter to appear, got ${positions.join('/')}`)
    assert.ok(count < 60, `expected no letter above half, got ${positions.join('/')}`)
  }
})

test('a set spreads the correct letter evenly and never repeats it', () => {
  const questions = Array.from({ length: 12 }, (_, index) => mcq(index))
  const letters = shuffleQuestions(questions, 'bank').map((question) => question.answer)

  for (let index = 1; index < letters.length; index += 1) {
    assert.notEqual(letters[index], letters[index - 1], `repeated ${letters[index]} at ${index}`)
  }

  const counts = [0, 0, 0, 0]
  letters.forEach((letter) => {
    counts[letter] += 1
  })
  assert.deepEqual(counts, [3, 3, 3, 3])
})

test('a set survives very small and uneven question lists', () => {
  for (const size of [1, 2, 3, 5, 7]) {
    const questions = Array.from({ length: size }, (_, index) => mcq(index))
    const shuffled = shuffleQuestions(questions, 'small')

    assert.equal(shuffled.length, size)
    shuffled.forEach((question, index) => {
      assert.equal(question.choices[question.answer], `correct ${index}`)
    })
  }

  // Three choices cannot reach D, and must still spread over A-C.
  const triples = Array.from({ length: 9 }, (_, index) => ({
    q: `Triple ${index}?`,
    choices: [`correct ${index}`, `b ${index}`, `c ${index}`],
    answer: 0,
  }))
  const used = new Set(shuffleQuestions(triples, 'triples').map((question) => question.answer))
  assert.deepEqual([...used].sort(), [0, 1, 2])
})

test('a set is stable between reads', () => {
  const questions = Array.from({ length: 8 }, (_, index) => mcq(index))
  assert.deepEqual(shuffleQuestions(questions, 'bank'), shuffleQuestions(questions, 'bank'))
})

test('questions without choices are returned untouched', () => {
  const open = { q: 'Explain.', a: 'Because.' }
  assert.equal(shuffleQuestion(open, 'bank'), open)
  assert.deepEqual(shuffleQuestions([open], 'bank'), [open])
})
