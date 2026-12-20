#!/usr/bin/env node
// Turn a Paper 1 trial PDF (plus its marking scheme) into the app's paper JSON.
//
//   { id, paperId: "paper-1", questions: [ { n, stem, choices: [4], answer } ] }
//
// Everything runs locally with pdfjs-dist. Nothing is guessed silently: every
// parse that does not line up (missing choice, missing answer, scanned page)
// is written to a report and the file is refused rather than half-written.

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { readingOrder, tableAnswers } from './columns.mjs'
import {
  ocrPages,
  ocrRefusal,
  paperConfidence,
  questionConfidence,
  OcrUnavailable,
  OCR_DPI,
} from './ocr.mjs'
import { visionPages, VisionUnavailable } from './vision.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CONTENT_DIR = path.join(ROOT, 'frontend/src/content/trials')
// Cropped figures live beside the paper they belong to, as public assets, and
// stay out of git with the PDFs.
const FIGURES_DIR = path.join(ROOT, 'frontend/public/trials')
// Drafts are review copies only. They live outside the app's content folder,
// so a draft can never be loaded as a playable paper.
const DRAFTS_DIR = path.join(ROOT, 'papers/drafts')

// --- subject / place normalisation ------------------------------------------
// The site is inconsistent: 2026 uses "Matematik", 2025 "Matematik (Mathematics)",
// and "Pendidkan Islam" is a typo folder that exists alongside the correct one.
const SUBJECTS = new Map(
  Object.entries({
    'matematik': 'Matematik',
    'matematik (mathematics)': 'Matematik',
    mathematics: 'Matematik',
    maths: 'Matematik',
    'maths (matematik)': 'Matematik',
    'matematik tambahan': 'Matematik Tambahan',
    'matematik tambahan (add maths)': 'Matematik Tambahan',
    'add maths': 'Matematik Tambahan',
    sejarah: 'Sejarah',
    'pendidikan islam': 'Pendidikan Islam',
    'pendidkan islam': 'Pendidikan Islam',
    'pendidikan moral': 'Pendidikan Moral',
    moral: 'Pendidikan Moral',
    biologi: 'Biologi',
    'biologi (biology)': 'Biologi',
    biology: 'Biologi',
    fizik: 'Fizik',
    'fizik (physics)': 'Fizik',
    physics: 'Fizik',
    kimia: 'Kimia',
    'kimia (chemistry)': 'Kimia',
    chemistry: 'Kimia',
    sains: 'Sains',
    science: 'Sains',
    'sains (science)': 'Sains',
    'bahasa melayu': 'Bahasa Melayu',
    bm: 'Bahasa Melayu',
    'bahasa inggeris': 'Bahasa Inggeris',
    'bahasa cina': 'Bahasa Cina',
    'bahasa arab': 'Bahasa Arab',
    english: 'Bahasa Inggeris',
    ekonomi: 'Ekonomi',
    'ekonomi asas': 'Ekonomi Asas',
    geografi: 'Geografi',
    perdagangan: 'Perdagangan',
    'prinsip perakaunan': 'Prinsip Perakaunan',
    'sains komputer': 'Sains Komputer',
    'kesusasteraan melayu komunikatif': 'Kesusasteraan Melayu Komunikatif',
    perniagaan: 'Perniagaan',
  }),
)

const PLACES = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Perak',
  'Perlis',
  'Pulau Pinang',
  'Sabah',
  'Sarawak',
  'Selangor',
  'Terengganu',
  'Kuala Lumpur',
  'Putrajaya',
  'SBP',
  'MRSM',
  'SABK',
  'SMKA',
]

const PLACE_ALIASES = new Map([
  ['kl', 'Kuala Lumpur'],
  ['wp kuala lumpur', 'Kuala Lumpur'],
  ['n sembilan', 'Negeri Sembilan'],
  ['n. sembilan', 'Negeri Sembilan'],
  ['penang', 'Pulau Pinang'],
  ['pulau pinang', 'Pulau Pinang'],
])

