#!/usr/bin/env node
// Turn a Sejarah Paper 2 PDF (question paper + marking scheme, text layer only)
// into the app's Paper 2 JSON shape:
//
//   { id, paperId: "paper-2", intro, sections: [ { id, title, instruction,
//     marks, questions: [ { n, stimulus, parts: [ { id, label, prompt, marks,
//     text, answers, bank, scheme, schemeNote } ] } ] } ] }
//
// The scheme supplies the numbers, the parts and the marking points. It does
// not supply a cloze sentence or single-word answers, so `text` stays empty and
// `answers`/`bank` stay empty; the marking points are kept verbatim in
// `scheme`. Nothing is guessed: a missing part, mark or scheme block is an
// error, and every part with no word-bank answer is listed as a flag.
//
//   node tools/papers/paper2.mjs <paper.pdf> --id=sejarah-sarawak-serian-2024
//   node tools/papers/paper2.mjs <paper.pdf> --id=<id> --dry-run --report
//
// No OCR. A PDF with no text layer is refused, not read.

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CONTENT_DIR = path.join(ROOT, 'frontend/src/content/trials')
const REPORTS_DIR = path.join(ROOT, 'papers/reports')

const MIN_YEAR = 2021
const SECTION_MARKS = { A: 40, B: 60 }
const SECTION_QUESTIONS = {
  A: [1, 2, 3, 4],
  B: [5, 6, 7, 8, 9],
}

export class Paper2Error extends Error {}

