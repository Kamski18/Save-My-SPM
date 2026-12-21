import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapterProgress, secondsToRead, subjectNoteProgress, withTopic } from './note-progress.js'
import { paperProgress } from './trials.js'

const chapter = { slug: 'a', topicCount: 3 }

test('topics are added once and removed cleanly', () => {
  let all = withTopic({}, 'physics/a', 1, true, 10)
  all = withTopic(all, 'physics/a', '1', true, 20)
  assert.deepEqual(all, { 'physics/a': { topics: ['1'], at: 20 } })
  assert.deepEqual(withTopic(all, 'physics/a', 1, false), {})
})

test('chapter progress never passes the number of topics', () => {
  const all = { 'physics/a': { topics: ['1', '2', '3', '9'], at: 5 } }
  assert.deepEqual(chapterProgress(all, 'physics', chapter), { done: 3, total: 3, at: 5, complete: true })
  assert.equal(chapterProgress({}, 'physics', chapter).done, 0)
})

test('subject progress adds its chapters up', () => {
  const all = { 'physics/a': { topics: ['1', '2', '3'] }, 'physics/b': { topics: ['1'] }, 'kimia/a': { topics: ['1'] } }
  const chapters = [chapter, { slug: 'b', topicCount: 5 }]
  assert.deepEqual(subjectNoteProgress(all, 'physics', chapters), { done: 4, total: 8, chaptersDone: 1 })
})

test('reading time is bounded', () => {
  assert.equal(secondsToRead(0), 5)
  assert.equal(secondsToRead(99999), 25)
})

test('paper progress covers new, started, older and finished papers', () => {
  const paper = { count: 40 }
  assert.equal(paperProgress(null, paper).percent, 0)
  assert.equal(paperProgress({ draft: { answers: {} } }, paper).started, false)
  assert.equal(paperProgress({ draft: { answers: { 0: 1 } }, progress: { done: 10, total: 40 } }, paper).percent, 25)
  // Saved before progress was stored.
  assert.equal(paperProgress({ draft: { answers: { 0: 1, 1: 2 } } }, paper).percent, 5)
  assert.deepEqual(
    [paperProgress({ best: 70 }, paper).percent, paperProgress({ best: 70 }, paper).finished],
    [100, true],
  )
  // Papers without an answer key finish without a score.
  assert.equal(paperProgress({ draft: { finished: true } }, paper).finished, true)
  // A retake keeps the paper finished.
  assert.equal(paperProgress({ best: 70, draft: {}, progress: { done: 1, total: 40 } }, paper).percent, 100)
})
