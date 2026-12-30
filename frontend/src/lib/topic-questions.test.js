import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isRepeat, topicQuestions } from './topic-questions.js'

const bank = [
  { q: 'How many different arrangements are there of the letters in MATA?', choices: ['12', '24'], answer: 0 },
  { q: 'Find the gradient of y = x³ - 3x at x = 2.', choices: ['9', '6'], answer: 0 },
]

test('a reworded question with the same answer is a repeat', () => {
  assert.equal(isRepeat({ q: 'How many arrangements are there of the letters in MATA?', choices: ['24', '12'], answer: 1 }, bank), true)
})

test('the same question with other numbers is not', () => {
  assert.equal(isRepeat({ q: 'Find the gradient of y = 3x² + 2x at x = 1.', choices: ['8', '9'], answer: 0 }, bank), false)
})

test('levels become difficulties, and held questions stay out', () => {
  const topic = {
    quiz: {
      easy: [{ q: '5! equals…', choices: ['120', '25'], answer: 0 }],
      hard: [{ q: 'Wrong key', choices: ['1', '2'], answer: 0, hold: 'checked by nobody' }],
    },
  }
  assert.deepEqual(topicQuestions(topic, bank).map((question) => question.difficulty), ['easy'])
  assert.deepEqual(topicQuestions(undefined, bank), [])
})
