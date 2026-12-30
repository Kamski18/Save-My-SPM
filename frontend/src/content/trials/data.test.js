import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const dir = path.dirname(fileURLToPath(import.meta.url))
const papers = readdirSync(dir).filter((name) => name.endsWith('.paper1.json'))

// The app marks answers by option index, starting at zero. A one-based key, or
// an index past the last choice, marks the wrong option without warning.
test('every Paper 1 answer key is zero-based and inside its choices', () => {
  assert.ok(papers.length > 0)
  for (const name of papers) {
    const { questions = [] } = JSON.parse(readFileSync(path.join(dir, name), 'utf8'))
    for (const question of questions) {
      if (question.answer == null) continue
      const where = `${name} Q${question.n}`
      if (question.type === 'fill') {
        assert.equal(typeof question.answer, 'string', `${where} has a non-text fill answer`)
        assert.ok(question.answer.trim(), `${where} has an empty fill answer`)
        continue
      }
      const choices = question.choices || []
      assert.ok(Number.isInteger(question.answer), `${where} answer is not an index`)
      assert.ok(
        question.answer >= 0 && question.answer < choices.length,
        `${where} answer ${question.answer} is outside ${choices.length} choices`,
      )
    }
  }
})

// Where a student answers some questions of a section, each is worth the same
// and the chosen ones add up to the section.
test('a Paper 2 section with a choice adds up to its marks', () => {
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.paper2.json'))) {
    const { sections } = JSON.parse(readFileSync(path.join(dir, name), 'utf8'))
    for (const section of sections.filter((item) => item.choose)) {
      for (const question of section.questions) {
        const marks = question.parts.reduce((sum, part) => sum + part.marks, 0)
        assert.equal(marks * section.choose, section.marks, `${name} Q${question.n}`)
      }
    }
  }
})