const clean = (text) =>
  String(text ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const compact = (text) => clean(text).replace(/\s+/g, '').toLowerCase()

const DOT_LINE = /^[\s.]+$/
const MARK = /\[\s*(\d{1,2})\s*(?:m\s*a\s*r\s*k\s*a\s*h|m)\s*\]/gi

function isNoise(line) {
  if (!line) return true
  if (DOT_LINE.test(line)) return true
  if (/^SULIT\b/i.test(line)) return true
  if (/^1249\/[12]$/.test(line)) return true
  if (/Lihat halaman sebelah/i.test(line)) return true
  if (/^20\d{2}@/.test(line)) return true
  if (/^Soalan Perincian Markah$/i.test(line)) return true
  return false
}

// Remove every [N markah] / [N m] from a line and return the marks it held.
function takeMarks(text) {
  const marks = []
  const rest = String(text ?? '').replace(MARK, (_, value) => {
    marks.push(Number(value))
    return ' '
  })
  return { text: clean(rest), marks }
}

// --- question paper -----------------------------------------------------------

// Reads the Kertas 2 question pages only: sections A and B, each question's
// stimulus, its parts (a)/(b)/(c), and the marks printed beside each part.
export function parseQuestionPaper(lines) {
  const questions = []
  let section = null
  let question = null
  let part = null
  let expectedN = 1

  const start = lines.findIndex((line) => compact(line) === 'bahagiana')
  if (start === -1) throw new Paper2Error('no "Bahagian A" question section found')
  const end = lines.findIndex(
    (line, index) => index > start && /^KERTAS SOALAN TAMAT/i.test(line),
  )

  const body = lines.slice(start + 1, end === -1 ? lines.length : end)
  section = 'A'

  for (const raw of body) {
    const line = clean(raw)
    if (!line) continue

    if (compact(line) === 'bahagianb') {
      section = 'B'
      question = null
      part = null
      continue
    }
    if (isNoise(line)) continue

    // A question number at the start of a new question. The next expected
    // number prevents a wrapped line from being read as a new question.
    let match = line.match(/^(\d{1,2})\s+(.+)$/)
    if (match && Number(match[1]) === expectedN) {
      question = {
        n: expectedN,
        section,
        stimulus: [match[2]],
        stimulusMarks: [],
        parts: [],
      }
      questions.push(question)
      expectedN += 1
      part = null
      continue
    }

    // (i)/(ii): a sub-part belongs to its parent part, not a new app part.
    match = line.match(/^\(\s*(i|ii|iii|iv)\s*\)\s*(.*)$/)
    if (part && match) {
      const taken = takeMarks(match[2])
      part.subs.push({ label: match[1], text: taken.text, marks: taken.marks })
      continue
    }

    match = line.match(/^\(\s*([a-c])\s*\)\s*(.*)$/)
    if (question && match) {
      const taken = takeMarks(match[2])
      part = {
        id: `${question.n}${match[1]}`,
        label: `${question.n} (${match[1]})`,
        prompt: taken.text,
        marks: taken.marks,
        subs: [],
      }
      // Some papers print the part's instruction above its "(a)" heading.
      if (!part.prompt && question.stimulus.length > 1) {
        part.prompt = question.stimulus.pop()
      }
      question.parts.push(part)
      continue
    }

    if (part) {
      const taken = takeMarks(line)
      if (part.subs.length) {
        const sub = part.subs[part.subs.length - 1]
        sub.text = clean(`${sub.text} ${taken.text}`)
        sub.marks.push(...taken.marks)
      } else {
        part.prompt = clean(`${part.prompt} ${taken.text}`)
        part.marks.push(...taken.marks)
      }
      continue
    }

    if (question) {
      const taken = takeMarks(line)
      question.stimulus.push(taken.text)
      question.stimulusMarks.push(...taken.marks)
    }
  }

  for (const q of questions) {
    q.stimulus = clean(q.stimulus.join(' '))
    for (const p of q.parts) {
      p.prompt = clean(p.prompt)
      if (p.subs.length) {
        const withText = p.subs.filter((sub) => sub.text && !/^[\s.]+$/.test(sub.text))
        if (withText.length) {
          p.prompt = clean(
            `${p.prompt} ${withText.map((sub) => `(${sub.label}) ${sub.text}`).join(' ')}`,
          )
        }
      }
      const own = p.marks
      const sub = p.subs.flatMap((item) => item.marks)
      if (own.length) p.marks = own.length > 1 ? own.reduce((a, b) => a + b, 0) : own[0]
      else if (sub.length) p.marks = sub.reduce((a, b) => a + b, 0)
      else p.marks = null
      delete p.subs
    }
  }

  return questions
}

// --- marking scheme -----------------------------------------------------------

function schemeStart(lines) {
  return lines.findIndex(
    (line, index) =>
      /^KERTAS 2$/i.test(clean(line)) &&
      lines
        .slice(index + 1, index + 8)
        .some((next) => /^Soalan Perincian Markah$/i.test(clean(next))),
  )
}

// Reads the marking-scheme pages. Each part (a)/(b)/(c) becomes one block:
// its marking points verbatim, and its "Mana-mana ..." note when printed.
export function parseScheme(lines, prompts = new Map()) {
  const start = schemeStart(lines)
  if (start === -1) throw new Paper2Error('no Kertas 2 marking scheme ("KERTAS 2") found')

  const parts = new Map()
  let questionN = 0
  let expectedN = 1
  let part = null

  for (const raw of lines.slice(start + 1)) {
    const line = clean(raw)
    if (!line) continue
    if (/^PERATURAN PEMARKAHAN TAMAT/i.test(line)) break
    if (isNoise(line)) continue

    let match = line.match(/^(\d{1,2})\s*\(\s*([a-c])\s*\)\s*(.*)$/)
    if (match) {
      questionN = Number(match[1])
      expectedN = Math.max(expectedN, questionN + 1)
      part = openPart(parts, `${questionN}${match[2]}`)
      continue
    }

    match = line.match(/^\(\s*([a-c])\s*\)\s*(.*)$/)
    if (match && questionN) {
      part = openPart(parts, `${questionN}${match[1]}`)
      continue
    }

    match = line.match(/^(\d{1,2})\s+(.+)$/)
    if (match && Number(match[1]) === expectedN) {
      questionN = Number(match[1])
      expectedN += 1
      part = null
      continue
    }

    if (!part) continue

    // A part heading can wrap onto the next line. The question paper already
    // holds that prompt, so a leading line that repeats its tail is dropped
    // rather than kept as a marking point.
    const prompt = prompts.get(part.id)
    if (prompt && part.points.length === 0) {
      const tail = line.replace(/[^a-z0-9]/gi, '').toLowerCase()
      const whole = prompt.replace(/[^a-z0-9]/gi, '').toLowerCase()
      if (tail.length > 8 && whole.endsWith(tail)) continue
    }

    // The note is guidance for the examiner, kept as its own field.
    if (/^[([{]?\s*mana\s*-?\s*mana/i.test(line)) {
      part.schemeMarks.push(...[...line.matchAll(MARK)].map((item) => Number(item[1])))
      const note = clean(line.replace(MARK, ' '))
      part.note = part.note ? `${part.note} ${note}` : note
      continue
    }

    const marks = [...line.matchAll(MARK)].map((item) => Number(item[1]))
    const withoutMarks = clean(line.replace(MARK, ' '))
    if (marks.length) part.schemeMarks.push(...marks)
    if (!withoutMarks) continue

    // F/H point rows end with the 1-mark column of the table.
    const point =
      /^[FH]\s*\d+/i.test(withoutMarks)
        ? withoutMarks.replace(/\s+\d{1,2}$/, '')
        : withoutMarks
    if (!point || /^\d{1,2}$/.test(point)) continue
    // Page numbers and rubric totals are not marking points.
    if (/^\[\s*\d+\s*-\s*\d+\s*(m|markah)\s*\]$/i.test(point)) continue
    // A wrapped point continues the F/H row above it.
    const last = part.points[part.points.length - 1]
    if (
      last &&
      /^[FH]\s*\d+/i.test(last) &&
      !/^[FH]\s*\d+/i.test(point) &&
      !/^\(\s*(i|ii|iii|iv)\s*\)/i.test(point)
    ) {
      part.points[part.points.length - 1] = clean(`${last} ${point}`)
    } else {
      part.points.push(point)
    }
  }

  return parts

  function openPart(map, id) {
    if (!map.has(id)) map.set(id, { id, points: [], note: null, schemeMarks: [] })
    return map.get(id)
  }
}

// --- shape --------------------------------------------------------------------

export function buildPaper2({ id, questions, scheme, intro }) {
  const sections = ['A', 'B'].map((letter) => {
    const sectionQuestions = questions.filter((q) => q.section === letter)
    return {
      id: letter,
      title: `Bahagian ${letter}`,
      instruction: letter === 'A' ? 'Answer all questions.' : 'Answer three questions only.',
      marks: SECTION_MARKS[letter],
      ...(letter === 'B' ? { choose: 3 } : {}),
      questions: sectionQuestions.map((q) => ({
        n: q.n,
        ...(q.stimulus ? { stimulus: q.stimulus } : {}),
        parts: q.parts.map((p) => {
          const block = scheme.get(p.id)
          return {
            id: p.id,
            label: p.label,
            prompt: p.prompt,
            marks: p.marks,
            text: '',
            answers: [],
            bank: [],
            scheme: block?.points ?? [],
            ...(block?.note ? { schemeNote: block.note } : {}),
          }
        }),
      })),
    }
  })

  return {
    id,
    paperId: 'paper-2',
    intro:
      intro ??
      'Answer each part yourself, then open the marking scheme. The scheme keeps the official marking points.',
    sections,
  }
}

// The Paper 2 checks: numbers, marks, parts and marking notes. The multiple
// choice checks do not apply here.
export function checkPaper2(paper) {
  const errors = []
  const flags = []

  if (!paper || typeof paper !== 'object') return { ok: false, errors: ['paper is not an object'], flags, counts: {} }
  if (!paper.id) errors.push('missing id')
  if (paper.paperId !== 'paper-2') errors.push('paperId must be "paper-2"')
  if (!Array.isArray(paper.sections)) return { ok: false, errors: [...errors, 'sections must be an array'], flags, counts: {} }

  const counts = { questions: 0, parts: 0, marks: 0, schemePoints: 0, answers: 0 }
  const seenIds = new Set()

  for (const letter of ['A', 'B']) {
    const section = paper.sections.find((item) => item.id === letter)
    if (!section) {
      errors.push(`missing Bahagian ${letter}`)
      continue
    }
    if (section.marks !== SECTION_MARKS[letter]) {
      errors.push(`Bahagian ${letter} must declare ${SECTION_MARKS[letter]} marks, found ${section.marks}`)
    }
    if (letter === 'B' && section.choose !== 3) errors.push('Bahagian B must ask for 3 of 5 questions')
    if (!Array.isArray(section.questions)) {
      errors.push(`Bahagian ${letter} questions must be an array`)
      continue
    }

    const numbers = section.questions.map((q) => q.n)
    const expected = SECTION_QUESTIONS[letter]
    if (numbers.length !== expected.length || numbers.some((n, index) => n !== expected[index])) {
      errors.push(`Bahagian ${letter} must hold questions ${expected.join(', ')}, found ${numbers.join(', ') || 'none'}`)
    }

    let sectionMarks = 0
    for (const question of section.questions) {
      let questionMarks = 0
      counts.questions += 1
      if (!Number.isInteger(question.n)) errors.push('a question has no number')
      if (!Array.isArray(question.parts) || question.parts.length === 0) {
        errors.push(`question ${question.n} has no parts`)
        continue
      }
      const labels = new Set()
      for (const part of question.parts) {
        counts.parts += 1
        if (seenIds.has(part.id)) errors.push(`duplicate part id ${part.id}`)
        seenIds.add(part.id)
        if (!part.id?.startsWith(String(question.n))) {
          errors.push(`part ${part.id} does not belong to question ${question.n}`)
        }
        if (!/^\d{1,2} \([a-c]\)$/.test(part.label ?? '')) {
          errors.push(`part ${part.id} has a bad label: ${part.label ?? 'none'}`)
        } else {
          const letter = part.label.slice(-2, -1)
          if (labels.has(letter)) errors.push(`question ${question.n} repeats part (${letter})`)
          labels.add(letter)
        }
        if (!part.prompt || !part.prompt.trim()) errors.push(`part ${part.id} has no question text`)
        if (!Number.isInteger(part.marks) || part.marks < 1) {
          errors.push(`part ${part.id} has no mark value`)
        } else {
          sectionMarks += part.marks
          questionMarks += part.marks
          counts.marks += part.marks
        }

        const blanks = (String(part.text ?? '').match(/\{\{\d+\}\}/g) || []).length
        if (!Array.isArray(part.answers)) errors.push(`part ${part.id} answers must be an array`)
        else if (blanks !== part.answers.length) {
          errors.push(`part ${part.id} has ${blanks} blanks but ${part.answers.length} answers`)
        }
        if (!Array.isArray(part.bank)) errors.push(`part ${part.id} bank must be an array`)
        if (!Array.isArray(part.scheme) || part.scheme.length === 0) {
          errors.push(`part ${part.id} has no marking point`)
        } else {
          counts.schemePoints += part.scheme.length
        }
        if (part.schemeNote != null && typeof part.schemeNote !== 'string') {
          errors.push(`part ${part.id} schemeNote must be a string`)
        }

        if (Array.isArray(part.answers)) {
          counts.answers += part.answers.length
          if (part.answers.length === 0) flags.push(`part ${part.id}: no word-bank answer in the scheme`)
          else if (part.answers.some((answer) => typeof answer !== 'string' || !answer.trim())) {
            flags.push(`part ${part.id}: an answer is empty`)
          }
        }
      }

      // Bahagian B is answered as three of five questions, so every question
      // is worth 20 and the section is 60; the five are not added together.
      if (letter === 'B' && questionMarks !== SECTION_MARKS.B / section.choose) {
        errors.push(`question ${question.n} adds to ${questionMarks} marks, not 20`)
      }
    }

    const declared = letter === 'B' ? SECTION_MARKS.B / section.choose : SECTION_MARKS[letter]
    const actual = letter === 'B' ? sectionMarks / section.questions.length : sectionMarks
    if (actual !== declared) {
      errors.push(
        letter === 'B'
          ? `Bahagian B questions average ${actual} marks, not ${declared}`
          : `Bahagian ${letter} parts add to ${sectionMarks} marks, not ${SECTION_MARKS[letter]}`,
      )
    }
  }

  // The app scores one sitting: all of Bahagian A plus three of Bahagian B.
  if (paper.sections.every((section) => Number.isInteger(section.marks))) {
    counts.marks = paper.sections.reduce((sum, section) => sum + section.marks, 0)
  }

  return { ok: errors.length === 0, errors, flags, counts }
}

// --- CLI ----------------------------------------------------------------------

async function extractLines(file) {
  const doc = await getDocument({ url: file, useSystemFonts: true }).promise
  const pages = []
  let chars = 0

  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n)
    const content = await page.getTextContent()
    const rows = new Map()
    for (const item of content.items) {
      if (typeof item.str !== 'string' || !item.str.trim()) continue
      chars += item.str.length
      const y = Math.round(item.transform[5])
      if (!rows.has(y)) rows.set(y, [])
      rows.get(y).push({ x: item.transform[4], text: item.str })
    }
    const lines = [...rows.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items
          .sort((a, b) => a.x - b.x)
          .map((item) => item.text)
          .join(' '),
      )
    pages.push(...lines)
  }

  return { lines: pages, chars, numPages: doc.numPages }
}

function yearOf(file) {
  const match = path.relative(ROOT, file).split(path.sep).find((part) => /^20\d{2}$/.test(part))
  return match ? Number(match) : null
}

function placeOf(file) {
  const parts = path.relative(ROOT, file).split(path.sep)
  return parts[3] ?? ''
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function main() {
  const opts = { file: null, id: null, out: CONTENT_DIR, report: false, dryRun: false, json: false }
  for (const arg of process.argv.slice(2)) {
    if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--report') opts.report = true
    else if (arg === '--json') opts.json = true
    else if (arg.startsWith('--id=')) opts.id = arg.slice(5)
    else if (arg.startsWith('--out=')) opts.out = arg.slice(6)
    else if (!arg.startsWith('--')) opts.file = arg
  }

  if (!opts.file) {
    console.error('Usage: node tools/papers/paper2.mjs <paper.pdf> --id=<trial-id> [--dry-run] [--report]')
    process.exit(2)
  }

  const file = path.resolve(opts.file)
  const year = yearOf(file)
  const place = placeOf(file)
  const id = opts.id ?? `sejarah-${slugify(place)}-${year ?? ''}`

  if (!year || year < MIN_YEAR) throw new Paper2Error(`year ${year ?? '?'} is before ${MIN_YEAR}`)
  const subject = path.relative(ROOT, file).split(path.sep)[2]
  if (subject !== 'Sejarah') throw new Paper2Error(`not a Sejarah paper: ${subject ?? 'unknown'}`)

  const { lines, chars, numPages } = await extractLines(file)
  if (chars < 200) throw new Paper2Error('no text layer (a scanned paper); OCR is not used')

  const questions = parseQuestionPaper(lines)
  const prompts = new Map(
    questions.flatMap((question) => question.parts.map((part) => [part.id, part.prompt])),
  )
  const scheme = parseScheme(lines, prompts)
  const paper = buildPaper2({ id, questions, scheme })

  const result = checkPaper2(paper)
  const schemeMarks = new Map()
  for (const [partId, block] of scheme) schemeMarks.set(partId, block.schemeMarks)
  const markWarnings = []
  for (const section of paper.sections) {
    for (const question of section.questions) {
      for (const part of question.parts) {
        const found = [...new Set(schemeMarks.get(part.id) ?? [])]
        const differing = found.filter((mark) => mark !== part.marks)
        if (differing.length) {
          markWarnings.push(`${part.id}: question paper says ${part.marks}m, scheme says ${differing.join('/')}m`)
        }
      }
    }
  }

  const report = {
    id,
    file: path.relative(ROOT, file),
    pages: numPages,
    year,
    place,
    ...result,
    markWarnings,
  }

  if (opts.json) console.log(JSON.stringify(paper, null, 2))

  if (!result.ok) {
    if (opts.report) {
      await fs.mkdir(REPORTS_DIR, { recursive: true })
      await fs.writeFile(path.join(REPORTS_DIR, `${id}.paper2.report.json`), `${JSON.stringify(report, null, 2)}\n`)
    }
    console.error(`paper2: refused ${id}`)
    for (const error of result.errors) console.error(`  error: ${error}`)
    process.exit(1)
  }

  if (!opts.dryRun) {
    await fs.mkdir(opts.out, { recursive: true })
    await fs.writeFile(
      path.join(opts.out, `${id}.paper2.json`),
      `${JSON.stringify(paper, null, 2)}\n`,
    )
    if (opts.report) {
      await fs.mkdir(REPORTS_DIR, { recursive: true })
      await fs.writeFile(path.join(REPORTS_DIR, `${id}.paper2.report.json`), `${JSON.stringify(report, null, 2)}\n`)
    }
  }

  console.log(
    `paper2: ${id} · ${result.counts.questions} questions · ${result.counts.parts} parts · ` +
      `${result.counts.marks} marks · ${result.counts.schemePoints} marking points · ` +
      `${result.counts.answers} answers` +
      (result.flags.length ? ` · ${result.flags.length} flagged` : '') +
      (opts.dryRun ? ' · dry run' : ''),
  )
  for (const warning of markWarnings) console.warn(`  mark: ${warning}`)
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) {
  main().catch((error) => {
    console.error(`paper2: ${error instanceof Paper2Error ? error.message : error.stack}`)
    process.exit(1)
  })
}
