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

// The 2025 sets. Pulau Pinang drops Question 32, which its answer scheme cancels.
const SETS_2025 = {
  'johor-set-1': [],
  'johor-set-2': [],
  kedah: [],
  kelantan: [],
  'kuala-lumpur': [],
  melaka: [],
  'negeri-sembilan': [],
  pahang: [],
  perak: [],
  perlis: [],
  'pulau-pinang': [32],
  sabk: [],
  sbp: [],
  selangor: [],
  terengganu: [],
}

test('every 2025 Maths set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS_2025)) {
    const id = `matematik-${slug}-2025`
    const trial = getTrial(id)
    assert.ok(trial, `${id} is not registered`)
    assert.equal(trial.year, 2025, `${id} year`)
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

test('the two Johor 2025 Maths sets show different names in the paper lists', () => {
  assert.equal(trialPlace(getTrial('matematik-johor-set-1-2025')), 'Johor Set 1')
  assert.equal(trialPlace(getTrial('matematik-johor-set-2-2025')), 'Johor Set 2')
})

// The 2024 sets. Selangor Set 3 is left out: its only scan is a marked-up copy.
const SETS_2024 = [
  'johor-mpsm',
  'johor-muar',
  'kedah',
  'kelantan',
  'kelantan-yik',
  'melaka',
  'mrsm',
  'negeri-sembilan',
  'perak',
  'perlis',
  'pulau-pinang',
  'sabah',
  'sbp',
  'selangor-set-1',
  'terengganu',
]

test('every 2024 Maths set is registered and its questions are complete', () => {
  for (const slug of SETS_2024) {
    const id = `matematik-${slug}-2024`
    const trial = getTrial(id)
    assert.ok(trial, `${id} is not registered`)
    assert.equal(trial.year, 2024, `${id} year`)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 40 }, (_, i) => i + 1), id)
    assert.equal(getTrialPaper(id, 'paper-1').count, 40, `${id} count`)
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

test('the two Johor 2024 Maths sets show different names in the paper lists', () => {
  assert.equal(trialPlace(getTrial('matematik-johor-mpsm-2024')), 'Johor MPSM')
  assert.equal(trialPlace(getTrial('matematik-johor-muar-2024')), 'Johor Muar')
})
