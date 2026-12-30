import test from 'node:test'
import assert from 'node:assert/strict'
import { getTrial } from '../content/trials/index.js'
import { askPath, chapterScores, isMissed, markPaper, questionInHash, weakChapters } from './paper-results.js'

const mcq = (n, answer) => ({ n, stem: 'x', choices: ['a', 'b'], answer })

test('a question is right, wrong, blank or unmarked', () => {
  const questions = [mcq(1, 0), mcq(2, 0), mcq(3, 0), mcq(4, null), { n: 5, type: 'fill', answer: 'warm', accept: ['hot'] }]
  const rows = markPaper(questions, { 0: 0, 1: 1, 3: 1, 4: ' Hot ' })
  assert.deepEqual(rows.map((row) => row.state), ['right', 'wrong', 'blank', 'unmarked', 'right'])
  assert.deepEqual(rows.filter(isMissed).map((row) => row.n), [2, 3])
  assert.equal(rows.reduce((sum, row) => sum + row.total, 0), 4)
})

test('chapters are ranked weakest first, and by question number, not position', () => {
  const topics = [
    { id: 'one', paper1: [1], paper2: [] },
    { id: 'three', paper1: [2, 3, 5], paper2: [] },
    { id: 'fine', paper1: [6], paper2: [] },
    { id: 'other-paper', paper1: [], paper2: [1] },
  ]
  // Question 4 is missing from the paper, as in one real set.
  const rows = [1, 2, 3, 5, 6].map((n) => ({ n, earned: n === 6 ? 1 : 0, total: 1 }))
  const scores = chapterScores(topics, 'paper-1', rows)
  assert.deepEqual(scores.map((item) => [item.topic.id, item.earned, item.total]), [['three', 0, 3], ['one', 0, 1], ['fine', 1, 1]])
  assert.deepEqual(weakChapters(scores).map((item) => item.topic.id), ['three', 'one'])
  assert.deepEqual(chapterScores([], 'paper-1', rows), [])
})

test('the community link names the question and links back to it', () => {
  const trial = getTrial('kimia-selangor-set-2-2026')
  const url = new URL(askPath({ trial, paper: trial.papers[0], n: 12, subject: 'Chemistry' }), 'https://x.test')
  assert.equal(url.pathname, '/community')
  assert.equal(url.searchParams.get('ask'), '2026 Selangor Set 2 Kimia Paper 1 Q12')
  assert.equal(url.searchParams.get('subject'), 'Chemistry')
  assert.equal(url.searchParams.get('ref'), '/trials/kimia-selangor-set-2-2026/paper/paper-1#q12')
})

test('only #q and a number is a question', () => {
  assert.equal(questionInHash('#q12'), 12)
  assert.equal(questionInHash('#quiz'), null)
  assert.equal(questionInHash(''), null)
})
