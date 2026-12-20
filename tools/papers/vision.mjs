// Read a scanned paper with Apple's Vision text recogniser instead of
// Tesseract. Vision is the reader macOS uses for Live Text: it handles a
// photocopied page and a boxed option letter better than Tesseract's layout
// analysis, and it gives the position of every line it reads.
//
// The output is the same page shape the text-layer reader and the Tesseract
// path produce, so the parser, the objective-paper gate, the answer reader and
// the dual-language blank-line rule are unchanged. Nothing is invented: a line
// Vision did not read stays missing, and its own confidence is kept.

import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas } from '@napi-rs/canvas'
import { OCR_DPI } from './ocr.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const exec = promisify(execFile)

const BIN = path.join(ROOT, '.cache/vision/vision-ocr')
const SOURCE = path.join(ROOT, 'tools/papers/vision-ocr.swift')

export class VisionUnavailable extends Error {}

// Build the helper once, on first use. It is a small Swift program that links
// against the system Vision framework; the binary lives in .cache so a second
// run is instant.
async function helper({ log } = {}) {
  try {
    await fs.access(BIN)
    return BIN
  } catch {}
  try {
    await fs.mkdir(path.dirname(BIN), { recursive: true })
    if (log) log('vision: building the text-recognition helper (once)')
    await exec('swiftc', ['-O', SOURCE, '-o', BIN], { timeout: 240_000 })
    return BIN
  } catch (err) {
    throw new VisionUnavailable(
      'Apple Vision is not available on this machine: the Swift helper did not build. Install the Xcode command line tools (xcode-select --install).',
      { cause: err },
    )
  }
}

// A line is Malay or English. The paper prints both languages, and the parser
// puts a blank line between them at a paragraph break. Vision reports no
// language, so it is taken from the words the line contains. This only decides
// where the blank line goes; it never changes the text, a choice or an answer.
const MALAY = new Set(
  'dan yang ialah adalah dengan bagi tidak atau pada dalam untuk ini itu ke di daripada akan telah juga sebagai seperti manakala kerana oleh kepada satu dua tiga seorang'.split(
    ' ',
  ),
)
const ENGLISH = new Set(
  'the is are of and to with which following statement true false not in on for this that from by as at has have been was were diagram shows'.split(
    ' ',
  ),
)

function languageOf(text, fallback) {
  const words = text.toLowerCase().match(/[a-z]+/g) || []
  let malay = 0
  let english = 0
  for (const word of words) {
    if (MALAY.has(word)) malay += 1
    if (ENGLISH.has(word)) english += 1
  }
  if (malay > english) return 'ocr:msa'
  if (english > malay) return 'ocr:eng'
  return fallback
}

// Vision gives lines, not paragraphs. A paragraph break is a line that starts
// lower than a normal line space, or a line that starts back at the left
// margin after one that ended a sentence. The parser only uses this to decide
// whether to join two lines with a space or a newline.
const SENTENCE_END = /[.?!:;]$/

// `pageHeight` is in PDF points, the positions are converted to points here.
export function linesFromVision(page, { scale, pageHeight }) {
  const raw = page.lines
    .map((line) => ({
      text: line.text.trim(),
      x: line.x0 / scale,
      right: line.x1 / scale,
      top: line.y0 / scale,
      bottom: line.y1 / scale,
      conf: Math.max(0, Math.min(100, Math.round(line.conf))),
    }))
    .filter((line) => line.text)

  // Reading order: down the page, and across a row. Two option cells on one
  // baseline stay in the order they were printed.
  raw.sort((a, b) => (Math.abs(a.top - b.top) > 4 ? a.top - b.top : a.x - b.x))

  const heightPt = pageHeight
  // The left edge of the body text: the most common left position of a line
  // that starts a sentence, not the question numbers in the margin.
  const lefts = raw.map((line) => line.x).sort((a, b) => a - b)
  const bodyLeft = lefts.length ? lefts[Math.floor(lefts.length * 0.1)] : 0

  const lines = []
  let para = 0
  let previous = null
  let font = null
  for (const line of raw) {
    const height = line.bottom - line.top
    const gap = previous ? line.top - previous.bottom : 0
    const indented = previous ? line.x > previous.x + 8 : false
    const backToMargin =
      previous && previous.x > bodyLeft + 8 && line.x <= bodyLeft + 4 && SENTENCE_END.test(previous.text)
    if (previous && (gap > height * 0.9 || backToMargin || indented)) para += 1
    font = languageOf(line.text, font)
    const y = pageHeight - line.bottom
    const inBand = y > heightPt - 60 || y < 55
    const furniture = inBand && (/^[([{]?\s*(?:lihat|sulit|hak cipta|©)/i.test(line.text) || !/[a-z]{3,}/.test(line.text))
    lines.push({
      text: line.text,
      margin: furniture,
      y,
      x: line.x,
      right: line.right,
      h: height || 10,
      font,
      para: `vision:${para}`,
      conf: line.conf,
      // Vision gives one confidence for the whole line, so the line counts as
      // one word here. The scores are its own; nothing is rounded up.
      words: 1,
      low: line.conf < 60 ? 1 : 0,
    })
    previous = line
  }
  return lines
}

// Render each page at 300 dpi, then read every page in one helper call.
export async function visionPages(pdfPath, basePages, { dpi = OCR_DPI, log } = {}) {
  const bin = await helper({ log })
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'spm-vision-'))
  const scale = dpi / 72
  const task = getDocument({
    data: new Uint8Array(await fs.readFile(pdfPath)),
    standardFontDataUrl: path.join(ROOT, 'node_modules/pdfjs-dist/standard_fonts/'),
  })
  const doc = await task.promise
  const images = []
  const sizes = []
  try {
    for (let n = 1; n <= doc.numPages; n += 1) {
      const page = await doc.getPage(n)
      const base = basePages?.[n - 1] ?? {}
      const width = base.width ?? page.view[2] - page.view[0]
      const height = base.height ?? page.view[3] - page.view[1]
      const viewport = page.getViewport({ scale })
      const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
      await page.render({ canvasContext: canvas.getContext('2d'), viewport, canvas }).promise
      const image = path.join(dir, `page-${n}.png`)
      await fs.writeFile(image, canvas.toBuffer('image/png'))
      images.push(image)
      sizes.push({ width, height, base })
      page.cleanup()
    }
    const { stdout } = await exec(bin, images, { maxBuffer: 64 * 1024 * 1024, timeout: 600_000 })
    const read = stdout
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
    const pages = []
    for (let i = 0; i < sizes.length; i += 1) {
      const { width, height, base } = sizes[i]
      const page = read[i]
      if (!page || page.error) throw new Error(`page ${i + 1}: ${page?.error || 'the helper returned nothing'}`)
      const lines = linesFromVision(page, { scale, pageHeight: height })
      if (log) log(`vision: page ${i + 1}/${sizes.length} · ${lines.length} lines`)
      pages.push({ n: i + 1, width, height, lines, images: base.images ?? [] })
    }
    return { pages, engine: { name: 'vision', version: 'Apple Vision', languages: 'ms+en', dpi, psm: null } }
  } finally {
    await task.destroy()
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}