function canonicalSubject(name) {
  const key = String(name || '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
  return SUBJECTS.get(key) ?? null
}

function canonicalPlace(name) {
  const key = String(name || '').trim()
  if (!key) return null
  const lower = key.toLowerCase()
  if (PLACE_ALIASES.has(lower)) return PLACE_ALIASES.get(lower)
  const hit = PLACES.find((place) => place.toLowerCase() === lower)
  return hit ?? null
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// --- arguments ---------------------------------------------------------------

function parseArgs(argv) {
  const opts = {
    file: null,
    dir: null,
    scheme: null,
    out: CONTENT_DIR,
    id: null,
    expected: 40,
    force: false,
    dryRun: false,
    report: null,
    printJson: false,
    figures: false,
    ocr: true,
    ocrDpi: OCR_DPI,
    ocrPsm: 3,
    ocrEngine: 'tesseract',
    draft: false,
    help: false,
    unknown: [],
  }
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--force') opts.force = true
    else if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--json') opts.printJson = true
    else if (arg === '--figures') opts.figures = true
    else if (arg === '--draft') opts.draft = true
    else if (arg === '--no-ocr') opts.ocr = false
    else if (arg.startsWith('--ocr-dpi=')) opts.ocrDpi = Number(arg.slice(10))
    else if (arg.startsWith('--ocr-psm=')) opts.ocrPsm = Number(arg.slice(10))
    else if (arg.startsWith('--ocr-engine=')) opts.ocrEngine = arg.slice(13)
    else if (arg === '--report') opts.report = true
    else if (arg.startsWith('--dir=')) opts.dir = arg.slice(6)
    else if (arg.startsWith('--scheme=')) opts.scheme = arg.slice(9)
    else if (arg.startsWith('--out=')) opts.out = arg.slice(6)
    else if (arg.startsWith('--id=')) opts.id = arg.slice(5)
    else if (arg.startsWith('--expected=')) opts.expected = Number(arg.slice(11))
    else if (arg.startsWith('--report=')) opts.report = arg.slice(9)
    else if (arg.startsWith('--')) opts.unknown.push(arg)
    else opts.file = arg
  }
  return opts
}

// Imported by tests as a module: only act as a CLI when run directly.
const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href

const opts = parseArgs(isMain ? process.argv.slice(2) : [])

if (isMain && (opts.help || (!opts.file && !opts.dir))) {
  console.log(`Usage: node tools/papers/to-json.mjs <paper1.pdf> [options]
       node tools/papers/to-json.mjs --dir=papers/2025 [options]

  --scheme=<pdf>    marking scheme / answers PDF (default: a sibling
                    Skema/Jawapan/Answer file for the same set)
  --out=<dir>       where the JSON goes (default frontend/src/content/trials)
  --id=<trial-id>   override the id taken from the folder path
  --expected=<n>    question count to check against (default 40)
  --force           overwrite an existing <trial-id>.paper1.json
  --figures         crop the diagrams and picture options out of the PDF
                    into frontend/public/trials/<trial-id>/
  --no-ocr          do not read a scanned paper with OCR
  --ocr-engine=<e>  tesseract (default) or vision (Apple's own reader)
  --ocr-dpi=<n>     resolution for the OCR render (default 300)
  --ocr-psm=<n>     Tesseract page layout mode, 0–13 (default 3)
  --draft           write a draft of what was read, with a flag and a reason
                    on every bad question, to papers/drafts/<trial-id>/, plus
                    an HTML preview. Never registered in the app.
  --dry-run         parse and report, write nothing
  --report[=<path>] write the JSON report (default <out>/<trial-id>.report.json)
  --json            print the generated paper JSON to stdout

Exit codes: 0 ok, 1 some file refused/failed, 2 bad usage.`)
  process.exit(opts.help ? 0 : 2)
}

if (!Number.isFinite(opts.expected) || opts.expected < 1) opts.expected = 40
if (!Number.isFinite(opts.ocrDpi) || opts.ocrDpi < 150) opts.ocrDpi = OCR_DPI
if (!Number.isInteger(opts.ocrPsm) || opts.ocrPsm < 0 || opts.ocrPsm > 13) opts.ocrPsm = 3
if (!['tesseract', 'vision'].includes(opts.ocrEngine)) opts.ocrEngine = 'tesseract'

// One reader decides for both the paper and its scheme.
const readWithOcr = (file, basePages, options) =>
  opts.ocrEngine === 'vision' ? visionPages(file, basePages, options) : ocrPages(file, basePages, options)

// --- PDF text -----------------------------------------------------------------

// A horizontal gap wider than this starts a new column on the same baseline.
// Two-column papers put A and C on one row and B and D on the next; without
// the split their values run together into one string.
const COLUMN_GAP = 25

function groupLines(items) {
  const rows = new Map()
  for (const item of items) {
    if (typeof item.str !== 'string') continue
    const y = Math.round(item.transform[5] * 2) / 2
    const x = item.transform[4]
    const height = item.height || item.transform[3] - item.transform[1] || 0
    if (!rows.has(y)) rows.set(y, [])
    rows.get(y).push({
      x,
      width: item.width ?? 0,
      height,
      text: item.str,
      font: item.fontName ?? null,
      para: item.para ?? null,
    })
  }

  const lines = []
  for (const y of [...rows.keys()].sort((a, b) => b - a)) {
    const parts = rows.get(y).sort((a, b) => a.x - b.x)
    let current = ''
    let previousEnd = null
    let start = null
    let lineHeight = 0
    let font = null
    let para = null
    const flush = () => {
      if (!current.trim()) return
      lines.push({
        text: current.replace(/\s+/g, ' ').trim(),
        y,
        x: start,
        right: previousEnd,
        h: lineHeight,
        font,
        para,
      })
    }
    for (const part of parts) {
      if (!part.text) continue
      const gap = previousEnd === null ? 0 : part.x - previousEnd
      if (current.trim() && gap > COLUMN_GAP) {
        flush()
        current = ''
        start = null
        lineHeight = 0
      }
      if (current && !/\s$/.test(current) && !/^\s/.test(part.text)) current += ' '
      if (current === '') {
        start = part.x
        // The first run of the line carries its font and its paragraph tag.
        font = part.font
        para = part.para
      }
      current += part.text
      lineHeight = Math.max(lineHeight, part.height)
      previousEnd = part.x + part.width
    }
    flush()
  }
  return lines.filter((line) => line.text)
}

// Image boxes from the page's drawing operators, in PDF points. A figure is a
// picture the paper placed, so its own box is the honest crop; text near it is
// never included. Only collected when figures are being cropped.
function pageImageBoxes(operatorList) {
  const images = []
  let transform = [1, 0, 0, 1, 0, 0]
  const stack = []
  const multiply = (a, b) => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ]
  const apply = (x, y) => [
    transform[0] * x + transform[2] * y + transform[4],
    transform[1] * x + transform[3] * y + transform[5],
  ]
  const paint = [OPS.paintImageXObject, OPS.paintJpegXObject, OPS.paintInlineImageXObject]

  for (let i = 0; i < operatorList.fnArray.length; i += 1) {
    const fn = operatorList.fnArray[i]
    if (fn === OPS.save) stack.push(transform.slice())
    else if (fn === OPS.restore) transform = stack.pop() || [1, 0, 0, 1, 0, 0]
    else if (fn === OPS.transform) transform = multiply(transform, operatorList.argsArray[i])
    // Pictures often sit inside a form XObject, whose own matrix is part of
    // their position on the page.
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(transform.slice())
      const matrix = operatorList.argsArray[i]?.[0]
      if (matrix?.length === 6) transform = multiply(transform, matrix)
    } else if (fn === OPS.paintFormXObjectEnd) transform = stack.pop() || [1, 0, 0, 1, 0, 0]
    else if (paint.includes(fn)) {
      // Images are painted into the unit square of the current transform.
      const points = [apply(0, 0), apply(1, 0), apply(0, 1), apply(1, 1)]
      const xs = points.map((point) => point[0])
      const ys = points.map((point) => point[1])
      images.push({
        x0: Math.min(...xs),
        x1: Math.max(...xs),
        y0: Math.min(...ys),
        y1: Math.max(...ys),
      })
    }
  }
  return images
}

async function readPdfPages(file, { images = false } = {}) {
  const data = new Uint8Array(await fs.readFile(file))
  const task = getDocument({
    data,
    standardFontDataUrl: path.join(ROOT, 'node_modules/pdfjs-dist/standard_fonts/'),
  })
  const doc = await task.promise
  const pages = []
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n)
    // Marked content tells us which tagged paragraph each run belongs to, so a
    // stem printed twice (Malay, then English) can be split where the paper
    // splits it, without reading the words.
    const content = await page.getTextContent({ includeMarkedContent: true })
    const items = []
    let para = null
    for (const item of content.items) {
      if (item.type === 'beginMarkedContentProps' || item.type === 'beginMarkedContent') {
        para = item.id ?? null
        continue
      }
      if (item.type === 'endMarkedContent') {
        para = null
        continue
      }
      if (typeof item.str !== 'string') continue
      items.push({ ...item, para })
    }
    const width = page.view[2] - page.view[0]
    const height = page.view[3] - page.view[1]
    // Page numbers and "SULIT" live in the margins; a bare "4" there is not
    // question 4.
    const lines = groupLines(items).map((line) => ({
      text: line.text,
      margin: line.y > height - 60 || line.y < 55,
      y: line.y,
      x: line.x,
      right: line.right,
      h: line.h,
      font: line.font,
      para: line.para,
    }))
    const boxes = images ? pageImageBoxes(await page.getOperatorList()) : []
    pages.push({ n, width, height, lines, images: boxes })
  }
  await task.destroy()
  return pages
}

function textOf(pages) {
  return pages.flatMap((page) => page.lines.map((line) => line.text)).join('\n')
}

// --- question parsing ---------------------------------------------------------

