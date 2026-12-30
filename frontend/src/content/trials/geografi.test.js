import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { getTrial, getTrialPaper } from './index.js'

// Sets whose paper drops questions list the ones left out.
const SETS = {
  johor: [],
  kelantan: [],
  'kuala-lumpur': [23, 26],
  melaka: [],
  'negeri-sembilan': [],
  pahang: [],
  perak: [],
  perlis: [],
  sabah: [],
  sarawak: [],
  selangor: [],
  terengganu: [],
}

test('every 2026 Geography set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS)) {
    const id = `geografi-${slug}-2026`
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

// Sets whose paper drops questions list the ones left out.
const SETS_2025 = {
  johor: [],
  kelantan: [30, 31, 32],
  melaka: [],
  'negeri-sembilan': [],
  pahang: [],
  perak: [],
  'sarawak-set-1': [],
  'sarawak-set-2': [],
  'sarawak-set-3': [],
  'sarawak-set-4': [],
  terengganu: [],
}

test('every 2025 Geography set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS_2025)) {
    const id = `geografi-${slug}-2025`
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

const SETS_2024 = {
  kelantan: [],
  melaka: [],
  'negeri-sembilan': [],
  pahang: [],
  'selangor-set-1': [],
  'selangor-set-2': [],
  terengganu: [],
}

test('every 2024 Geography set is registered and its questions are complete', () => {
  for (const [slug, missing] of Object.entries(SETS_2024)) {
    const id = `geografi-${slug}-2024`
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
