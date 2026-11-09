import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeTopics, topicQuestionCount } from './topics.js'

function topic(id, paper1, paper2) {
  return {
    id,
    form: 'Form 4',
    chapter: 1,
    title: 'Chapter',
    subjectSlug: 'sejarah',
    chapterSlug: 'bab-1',
    paper1,
    paper2,
  }
}

test('mergeTopics folds one topic from every trial into a single set', () => {
  const merged = mergeTopics({
    'trial-a': [topic('t4-bab-1', [1], [2])],
    'trial-b': [topic('t4-bab-1', [3, 4], [])],
  })

  assert.equal(merged.length, 1)
  assert.equal(topicQuestionCount(merged[0]), 4)
  assert.deepEqual(merged[0].paper1, [1, 3, 4])
  assert.deepEqual(merged[0].paper2, [2])
  assert.deepEqual(
    merged[0].sources.map((source) => source.trialId),
    ['trial-a', 'trial-b'],
  )
})

test('mergeTopics keeps topics that only one trial covers', () => {
  const merged = mergeTopics({
    'trial-a': [topic('t4-bab-1', [1], [])],
    'trial-b': [topic('t4-bab-2', [2], [])],
  })

  assert.deepEqual(
    merged.map((item) => item.id),
    ['t4-bab-1', 't4-bab-2'],
  )
})