const QUESTION_START = /^(\d{1,2})\s*[.)]\s*(.*)$/
const QUESTION_NUMBER_ONLY = /^(\d{1,2})$/
// OCR often drops the full stop after a question number, so the number sits in
// front of the stem ("4 Mengapakah sifat batuan itu berubah?"). Only a number
// followed by capitalised text counts; "10 markah" or "0.1 %" never does, and
// this looser start is used only when the strict pass comes up short.
const QUESTION_START_SPACED = /^(\d{1,2})\s+([A-Z"'“].*)$/
// A choice label is the letter alone, or the letter followed by punctuation.
// "A boy has lost his memory" is a stem line, not choice A.
// Label alone ("A"), label + punctuation ("A."), or label + value on the same
// line ("A 0.30"). A value starting with a lowercase word is only accepted
// with punctuation, so the stem line "A boy has lost his memory" is not taken
// for choice A.
const CHOICE_LABEL = /^([A-D])(?:[.)]|\s+|$)\s*(.*)$/

// Running headers and footers: page numbers, "SULIT", the paper code,
// copyright. Left in, they get glued onto the last choice of a question that
// ends at a page break.
const FURNITURE =
  /^[([{]?\s*(sulit|lihat|©|\d{1,3}\s*\/\s*\d|untuk kegunaan|nama\s*:|tingkatan|kertas soalan tamat|end of question paper)/i

// The cover page numbers its instructions "1.", "2."… and one of them can be
// read as question 1, which then swallows the real question 1. These lines are
// never a question, so they never open one.
const INSTRUCTIONS =
  /^(kertas (?:soalan|peperiksaan) ini mengandungi|jawab semua soalan|tiap-tiap soalan|anda dibenarkan menggunakan|sekiranya anda hendak menukar|jangan buka|do not open|this question paper consists)/i

// A figure caption between the last option and the next question is not part of
// the option text.
const CAPTION = /^(gambar|rajah|diagram|figure|peta|jadual|table|carta|chart)\s*\d/i

// Dual-language papers print the stem twice: the Malay block, then the English
// block. The paper tags each block as its own paragraph and sets it in its own
// font, so a paragraph break plus a font change is where one version ends and
// the other begins. One blank line keeps the two versions apart in the app.
// A line that closes a sentence is running text. A figure caption, a label or
// a piece of a formula is not.
const SENTENCE_END = /[.?!:;]$/

function paragraphGroups(lines) {
  const groups = []
  for (const line of lines) {
    const previous = groups[groups.length - 1]
    const last = previous?.lines[previous.lines.length - 1]
    const breaksParagraph =
      last &&
      (last.para == null || line.para == null || last.para !== line.para)
    const otherFont = last && last.font && line.font && last.font !== line.font
    // A new line starts a group when it is the other language, or when the
    // previous sentence has ended and the paper started a new paragraph. The
    // question number owns a paragraph of its own, so an unfinished line keeps
    // its wrapped text in the same group.
    const startsGroup = !last || (breaksParagraph && (otherFont || SENTENCE_END.test(last.text)))
    if (startsGroup) groups.push({ lines: [line] })
    else previous.lines.push(line)
  }
  return groups
}

function joinStem(lines) {
  if (!lines.length) return ''
  const groups = paragraphGroups(lines)
  const prose = (group) => group.lines.some((line) => SENTENCE_END.test(line.text))
  // Lines inside one paragraph are the paper's own wrapping, so they flow
  // together; each paragraph or fragment stays on its own line.
  let stem = groups[0].lines.map((line) => line.text).join(' ')
  let previousFont = prose(groups[0]) ? groups[0].lines[0].font : null
  for (let i = 1; i < groups.length; i += 1) {
    const group = groups[i]
    const font = group.lines[0].font
    const running = prose(group)
    // Blank line only where the language changes: a new run of running text in
    // the other font. Formula and label fragments keep a single newline.
    const blank = running && previousFont && font && font !== previousFont
    if (running) previousFont = font || previousFont
    stem += `${blank ? '\n\n' : '\n'}${group.lines.map((line) => line.text).join(' ')}`
  }
  return stem.trim()
}

// A choice prints the Malay value, then the English value on the next line.
// The font pair says where the second value starts; wrapped lines of the same
// value stay on one run.
function joinChoice(lines) {
  const kept = lines.filter((line) => line.text && line.text.trim())
  if (!kept.length) return ''
  let value = kept[0].text.trim()
  for (let i = 1; i < kept.length; i += 1) {
    const previous = kept[i - 1]
    const line = kept[i]
    const otherLanguage = previous.font && line.font && previous.font !== line.font
    value += `${otherLanguage ? '\n\n' : ' '}${line.text.trim()}`
  }
  return value.replace(/[^\S\n]+/g, ' ').trim()
}

function isChoiceLabel(line) {
  const match = CHOICE_LABEL.exec(line)
  if (!match) return null
  const rest = match[2].trim()
  const punctuated = /^[A-D][.)]/.test(line)
  // "A x = 5" is a maths option; "A boy has lost…" is stem prose.
  const mathsValue = /^[a-z]\s*[=<>≠≤≥+\-*/^]/.test(rest)
  if (rest && !punctuated && /^[a-z]/.test(rest) && !mathsValue) return null
  return { letter: match[1], rest }
}

// Cover pages number their instructions "1.", "2."…, which would otherwise be
// read as question 1. Start at the first page that actually carries choices.
function firstQuestionPage(pages) {
  for (let index = 0; index < pages.length; index += 1) {
    const texts = pages[index].lines.map((line) => line.text)
    // A scan loses the full stop after the number, and a cover instruction is
    // numbered too, so the number is stripped before the instruction test.
    const hasQuestionOne = texts.some((text) => {
      const numbered = /^1\s*[.)]/.test(text) || /^1\s+[A-Z"'“]/.test(text)
      const body = text.replace(/^1\s*[.)]?\s*/, '')
      return numbered && body.length > 3 && !INSTRUCTIONS.test(body)
    })
    const labels = texts.filter((text) => isChoiceLabel(text)).length
    const cover = /this question paper consists|jangan buka|do not open|blacken|hitamkan/i.test(
      texts.join(' '),
    )
    if (hasQuestionOne && labels >= 4 && !cover) return index
  }
  return 0
}

function parseQuestions(pages, allowBare = false, { loose = false } = {}) {
  const startIndex = firstQuestionPage(pages)
  const lines = []
  for (const page of pages.slice(startIndex)) {
    for (const line of page.lines) {
      // A scan can put question 1 inside the strip the margin test marks as
      // furniture, and lose the full stop that would have kept it. Only the
      // loose OCR pass takes it back, and only when it starts like a question.
      const rescued =
        line.margin && loose && allowBare && /^\d{1,2}\s+[A-Z"'“]/.test(line.text)
      if (line.margin && !rescued && !/^\d{1,2}\s*[.)]/.test(line.text)) continue
      if (FURNITURE.test(line.text) || INSTRUCTIONS.test(line.text) || /hak cipta/i.test(line.text))
        continue
      // "KERTAS SOALAN TAMAT" rides on the end of the last line of the paper.
      const text = line.text.replace(/\s+(kertas soalan tamat|end of question paper).*$/i, '').trim()
      if (text) {
        lines.push({
          page: page.n,
          text,
          margin: rescued ? false : line.margin,
          y: line.y,
          x: line.x,
          right: line.right,
          h: line.h,
          font: line.font,
          para: line.para,
          conf: line.conf,
          words: line.words,
          low: line.low,
          cells: line.cells,
        })
      }
    }
  }

  const questions = []
  let current = null
  let expected = 1

  const finish = () => {
    if (!current) return
    // A row of a two-column option block, or of a scheme table, is one visual
    // line made of two cells. Read a cell at a time so each letter stays next
    // to its own value.
    const body = readingOrder(current.lines)
    if (process.env.PAPERS_DEBUG === String(current.n)) {
      console.error(`--- debug question ${current.n} ---`)
      for (const line of body) console.error(JSON.stringify(line.text))
    }
    // Labels may arrive A, C, B, D (two-column papers). Take the last line for
    // each letter — choices come after the stem — then order them A–D.
    const labelAt = new Map()
    for (let i = 0; i < body.length; i += 1) {
      const label = isChoiceLabel(body[i].text)
      if (label) labelAt.set(label.letter, { i, ...label })
    }
    const ordered = ['A', 'B', 'C', 'D'].map((letter) => labelAt.get(letter))
    const complete = ordered.every(Boolean)
    const foundLabels = [...labelAt.values()].map((choice) => choice.i)
    const firstLabel = foundLabels.length ? Math.min(...foundLabels) : body.length
    const stem = joinStem(body.slice(0, firstLabel))
    // A paper whose options are pictures prints just "A C" / "B D": no text
    // value at all. That cannot be represented today (no image field).
    const tail = body
      .slice(firstLabel)
      .map((line) => line.text)
      .filter((text) => !/^\d{1,2}$/.test(text))
    const imageOptions = tail.length > 0 && tail.every((line) => /^[A-D](\s+[A-D])*$/.test(line))
    // Read every option that came with its letter, even when the block is
    // incomplete. A draft shows what was read; a letter that was not read
    // stays empty, never filled from the option's position.
    const foundLabelsSorted = [...foundLabels].sort((a, b) => a - b)
    const optionValues = new Map()
    for (const letter of ['A', 'B', 'C', 'D']) {
      const choice = labelAt.get(letter)
      if (!choice) continue
      const end = foundLabelsSorted.find((position) => position > choice.i) ?? body.length
      const value = []
      if (choice.rest) value.push({ ...body[choice.i], text: choice.rest })
      for (const line of body.slice(choice.i + 1, end)) {
        if (CAPTION.test(line.text)) break
        value.push(line)
      }
      optionValues.set(letter, joinChoice(value))
    }
    const partial = ['A', 'B', 'C', 'D'].map((letter) => optionValues.get(letter) ?? null)
    const choices = complete ? partial : []
    questions.push({
      n: current.n,
      stem,
      choices,
      pages: [...new Set(current.lines.map((line) => line.page))],
      near: current.near,
      imageOptions,
      // Four slots, A–D, with null where the letter was not read. Used by a
      // draft only; the paper JSON still needs four real choices.
      partial,
      // Geometry for the figure cropper: the raw body with x/y positions and
      // where the options start. Dropped before the JSON is written.
      lines: current.lines,
      firstLabel: foundLabelsSorted.length ? firstLabel : body.length,
    })
    if (process.env.PAPERS_DEBUG === String(current.n)) {
      console.error(
        `--- q${current.n} parsed: choices=${JSON.stringify(choices)} imageOptions=${imageOptions}`,
      )
    }
    current = null
  }

  for (const line of lines) {
    const text = line.text
    const start = QUESTION_START.exec(text)
    const spaced = allowBare && !line.margin ? QUESTION_START_SPACED.exec(text) : null
    const bare = allowBare && !line.margin ? QUESTION_NUMBER_ONLY.exec(text) : null
    const number = start
      ? Number(start[1])
      : spaced
        ? Number(spaced[1])
        : bare
          ? Number(bare[1])
          : null

    // `loose` is for OCR only: a scan can lose a number, and stopping there
    // would hide every later question from the report. The question count gate
    // then refuses the paper, which is the honest result; the parser never
    // renumbers a question to fill a hole.
    if (number !== null && (number === expected || (loose && number > expected))) {
      finish()
      const gap = number > expected ? `question ${expected} missing` : undefined
      current = { n: number, lines: [], near: gap }
      expected = number + 1
      const rest = start ? start[2].trim() : spaced ? spaced[2].trim() : ''
      if (rest) {
        current.lines.push({
          text: rest,
          page: line.page,
          y: line.y,
          x: line.x,
          right: line.right,
          h: line.h,
          font: line.font,
          para: line.para,
          conf: line.conf,
          words: line.words,
          low: line.low,
          cells: line.cells,
        })
      }
      continue
    }

    // A number that skips ahead means a question was lost; remember it on the
    // next block so the report can say "never found question N".
    if (!loose && number !== null && number === expected + 1 && number > 1) {
      current && (current.near = `question ${expected} missing`)
    }

    if (current) {
      current.lines.push({
        text,
        page: line.page,
        y: line.y,
        x: line.x,
        right: line.right,
        h: line.h,
        font: line.font,
        para: line.para,
        conf: line.conf,
        words: line.words,
        low: line.low,
        cells: line.cells,
      })
    }
  }
  finish()
  return questions
}

// --- answers ------------------------------------------------------------------

// A scheme table separates the number and the letter with a rule, a pipe or a
// colon as often as with a full stop.
const ANSWER_PAIR = /(?:^|[^\d])(\d{1,2})\s*(?:[.)\-:|/–—]\s*)?([A-D])(?![A-Za-z])/g

function parseAnswers(pages, expected) {
  const text = textOf(pages)
  // A grid read as text has no pairs in it (numbers on one row, letters on the
  // next), so the table layout is read first from the cells.
  const table = tableAnswers(pages, expected)
  const found = new Map(table.answers)
  // Scheme tables also carry marks ("20 D 255"), so a number can appear next to
  // a stray letter. Tally the pairs and take the clear winner; a tie is
  // ambiguous and yields no answer rather than a guess.
  const tally = new Map()
  let match
  ANSWER_PAIR.lastIndex = 0
  while ((match = ANSWER_PAIR.exec(text))) {
    const n = Number(match[1])
    if (n < 1 || n > expected + 20) continue
    const letter = match[2]
    if (!tally.has(n)) tally.set(n, new Map())
    const counts = tally.get(n)
    counts.set(letter, (counts.get(letter) ?? 0) + 1)
  }
  const conflicts = []
  for (const [n, counts] of tally) {
    const ranked = [...counts].sort((a, b) => b[1] - a[1])
    if (ranked.length > 1 && ranked[0][1] === ranked[1][1]) {
      conflicts.push(n)
      continue
    }
    if (found.has(n) && found.get(n) !== ranked[0][0]) {
      // The grid and the running text disagree: neither is trusted.
      found.delete(n)
      conflicts.push(n)
      continue
    }
    if (!found.has(n)) found.set(n, ranked[0][0])
  }
  // One table row broke across lines ("20" / "255" / "D" / "250"): when the
  // number owns a line and exactly one lone letter follows within three lines,
  // take it and say so in the report.
  const lines = text.split('\n').map((line) => line.trim())
  const recovered = []
  for (let n = 1; n <= expected; n += 1) {
    if (found.has(n)) continue
    const index = lines.indexOf(String(n))
    if (index < 0) continue
    const letters = lines.slice(index + 1, index + 4).filter((line) => /^[A-D]$/.test(line))
    if (letters.length === 1) {
      found.set(n, letters[0])
      recovered.push(n)
    }
  }
  return {
    answers: found,
    conflicts: [...conflicts].sort((a, b) => a - b),
    recovered,
    table: [...table.answers.keys()].sort((a, b) => a - b),
  }
}

// --- trial id from the path ---------------------------------------------------

function trialIdentity(pdfPath, lines) {
  const relative = path.relative(ROOT, pdfPath)
  const parts = relative.split(path.sep)
  const fileName = parts[parts.length - 1].replace(/\.pdf$/i, '')
  const body = lines.join(' ')
  const haystack = `${fileName} ${body.slice(0, 2500)}`

  let year = null
  let subject = null
  let place = null
  let set = null

  // Structured path: papers/<year>/<subject>/<place>/[<set>/]<file>
  const papersAt = parts.indexOf('papers')
  if (papersAt >= 0 && parts.length > papersAt + 3) {
    const rest = parts.slice(papersAt + 1)
    if (/^20\d{2}$/.test(rest[0])) year = Number(rest[0])
    subject = canonicalSubject(rest[1])
    place = canonicalPlace(rest[2])
    const setMatch = rest.join('/').match(/\bset\s*([12])\b/i)
    if (setMatch) set = Number(setMatch[1])
  }

  if (!year) {
    const match = haystack.match(/\b(20\d{2})\b/)
    if (match) year = Number(match[1])
  }
  if (!subject) {
    // Subjects ship flat in a subject folder (papers/BM, papers/Science/…).
    for (let i = parts.length - 2; i >= 0; i -= 1) {
      const candidate = canonicalSubject(parts[i])
      if (candidate) {
        subject = candidate
        break
      }
    }
  }
  if (!subject) {
    const known = [...new Set(SUBJECTS.values())]
    subject = known.find((name) => haystack.toLowerCase().includes(name.toLowerCase())) ?? null
  }
  if (!place) {
    // The filename is much more trustworthy than body text (a paper that
    // quotes another state's questions is still that state's paper).
    for (const source of [fileName, haystack]) {
      for (const candidate of PLACES) {
        if (new RegExp(`\\b${candidate.replace(/ /g, '\\s+')}\\b`, 'i').test(source)) {
          place = candidate
          break
        }
      }
      if (place) break
    }
  }
  if (!set) {
    const match = haystack.match(/\bset\s*([12])\b/i)
    if (match) set = Number(match[1])
  }

  return { year, subject, place, set }
}

function trialIdFor(identity) {
  if (!identity.subject || !identity.year) return null
  const bits = [slugify(identity.subject)]
  if (identity.place) bits.push(slugify(identity.place))
  if (identity.set) bits.push(`set${identity.set}`)
  bits.push(String(identity.year))
  return bits.join('-')
}

// --- QA -----------------------------------------------------------------------

const MATHY = /[=√×÷±≈≠≤≥π°²³⁴₁₂]|\^\d|\b[a-z]\s*[+\-*/]\s*[a-z0-9]/i
const FIGURE = /\b(rajah|diagram|gambar|figure|graf|graph|jadual|table|carta|chart)\b/i

function gradeQuestion(question) {
  const flags = []
  if (question.imageOptions) flags.push('image-options')
  else if (question.choices.length !== 4) flags.push('not-four-choices')
  if (!question.stem) flags.push('empty-stem')
  if (MATHY.test(question.stem)) flags.push('math-text')
  if (FIGURE.test(question.stem)) flags.push('figure-or-table')
  if (question.stem.length < 12) flags.push('short-stem')
  if (question.near) flags.push('numbering-gap')
  return flags
}

function validatePaper(paper) {
  const problems = []
  if (typeof paper.id !== 'string' || !paper.id) problems.push('id must be a non-empty string')
  if (paper.paperId !== 'paper-1') problems.push('paperId must be "paper-1"')
  if (!Array.isArray(paper.questions)) problems.push('questions must be an array')
  else {
    paper.questions.forEach((question, index) => {
      const at = `questions[${index}]`
      if (question.n !== index + 1) problems.push(`${at}.n must be ${index + 1}`)
      if (typeof question.stem !== 'string' || !question.stem.trim()) problems.push(`${at}.stem empty`)
      if (!Array.isArray(question.choices) || question.choices.length !== 4) {
        problems.push(`${at}.choices must have 4 entries`)
      } else if (question.choices.some((choice) => typeof choice !== 'string' || !choice.trim())) {
        problems.push(`${at}.choices must all be non-empty strings`)
      }
      if (question.answer !== null && !Number.isInteger(question.answer)) {
        problems.push(`${at}.answer must be an integer or null`)
      }
      for (const key of ['figure', 'optionFigure']) {
        const figure = question[key]
        if (figure === undefined) continue
        if (!figure || typeof figure.src !== 'string' || !figure.src.trim()) {
          problems.push(`${at}.${key}.src must be a non-empty string`)
        }
        if (!figure || typeof figure.alt !== 'string' || !figure.alt.trim()) {
          problems.push(`${at}.${key}.alt must be a non-empty string`)
        }
      }
    })
  }
  return problems
}

// --- scheme discovery ---------------------------------------------------------

async function findScheme(pdfPath) {
  const dir = path.dirname(pdfPath)
  const base = path.basename(pdfPath, '.pdf')
  const siblings = (await fs.readdir(dir)).filter((name) => /\.pdf$/i.test(name))
  const isScheme = (name) => /skema|jawapan|answer|marking/i.test(name)
  const ownSet = (base.match(/\bset\s*([12])\b/i) || [])[1]
  const ownPaper2 = /\b(?:k2|paper\s*2|kertas\s*2)\b/i.test(base)

  const candidates = siblings.filter((name) => {
    if (name === path.basename(pdfPath)) return false
    if (!isScheme(name)) return false
    const theirSet = (name.match(/\bset\s*([12])\b/i) || [])[1]
    if (ownSet && theirSet && ownSet !== theirSet) return false
    if (ownPaper2) return /k2|paper\s*2|kertas\s*2/i.test(name)
    return true
  })
  if (!candidates.length) return null
  // Prefer the closest name: same prefix before "skema/jawapan".
  const score = (name) => {
    let shared = 0
    while (shared < Math.min(base.length, name.length) && base[shared] === name[shared]) shared += 1
    return shared
  }
  return path.join(dir, candidates.sort((a, b) => score(b) - score(a))[0])
}

// --- is this an objective Paper 1? -------------------------------------------

const GATE_REASONS = {
  paper2: 'refused: input looks like Kertas 2 / Paper 2, not an objective Paper 1',
  scheme: 'refused: input looks like a marking scheme, not a question paper',
  subjective:
    'refused: no A–D option structure, so this is not an objective Paper 1 (an essay paper, or a PDF whose option letters are not in its text)',
}

// The parser is happy to read almost anything with numbered lines, so the file
// type is settled from its own text before a single question is parsed.
function classifyInput(pages, pdfPath = '') {
  const base = path.basename(String(pdfPath))
  const lines = pages.flatMap((page) => page.lines.map((line) => line.text))
  const head = lines.slice(0, 80).join('\n')
  const whole = lines.join('\n')

  const schemeName = /skema|jawapan|answer|marking/i.test(base)
  const schemeTitle = /skema\s*(?:jawapan|pemarkahan)?|marking\s*scheme|answer\s*scheme|peraturan\s*pemarkahan/i.test(
    head,
  )
  // Answer-key rows: "12 C", "12. C", "12 - C" — the scheme's shape, never a
  // question paper's.
  const answerRows = lines.filter((line) => /^\s*\d{1,2}\s*[.)\-:]?\s*[ABCD]\s*$/.test(line)).length
  const inlineRows = (whole.match(/(?:^|[\s,])\d{1,2}\s*[.)\-:]?\s*[ABCD](?![A-Za-z])/g) || []).length
  const labelCount = lines.filter((line) => isChoiceLabel(line)).length

  let kind = 'paper1'
  if (schemeName || schemeTitle || (answerRows + inlineRows >= 10 && labelCount < 20)) {
    kind = 'scheme'
  } else if (
    /\b(?:kertas|paper)\s*2\b/i.test(head) &&
    !/\b(?:kertas|paper)\s*1\b/i.test(head)
  ) {
    kind = 'paper2'
  } else if (labelCount < 20) {
    // An objective paper prints its options as A–D labels throughout; an essay
    // paper numbers questions and sub-parts instead.
    kind = 'subjective'
  }
  return { kind }
}

