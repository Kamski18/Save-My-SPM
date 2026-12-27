import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getTrial, getTrialPaper, trialPlace } from './index.js'
import { fillIsCorrect, isFillQuestion, isQuestionAnswered } from '../../lib/trials.js'
import { scoreSet } from '../../lib/scoring.js'

const paper = JSON.parse(
  readFileSync(new URL('./bahasa-inggeris-johor-2026.paper1.json', import.meta.url), 'utf8'),
)

test('the Johor English paper is registered as a 40-question Paper 1', () => {
  assert.ok(getTrial('bahasa-inggeris-johor-2026'))
  assert.equal(getTrialPaper('bahasa-inggeris-johor-2026', 'paper-1')?.count, 40)
  assert.equal(paper.questions.length, 40)
})

test('every English question has a stem, and every choice question has a valid key', () => {
  for (const question of paper.questions) {
    assert.ok(question.stem.trim(), `question ${question.n} has no stem`)
    if (isFillQuestion(question)) {
      assert.ok(question.answer, `question ${question.n} has no answer`)
      continue
    }
    assert.ok(question.choices.length >= 3, `question ${question.n} has too few choices`)
    assert.ok(
      Number.isInteger(question.answer) &&
        question.answer >= 0 &&
        question.answer < question.choices.length,
      `question ${question.n} has no valid key`,
    )
  }
})

test('every question that names a passage can find it', () => {
  const ids = new Set(paper.passages.map((passage) => passage.id))
  for (const question of paper.questions) {
    if (!question.passage) continue
    assert.ok(ids.has(question.passage), `question ${question.n} points at a missing passage`)
  }
})

test('a written summary answer is marked against the words it accepts', () => {
  const fill = paper.questions.filter(isFillQuestion)
  assert.equal(fill.length, 4)
  assert.ok(fillIsCorrect(fill[0], ' House '))
  assert.ok(!fillIsCorrect(fill[0], 'home'))
  assert.equal(isQuestionAnswered(fill[0], ''), false)
  assert.equal(isQuestionAnswered(fill[0], 'house'), true)
})

test('the result card scores the written summary answer too', () => {
  const questions = paper.questions.map((question) => ({
    q: question.stem,
    choices: question.choices || [],
    answer: question.answer,
    type: question.type,
    accept: question.accept,
  }))
  const answers = { 36: 'house', 0: paper.questions[0].answer }
  const score = scoreSet(questions, answers)
  assert.equal(score.correct, 2)
  assert.equal(score.total, 40)
})

const STATE_SETS = [
  'kedah', 'kelantan', 'melaka', 'negeri-sembilan', 'pahang', 'perak', 'perlis',
  'pulau-pinang', 'sbp', 'selangor-set-1', 'selangor-set-2', 'terengganu',
]

test('every 2026 English state set is registered with 40 valid questions', () => {
  for (const slug of STATE_SETS) {
    const id = `bahasa-inggeris-${slug}-2026`
    assert.ok(getTrial(id), `${id} is not registered`)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 40 }, (_, i) => i + 1), id)
    const passages = new Set(set.passages.map((p) => p.id))
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      if (q.passage) assert.ok(passages.has(q.passage), `${id} question ${q.n} points at a missing passage`)
      if (isFillQuestion(q)) {
        assert.ok(fillIsCorrect(q, q.answer), `${id} question ${q.n} rejects its own answer`)
      } else {
        assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${id} question ${q.n} has no valid key`)
      }
    }
  }
})

test('the two Selangor English sets show different names in the paper lists', () => {
  assert.equal(trialPlace(getTrial('bahasa-inggeris-selangor-set-1-2026')), 'Selangor Set 1')
  assert.equal(trialPlace(getTrial('bahasa-inggeris-selangor-set-2-2026')), 'Selangor Set 2')
})

const SETS_2025 = {
  johor: 40, kedah: 40, kelantan: 40, melaka: 40, 'negeri-sembilan': 40, pahang: 40,
  perak: 40, perlis: 40, 'pulau-pinang': 40, putrajaya: 40, 'sabk-set-1': 40,
  'sabk-set-2': 38, selangor: 40, terengganu: 40,
}

test('every 2025 English set is registered and its question count matches its paper', () => {
  for (const [slug, count] of Object.entries(SETS_2025)) {
    const id = `bahasa-inggeris-${slug}-2025`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2025, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, count, id)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    assert.equal(set.questions.length, count, id)
    assert.equal(set.questions.filter(isFillQuestion).length, 4, id)
    const passages = new Set(set.passages.map((p) => p.id))
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      if (q.passage) assert.ok(passages.has(q.passage), `${id} question ${q.n} points at a missing passage`)
      if (isFillQuestion(q)) {
        assert.ok(fillIsCorrect(q, q.answer), `${id} question ${q.n} rejects its own answer`)
      } else {
        assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${id} question ${q.n} has no valid key`)
      }
    }
  }
})

test('the SABK 2025 English set leaves out the two questions that do not match their texts', () => {
  const set = JSON.parse(
    readFileSync(new URL('./bahasa-inggeris-sabk-set-2-2025.paper1.json', import.meta.url), 'utf8'),
  )
  assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 38 }, (_, i) => i + 3))
  assert.equal(trialPlace(getTrial('bahasa-inggeris-sabk-set-1-2025')), 'SABK Set 1')
  assert.equal(trialPlace(getTrial('bahasa-inggeris-sabk-set-2-2025')), 'SABK Set 2')
})

const SETS_2024 = [
  'johor-batu-pahat', 'johor-kluang-set-a', 'johor-kluang-set-b', 'johor-muar', 'johor-pontian',
  'johor-segamat-set-1', 'johor-segamat-set-2', 'kedah', 'kelantan', 'melaka', 'negeri-sembilan',
  'pahang', 'perak', 'perlis', 'pulau-pinang', 'sabah', 'sarawak', 'sbp', 'selangor-set-1',
  'selangor-set-2', 'smka-sabk', 'terengganu',
]

test('every 2024 English set is registered with all 40 questions', () => {
  for (const slug of SETS_2024) {
    const id = `bahasa-inggeris-${slug}-2024`
    assert.ok(getTrial(id), `${id} is not registered`)
    assert.equal(getTrial(id).year, 2024, id)
    assert.equal(getTrialPaper(id, 'paper-1')?.count, 40, id)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    assert.deepEqual(set.questions.map((q) => q.n), Array.from({ length: 40 }, (_, i) => i + 1), id)
    assert.equal(set.questions.filter(isFillQuestion).length, 4, id)
    const passages = new Set(set.passages.map((p) => p.id))
    for (const q of set.questions) {
      assert.ok(q.stem.trim(), `${id} question ${q.n} has no stem`)
      if (q.passage) assert.ok(passages.has(q.passage), `${id} question ${q.n} points at a missing passage`)
      if (isFillQuestion(q)) {
        assert.ok(fillIsCorrect(q, q.answer), `${id} question ${q.n} rejects its own answer`)
      } else {
        assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${id} question ${q.n} has no valid key`)
      }
    }
  }
})

test('the Johor 2024 English district sets show different names in the paper lists', () => {
  assert.equal(trialPlace(getTrial('bahasa-inggeris-johor-kluang-set-a-2024')), 'Johor (Kluang) Set A')
  assert.equal(trialPlace(getTrial('bahasa-inggeris-johor-segamat-set-2-2024')), 'Johor (Segamat) Set 2')
  assert.equal(trialPlace(getTrial('bahasa-inggeris-smka-sabk-2024')), 'SMKA & SABK')
})
