import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { getTrial, getTrialPaper } from './index.js'

// 2025 sets whose paper drops questions list the ones left out.
const SETS_2025 = {
  'johor-set-2': [],
  kedah: [10, 15, 21],
  kelantan: [],
  'kuala-lumpur': [13],
  melaka: [],
  mrsm: [24],
  'negeri-sembilan': [11],
  'pahang-set-1': [3, 17, 19, 29],
  'pahang-set-2': [5, 17],
  perak: [16],
  perlis: [],
  sbp: [],
  selangor: [],
  smka: [27],
  terengganu: [24],
}

test('every 2025 Chemistry set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS_2025)) {
    const id = `kimia-${slug}-2025`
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
      for (const fig of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(new URL(`../../../public${fig.src}`, import.meta.url)), `${id} question ${q.n} figure ${fig.src} is missing`)
      }
    }
  }
})

const SETS_2024 = {
  'johor-batu-pahat': [2],
  'johor-mpsm': [21],
  'johor-muar': [8, 34],
  'johor-pasir-gudang-set-1': [4],
  'johor-pasir-gudang-set-2': [],
  'johor-pontian': [],
  kedah: [2, 5, 8, 23],
  kelantan: [3, 4, 15, 22, 28, 38],
  melaka: [],
  mrsm: [],
  'negeri-sembilan': [],
  pahang: [18, 23, 25, 28, 39],
  perak: [1, 10, 14],
  perlis: [4],
  putrajaya: [2, 23],
  sbp: [16],
  'selangor-set-2': [13, 19],
  terengganu: [],
}


test('every 2024 Chemistry set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS_2024)) {
    const id = `kimia-${slug}-2024`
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
      for (const fig of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(new URL(`../../../public${fig.src}`, import.meta.url)), `${id} question ${q.n} figure ${fig.src} is missing`)
      }
    }
  }
})