// --- convert one file ---------------------------------------------------------

async function convertFile(pdfPath, { scheme }) {
  let pages = await readPdfPages(pdfPath, { images: opts.figures })
  const chars = pages.reduce(
    (sum, page) => sum + page.lines.reduce((length, line) => length + line.text.length, 0),
    0,
  )
  const report = {
    file: path.relative(ROOT, pdfPath),
    scheme: scheme ? path.relative(ROOT, scheme) : null,
    trialId: null,
    status: 'ok',
    pages: pages.length,
    textChars: chars,
    questionsFound: 0,
    expected: opts.expected,
    answersMatched: 0,
    answersMissing: [],
    answersAmbiguous: [],
    figures: [],
    cropped: [],
    figureSkipped: [],
    figureRefused: [],
    mathText: [],
    lowConfidence: [],
    written: null,
    notes: [],
    ocr: null,
    questionConfidence: [],
  }

  const scanned = chars < 200 || chars / Math.max(pages.length, 1) < 40
  if (scanned) {
    if (!opts.ocr) {
      report.status = 'needs-ocr'
      report.notes.push('no usable text layer: this PDF is a scan (OCR is off)')
      return report
    }
    // A scan goes through the same parser and the same gate: OCR only replaces
    // the page's text, never the checks that decide what may be written.
    try {
      const read = await readWithOcr(pdfPath, pages, {
        dpi: opts.ocrDpi,
        psm: opts.ocrPsm,
        log: (message) => console.error(message),
      })
      pages = read.pages
      const tally = paperConfidence(pages)
      report.ocr = {
        used: true,
        ...read.engine,
        words: tally.words,
        weakWords: tally.low,
        confidence: tally.confidence,
        textChars: pages.reduce(
          (sum, page) => sum + page.lines.reduce((length, line) => length + line.text.length, 0),
          0,
        ),
      }
      report.notes.push(
        `read with ${read.engine.name === 'vision' ? 'Apple Vision' : `Tesseract ${read.engine.version}`} (${read.engine.languages}, ${read.engine.dpi} dpi): confidence ${tally.confidence}, ${tally.low} of ${tally.words} words below 60`,
      )
    } catch (err) {
      report.status = 'needs-ocr'
      report.notes.push(
        err instanceof OcrUnavailable || err instanceof VisionUnavailable
          ? `no usable text layer and OCR is not available: ${err.message}`
          : `no usable text layer and OCR failed: ${err.message}`,
      )
      return report
    }
  }

  // Before any question parsing: is this actually an objective Paper 1? A
  // Paper 2, a marking scheme or an essay paper parses into something wrong
  // "successfully", so the type is settled first.
  const verdict = classifyInput(pages, pdfPath)
  if (verdict.kind !== 'paper1') {
    report.status = 'not-paper-1'
    report.notes.push(GATE_REASONS[verdict.kind])
    return report
  }

  const lines = pages.flatMap((page) => page.lines.map((line) => line.text))
  const identity = trialIdentity(pdfPath, lines)
  const trialId = opts.id || trialIdFor(identity)
  report.trialId = trialId
  report.identity = identity
  if (!trialId) {
    report.status = 'failed'
    report.notes.push('cannot derive a trial id: no subject/year in the folder path or PDF text (pass --id=)')
    return report
  }

  // Punctuated numbers ("1.") are the reliable start. Papers that only number
  // questions "1" need the looser pass, but a formula sheet's lone "1" would
  // then open a bogus question, so it is only used when the strict pass fails.
  let questions = parseQuestions(pages, false)
  if (report.ocr) {
    // A scan loses punctuation and the odd number, so read the loosest way and
    // let the gates below decide: a lost number leaves a gap that fails the
    // count, and the paper is refused rather than renumbered.
    questions = parseQuestions(pages, true, { loose: true })
    if (questions.some((question) => question.near)) {
      report.notes.push(
        `question(s) ${questions
          .filter((question) => question.near)
          .map((question) => question.n)
          .join(', ')} follow a gap: a question number was not read`,
      )
    }
  } else if (questions.length !== opts.expected) {
    const lenient = parseQuestions(pages, true)
    if (Math.abs(lenient.length - opts.expected) < Math.abs(questions.length - opts.expected)) {
      questions = lenient
      report.notes.push('question numbering has no punctuation; used bare-number starts')
    }
  }
  report.questionsFound = questions.length

  let answers = new Map()
  const conflicts = []
  if (scheme) {
    let schemePages = await readPdfPages(scheme)
    const schemeChars = schemePages.reduce(
      (sum, page) => sum + page.lines.reduce((length, line) => length + line.text.length, 0),
      0,
    )
    if (opts.ocr && schemeChars < 200) {
      // The scheme is a scan too. It goes through the same OCR step so an
      // answer can be read, and the confidence is kept in the report.
      try {
        const read = await readWithOcr(scheme, schemePages, {
          dpi: opts.ocrDpi,
          psm: opts.ocrPsm,
          log: (message) => console.error(message.replace(/^(ocr|vision):/, 'ocr (scheme):')),
        })
        schemePages = read.pages
        const tally = paperConfidence(schemePages)
        report.schemeOcr = { ...read.engine, words: tally.words, confidence: tally.confidence }
        report.notes.push(
          `marking scheme read with ${read.engine.name === 'vision' ? 'Apple Vision' : 'Tesseract'}: confidence ${tally.confidence}`,
        )
      } catch (err) {
        report.notes.push(`marking scheme is a scan and OCR failed: ${err.message}`)
      }
    }
    const parsed = parseAnswers(schemePages, opts.expected)
    answers = parsed.answers
    conflicts.push(...parsed.conflicts)
  } else {
    report.notes.push('no marking scheme found: every answer is null')
  }

  const graded = questions.map((question) => {
    const flags = gradeQuestion(question)
    const letter = answers.get(question.n)
    const answer = letter ? 'ABCD'.indexOf(letter) + 1 : null
    if (flags.includes('figure-or-table')) report.figures.push(question.n)
    if (flags.includes('math-text')) report.mathText.push(question.n)
    if (flags.length) report.lowConfidence.push({ n: question.n, flags })
    return { question, flags, answer }
  })

  for (const { question, answer } of graded) {
    if (answer === null) report.answersMissing.push(question.n)
  }
  if (report.answersMissing.length) {
    report.notes.push(
      `answer left null for question(s) ${report.answersMissing.join(', ')}: not found unambiguously in the scheme`,
    )
  }
  report.answersMatched = graded.filter((entry) => entry.answer !== null).length
  report.answersAmbiguous = conflicts
  if (report.ocr) {
    // Every OCR question carries its own score, whatever the paper's fate is.
    report.questionConfidence = graded.map(({ question }) => ({
      n: question.n,
      ...questionConfidence(question),
    }))
  }

  if (opts.draft) {
    // A draft is not a paper: it keeps what was read and marks the rest, so a
    // human can decide whether the paper is worth fixing. It is written to
    // papers/drafts/ and is never registered in the app.
    const { buildDraft, writeDraft } = await import('./draft.mjs')
    const draft = buildDraft({
      trialId,
      source: path.relative(ROOT, pdfPath),
      engine: report.ocr
        ? `${report.ocr.name === 'vision' ? 'Apple Vision' : 'Tesseract'} (${report.ocr.languages}, ${report.ocr.dpi} dpi)`
        : 'the PDF text layer',
      expected: opts.expected,
      questions,
      graded,
      answers,
    })
    report.status = 'draft'
    report.notes.push(
      `draft: ${draft.questionsRead} questions read, ${draft.questionsFlagged} flagged (not written as a paper)`,
    )
    try {
      const written = opts.dryRun
        ? { dir: null }
        : await writeDraft({
            root: ROOT,
            outDir: path.join(DRAFTS_DIR, trialId),
            draft,
            pdfPath,
          })
      if (opts.dryRun) report.notes.push('dry run: no draft written')
      report.draft = {
        questionsRead: draft.questionsRead,
        questionsFlagged: draft.questionsFlagged,
        flags: draft.flagCounts.reduce((sum, entry) => sum + entry.count, 0),
        ...written,
      }
      if (report.draft.report) {
        const reportPath = path.join(ROOT, report.draft.report)
        await fs.writeFile(
          reportPath,
          `${JSON.stringify({ summary: report.draft, files: [report] }, null, 2)}\n`,
        )
      }
    } catch (err) {
      report.status = 'failed'
      report.notes.push(`could not write the draft: ${err.message}`)
      return report
    }
    return report
  }


  const imageChoices = graded.filter((entry) => entry.flags.includes('image-options'))
  const pictureQuestions = graded.filter((entry) =>
    entry.flags.some((flag) => flag === 'image-options' || flag === 'not-four-choices'),
  )
  const incomplete = graded.filter((entry) => entry.flags.includes('empty-stem'))
  report.imageOptionQuestions = imageChoices.map((entry) => entry.question.n)
  if (questions.length !== opts.expected) {
    report.status = 'failed'
    report.notes.push(`refused: found ${questions.length} questions, expected ${opts.expected}`)
    return report
  }
  if (!questions.length) {
    report.status = 'failed'
    report.notes.push('refused: no questions could be read from this PDF')
    return report
  }
  if (!scheme) {
    report.status = 'no-answers'
    report.notes.push('refused: no scheme, so every answer would be null')
    return report
  }
  if (!opts.figures && pictureQuestions.length) {
    report.status = 'failed'
    report.notes.push(
      `refused: ${pictureQuestions.length} question(s) with picture-only options, which the app cannot show without --figures (${pictureQuestions.map((entry) => entry.question.n).slice(0, 12).join(', ')})`,
    )
  }
  if (incomplete.length) {
    report.status = 'failed'
    report.notes.push(
      `refused: ${incomplete.length} question(s) without a stem (${incomplete.map((entry) => entry.question.n).slice(0, 12).join(', ')})`,
    )
  }
  if (report.ocr) {
    // The paper's own score and every question's score decide whether the text
    // is good enough to put in front of a student. Nothing is patched up here.
    const refusal = ocrRefusal(pages, questions)
    if (refusal) {
      report.status = 'ocr-low-confidence'
      report.notes.push(`refused: ${refusal.reason}`)
    }
  }
  if (report.status === 'ok' && report.ocr && scheme && report.answersMatched === 0) {
    // A scanned scheme is usually a table of columns, which OCR reads as
    // separate strips. With no answer read at all, the paper is not shipped.
    report.status = 'no-answers'
    report.notes.push('refused: OCR read no answer from the marking scheme')
  }
  if (report.status !== 'ok') return report

  // Pictures: plan every crop first, then render only the pages that carry one.
  // A band that cannot be boxed confidently blocks the whole paper, so a
  // half-cropped diagram never reaches the app.
  if (opts.figures) {
    const { planBands, cropBands } = await import('./figures.mjs')
    const plans = planBands(questions, pages)
    const planned = new Map(plans.map((plan) => [plan.n, plan]))
    for (const plan of plans) {
      if (plan.refused) report.figureRefused.push({ n: plan.n, reason: plan.refused })
      else if (plan.skip && pictureQuestions.some((entry) => entry.question.n === plan.n)) {
        report.figureRefused.push({ n: plan.n, reason: 'picture options have no band to crop' })
      } else if (plan.skip) report.figureSkipped.push({ n: plan.n, reason: plan.skip })
    }
    const blocked = report.figureRefused.map((entry) => entry.n)
    if (blocked.length) {
      report.status = 'failed'
      report.notes.push(
        `refused: picture could not be boxed for question(s) ${blocked.join(', ')}: ${report.figureRefused
          .map((entry) => `q${entry.n} ${entry.reason}`)
          .slice(0, 6)
          .join('; ')}`,
      )
      return report
    }

    const urlPath = `/trials/${trialId}`
    const outDir = path.join(FIGURES_DIR, trialId)
    const wanted = plans.filter((plan) => !plan.skip)
    const cropped = opts.dryRun
      ? wanted.map((plan) => ({ n: plan.n, kind: plan.kind, page: plan.page, src: `${urlPath}/q${plan.n}.webp` }))
      : (await cropBands(pdfPath, plans, { outDir, urlPath })).cropped
    report.cropped = cropped.map((entry) => ({
      n: entry.n,
      kind: entry.kind,
      page: entry.page,
      rect: entry.rect,
      src: entry.src,
      bytes: entry.bytes,
    }))
    for (const entry of cropped) {
      const question = graded.find((item) => item.question.n === entry.n)?.question
      if (!question) continue
      const alt =
        entry.kind === 'options'
          ? `Empat pilihan bergambar bagi Soalan ${entry.n}`
          : `Rajah bagi Soalan ${entry.n}`
      if (entry.kind === 'options') {
        question.optionFigure = { src: entry.src, alt }
        // A–D stay the choices; the strip is what the student reads.
        question.choices = ['A', 'B', 'C', 'D']
      } else {
        question.figure = { src: entry.src, alt }
      }
    }
    // A picture question that somehow missed its strip is refused rather than
    // shipped with empty options.
    const missed = pictureQuestions.filter((entry) => !entry.question.optionFigure)
    if (missed.length) {
      report.status = 'failed'
      report.notes.push(
        `refused: no option strip cropped for question(s) ${missed.map((entry) => entry.question.n).join(', ')}`,
      )
      return report
    }
  }

  const paper = {
    id: trialId,
    paperId: 'paper-1',
    questions: graded.map(({ question, answer }) => ({
      n: question.n,
      stem: question.stem,
      choices: question.choices,
      answer,
      ...(question.figure ? { figure: question.figure } : {}),
      ...(question.optionFigure ? { optionFigure: question.optionFigure } : {}),
    })),
  }
  const problems = validatePaper(paper)
  if (problems.length) {
    report.status = 'failed'
    report.notes.push(...problems.slice(0, 10))
    return report
  }
  report.paper = paper
  return report
}

