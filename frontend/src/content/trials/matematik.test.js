import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { getTrial, getTrialPaper, trialPlace } from './index.js'

// Sets whose source scan or scheme drops questions list the ones left out.
const SETS = {
  perak: [],
  perlis: [],
  'pulau-pinang': [],
  sarawak: [],
  sbp: [],
  'selangor-set-1': [38, 39],
  'selangor-set-2': [],
  terengganu: [20],
}

test('every new 2026 Maths set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS)) {
    const id = `matematik-${slug}-2026`
    const trial = getTrial(id)
    assert.ok(trial, `${id} is not registered`)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    const expected = Array.from({ length: 40 }, (_, i) => i + 1).filter((n) => !missing.includes(n))
    assert.deepEqual(set.questions.map((q) => q.n), expected, id)
    assert.equal(getTrialPaper(id, 'paper-1').count, expected.length, `${id} count`)
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      assert.equal(q.choices.length, 4, `${id} question ${q.n} needs four choices`)
      assert.ok(q.answer >= 0 && q.answer < 4, `${id} question ${q.n} has no valid key`)
      for (const fig of [q.figure, ...(q.figures || [])].filter(Boolean)) {
        assert.ok(existsSync(new URL(`../../../public${fig.src}`, import.meta.url)), `${id} question ${q.n} figure ${fig.src} is missing`)
      }
    }
  }
})

test('the two Selangor Maths sets show different names in the paper lists', () => {
  assert.equal(trialPlace(getTrial('matematik-selangor-set-1-2026')), 'Selangor Set 1')
  assert.equal(trialPlace(getTrial('matematik-selangor-set-2-2026')), 'Selangor Set 2')
})
