import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getTrial } from './index.js'
import { SCHEME_CHECKS, needsTeacherCheck } from './scheme-checks.js'

test('every scheme check names a registered paper and a question it has', () => {
  for (const [id, numbers] of Object.entries(SCHEME_CHECKS)) {
    assert.ok(getTrial(id), `${id} is not registered`)
    const set = JSON.parse(readFileSync(new URL(`./${id}.paper1.json`, import.meta.url), 'utf8'))
    const present = new Set(set.questions.map((q) => q.n))
    for (const n of numbers) assert.ok(present.has(n), `${id} has no question ${n}`)
  }
})

test('needsTeacherCheck flags only the listed questions', () => {
  assert.equal(needsTeacherCheck('kimia-perlis-2024', 27), true)
  assert.equal(needsTeacherCheck('kimia-perlis-2024', 26), false)
  assert.equal(needsTeacherCheck('no-such-trial', 1), false)
})