// --- writing ------------------------------------------------------------------

async function writePaper(report) {
  const target = path.join(opts.out, `${report.trialId}.paper1.json`)
  const exists = await fs
    .stat(target)
    .then(() => true)
    .catch(() => false)
  if (exists && !opts.force) {
    report.status = 'refused-existing'
    report.notes.push(`refusing to overwrite ${path.relative(ROOT, target)} (use --force)`)
    return
  }
  if (opts.dryRun) {
    report.notes.push(`dry run: would write ${path.relative(ROOT, target)}`)
    return
  }
  await fs.mkdir(opts.out, { recursive: true })
  const json = `${JSON.stringify(report.paper, null, 2)}\n`
  await fs.writeFile(`${target}.tmp`, json)
  await fs.rename(`${target}.tmp`, target)
  report.written = path.relative(ROOT, target)
}

// --- main ---------------------------------------------------------------------

async function listPaper1Pdfs(dir) {
  const found = []
  const walk = async (current) => {
    for (const entry of await fs.readdir(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) await walk(full)
      else if (/\.pdf$/i.test(entry.name)) {
        const base = path.basename(entry.name)
        if (/skema|jawapan|answer|marking/i.test(base)) continue
        if (/\b(k2|paper\s*2|kertas\s*2|p2)\b/i.test(base.replace(/\.[^.]+$/, ''))) continue
        found.push(full)
      }
    }
  }
  await walk(path.resolve(ROOT, dir))
  return found.sort()
}

