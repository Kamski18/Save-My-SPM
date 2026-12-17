import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getTrial } from './index.js'
import { TRIAL_TOPICS, mergeTopics, topicQuestionCount } from './topics.js'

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

// A topic index is only useful if every question is reachable exactly once:
// a duplicate would show a question under two chapters, a gap would hide it.
test('every trial topic map covers each question exactly once', () => {
  for (const [trialId, topics] of Object.entries(TRIAL_TOPICS)) {
    const paper1 = JSON.parse(
      readFileSync(new URL(`./${trialId}.paper1.json`, import.meta.url), 'utf8'),
    )
    const paper1Numbers = topics
      .flatMap((item) => item.paper1)
      .sort((a, b) => a - b)
    const paper2Numbers = topics
      .flatMap((item) => item.paper2)
      .sort((a, b) => a - b)

    assert.deepEqual(
      paper1Numbers,
      paper1.questions.map((question) => question.n).sort((a, b) => a - b),
      `${trialId} Paper 1`,
    )

    // Matematik sets are Paper 1 only, so only sets that sat Paper 2 are checked.
    const hasPaper2 = getTrial(trialId).papers.some((paper) => paper.id === 'paper-2')
    if (!hasPaper2) {
      assert.deepEqual(paper2Numbers, [], `${trialId} Paper 2`)
      continue
    }

    const paper2 = JSON.parse(
      readFileSync(new URL(`./${trialId}.paper2.json`, import.meta.url), 'utf8'),
    )
    assert.deepEqual(
      paper2Numbers,
      paper2.sections
        .flatMap((section) => section.questions)
        .map((question) => question.n)
        .sort((a, b) => a - b),
      `${trialId} Paper 2`,
    )
  }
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
