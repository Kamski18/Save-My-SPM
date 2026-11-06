// One-off migration: replace the open-ended Chemistry practice questions with the
// multiple-choice versions authored in tools/_mcq. Run from frontend:
//   node tools/apply-mcq.mjs
// Files are named f4-c3.json / f5-c2.json (form + chapter id). The JSON keeps its
// 2-space indent and CRLF line endings.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dir = join(here, '_mcq')

const targets = {
  f4: join(here, '..', 'src', 'content', 'chemistry-form-4.json'),
  f5: join(here, '..', 'src', 'content', 'chemistry-form-5.json'),
}

const sets = new Map()
for (const name of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const [, form, chapter] = name.match(/^(f[45])-c(\d+)\.json$/) || []
  if (!form) throw new Error(`unexpected file name: ${name}`)
  const questions = JSON.parse(readFileSync(join(dir, name), 'utf8'))
  for (const [i, q] of questions.entries()) {
    if (!Array.isArray(q.choices) || q.choices.length !== 4) {
      throw new Error(`${name} #${i} must have exactly 4 choices`)
    }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
      throw new Error(`${name} #${i} has an invalid answer index`)
    }
    if (new Set(q.choices).size !== 4) throw new Error(`${name} #${i} has duplicate choices`)
  }
  sets.set(`${form}-c${chapter}`, sets.get(`${form}-c${chapter}`) || [])
  sets.get(`${form}-c${chapter}`).push(...questions)
}

for (const [form, path] of Object.entries(targets)) {
  const data = JSON.parse(readFileSync(path, 'utf8'))
  let replaced = 0
  for (const chapter of data.chapters) {
    const key = `${form}-c${chapter.id}`
    if (!sets.has(key)) continue
    const questions = sets.get(key)
    if (chapter.questions.length !== questions.length) {
      throw new Error(`${key}: ${chapter.questions.length} old vs ${questions.length} new questions`)
    }
    chapter.questions = questions
    replaced += 1
  }
  writeFileSync(path, `${JSON.stringify(data, null, 2).replace(/\n/g, '\r\n')}\r\n`)
  console.log(`${form}: rewrote ${replaced} chapter(s)`)
}
