import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { getTrial, getTrialPaper } from './index.js'

// The 2025 Business (Perniagaan) trial Paper 1 sets.
const SETS_2025 = [
  'johor-muar',
  'kedah',
  'kelantan',
  'kuala-lumpur',
  'melaka',
  'negeri-sembilan',
  'pahang',
  'perak',
  'perlis',
  'pulau-pinang',
  'sabah',
  'selangor',
  'terengganu',
]

// The 2024 Business (Perniagaan) trial Paper 1 sets.
const SETS_2024 = [
  'johor',
  'kedah',
  'kelantan',
  'kelantan-yik',
  'kuala-lumpur',
  'melaka',
  'negeri-sembilan',
  'pahang',
  'perak',
  'perlis',
  'pulau-pinang',
  'sabah',
  'sarawak',
  'selangor-set-1',
  'selangor-set-2',
  'terengganu',
]

const load = (id) => JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
const publicFile = (src) => new URL(`../../../public${src}`, import.meta.url)

test('every 2025 Business set is registered with all 40 questions', () => {
  for (const slug of SETS_2025) {
    const id = `perniagaan-${slug}-2025`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2025, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, 40, id)
    const set = load(id)
    assert.equal(set.questions.length, 40, id)
    assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 40 }, (_, i) => i + 1), id)
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      assert.equal(q.choices.length, 4, `${id} question ${q.n}`)
      if (!q.optionFigure) {
        for (const c of q.choices) assert.ok(String(c).trim(), `${id} question ${q.n} has an empty choice`)
      }
      assert.ok(q.answer >= 0 && q.answer < 4, `${id} question ${q.n} has no valid key`)
      for (const f of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(publicFile(f.src)), `${id} question ${q.n} figure ${f.src} is missing`)
      }
    }
  }
})

test('every 2024 Business set is registered with all 40 questions', () => {
  for (const slug of SETS_2024) {
    const id = `perniagaan-${slug}-2024`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2024, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, 40, id)
    const set = load(id)
    assert.equal(set.questions.length, 40, id)
    assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 40 }, (_, i) => i + 1), id)
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      assert.equal(q.choices.length, 4, `${id} question ${q.n}`)
      if (!q.optionFigure) {
        for (const c of q.choices) assert.ok(String(c).trim(), `${id} question ${q.n} has an empty choice`)
      }
      assert.ok(q.answer >= 0 && q.answer < 4, `${id} question ${q.n} has no valid key`)
      for (const f of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(publicFile(f.src)), `${id} question ${q.n} figure ${f.src} is missing`)
      }
    }
  }
})