async function main() {
  const files = opts.file ? [path.resolve(opts.file)] : await listPaper1Pdfs(opts.dir)
  if (!files.length) {
    console.error('papers:to-json: no Paper 1 PDFs found')
    process.exitCode = 1
    return
  }

  const reports = []
  for (const file of files) {
    const scheme = opts.scheme ? path.resolve(opts.scheme) : await findScheme(file)
    let report
    try {
      report = await convertFile(file, { scheme })
    } catch (err) {
      report = {
        file: path.relative(ROOT, file),
        scheme: scheme ? path.relative(ROOT, scheme) : null,
        status: 'failed',
        notes: [`parse error: ${err.message}`],
        questionsFound: 0,
        expected: opts.expected,
        answersMatched: 0,
        answersMissing: [],
        answersAmbiguous: [],
        figures: [],
        mathText: [],
        lowConfidence: [],
        written: null,
      }
    }

    if (report.paper && report.status === 'ok') await writePaper(report)
    if (report.paper && opts.printJson) console.log(JSON.stringify(report.paper, null, 2))

    const line = [
      report.status === 'ok' && report.written ? 'written' : report.status,
      path.relative(ROOT, file),
      `${report.questionsFound}/${report.expected} questions`,
      `${report.answersMatched} answers`,
      report.draft ? `draft ${report.draft.questionsFlagged} flagged` : null,
      report.figures.length ? `${report.figures.length} figures` : null,
      report.mathText.length ? `${report.mathText.length} math-text` : null,
      report.ocr ? `ocr ${report.ocr.confidence}` : null,
    ]
      .filter(Boolean)
      .join(' · ')
    console.error(line)

    reports.push(report)
  }

  const summary = {
    files: reports.length,
    written: reports.filter((report) => report.written).length,
    drafts: reports.filter((report) => report.draft?.preview).length,
    needsOcr: reports.filter((report) => report.status === 'needs-ocr').length,
    failed: reports.filter((report) =>
      ['failed', 'no-answers', 'refused-existing', 'not-paper-1', 'ocr-low-confidence'].includes(
        report.status,
      ),
    ).length,
    questions: reports.reduce((sum, report) => sum + report.questionsFound, 0),
  }
  console.error(
    `papers:to-json: ${summary.files} file(s) · written ${summary.written} · needs OCR ${summary.needsOcr} · failed ${summary.failed} · ${summary.questions} questions parsed`,
  )

  if (opts.report) {
    const target =
      typeof opts.report === 'string'
        ? path.resolve(ROOT, opts.report)
        : path.join(ROOT, 'papers/reports', `${(reports[0] && reports[0].trialId) || 'report'}.report.json`)
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.writeFile(target, `${JSON.stringify({ summary, files: reports }, null, 2)}\n`)
    console.error(`report: ${path.relative(ROOT, target)}`)
  }

  if (reports.some((report) => !['ok', 'skipped', 'draft'].includes(report.status)))
    process.exitCode = 1
}

export {
  classifyInput,
  parseQuestions,
  parseAnswers,
  joinStem,
  joinChoice,
  GATE_REASONS,
  // Used by tools/papers/backlog.mjs to give every paper a stable id before
  // the converter runs.
  canonicalSubject,
  trialIdentity,
  trialIdFor,
  slugify,
  PLACES,
}

if (isMain) {
  main().catch((err) => {
    console.error(`papers:to-json: fatal: ${err.stack || err.message}`)
    process.exitCode = 1
  })
}
