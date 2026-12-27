import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { getTrial, getTrialPaper } from './index.js'

const SETS_2025 = {
  johor: 40,
  kedah: 40,
  kelantan: 40,
  'kelantan-yik': 40,
  'kuala-lumpur': 39,
  melaka: 40,
  'negeri-sembilan': 40,
  pahang: 40,
  perak: 40,
  'pulau-pinang': 40,
  putrajaya: 40,
  smka: 40,
  selangor: 40,
  terengganu: 40,
}

const load = (id) => JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
const publicFile = (src) => new URL(`../../../public${src}`, import.meta.url)

test('every 2025 Science set is registered and its question count matches its paper', () => {
  for (const [slug, count] of Object.entries(SETS_2025)) {
    const id = `sains-${slug}-2025`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2025, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, count, id)
    const set = load(id)
    assert.equal(set.questions.length, count, id)
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      assert.equal(q.choices.length, 4, `${id} question ${q.n}`)
      for (const c of q.choices) assert.ok(String(c).trim(), `${id} question ${q.n} has an empty choice`)
      assert.ok(q.answer >= 0 && q.answer < 4, `${id} question ${q.n} has no valid key`)
      for (const f of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(publicFile(f.src)), `${id} question ${q.n} figure ${f.src} is missing`)
      }
    }
  }
})

test('the 2025 Kuala Lumpur Science set leaves out the bonus Question 9', () => {
  const set = load('sains-kuala-lumpur-2025')
  assert.ok(!set.questions.some((q) => q.n === 9))
})

const SETS_2024 = ['kedah', 'kelantan', 'kelantan-yik', 'melaka', 'negeri-sembilan', 'pahang', 'perak', 'perlis', 'pulau-pinang-set-1', 'pulau-pinang-set-2', 'sbp', 'selangor', 'smka']

test('every 2024 Science set is registered with 40 keyed questions and its figures', () => {
  for (const slug of SETS_2024) {
    const id = `sains-${slug}-2024`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2024, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, 40, id)
    const set = load(id)
    assert.equal(set.questions.length, 40, id)
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      assert.equal(q.choices.length, 4, `${id} question ${q.n}`)
      for (const c of q.choices) assert.ok(String(c).trim(), `${id} question ${q.n} has an empty choice`)
      assert.ok(q.answer >= 0 && q.answer < 4, `${id} question ${q.n} has no valid key`)
      for (const f of [q.figure, ...(q.figures || []), q.optionFigure].filter(Boolean)) {
        assert.ok(existsSync(publicFile(f.src)), `${id} question ${q.n} figure ${f.src} is missing`)
      }
    }
  }
})
