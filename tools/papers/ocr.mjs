// Read a scanned paper with Tesseract and give back the same page shape the
// text-layer reader produces, so the parser and the objective-paper gate are
// unchanged.
//
// Tesseract writes hOCR, which carries three things this converter needs:
//  - one paragraph element per printed paragraph, with its language when more
//    than one language model is loaded (Malay and English here);
//  - every word's confidence (x_wconf, 0–100);
//  - the position of every word on the page, in pixels.
// Nothing is invented: a word Tesseract is unsure of keeps its low score, and
// the caller refuses a paper whose score is too low instead of cleaning it up.

import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas } from '@napi-rs/canvas'
import { COLUMN_GAP } from './columns.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const exec = promisify(execFile)

// Malay and English are the two languages of every SPM trial paper here.
export const OCR_LANGS = ['msa', 'eng']
export const OCR_DPI = 300

// Scores are Tesseract's own means, out of 100. A page of clean print lands
// around 90; a blurry scan or a photo of a photocopy falls well below.
export const MIN_PAPER_CONFIDENCE = 75
export const MIN_QUESTION_CONFIDENCE = 60
// A word below this is not trusted enough to promise the student a clean read.
const WEAK_WORD = 60

export class OcrUnavailable extends Error {}

let engine = null

export async function ocrEngine() {
  if (engine) return engine
  try {
    const { stdout } = await exec('tesseract', ['--version'])
    const version = (stdout.match(/tesseract\s+v?([\w.-]+)/i) || [])[1] || 'unknown'
    const langs = await exec('tesseract', ['--list-langs']).then(({ stdout: list }) =>
      list.split('\n').map((line) => line.trim()).filter((line) => /^[a-z_]+$/.test(line)),
    )
    engine = { version, langs }
    return engine
  } catch (err) {
    throw new OcrUnavailable(
      'Tesseract is not installed. Install it with: brew install tesseract tesseract-lang',
      { cause: err },
    )
  }
}

// The languages this paper can be read in: Malay and English when the language
// data is present, English alone otherwise (and say so).
export function ocrLanguageString(available = []) {
  const wanted = OCR_LANGS.filter((lang) => available.includes(lang))
  return (wanted.length ? wanted : ['eng']).join('+')
}

const decode = (text) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")

// hOCR → paragraphs of words with their position, language and confidence.
// The span tags nest, so the tags are read in document order rather than by
// matching each element's closing tag.
export function parseHocr(hocr) {
  const paragraphs = []
  let current = null
  // Tesseract tags a normal line `ocr_line`, but a line that stands on its own
  // keeps `ocr_header`, `ocr_textfloat` or `ocr_caption` instead. All of them
  // are lines of the page, and a question number is often one of them.
  const tag =
    /<p class='ocr_par'([^>]*)>|<span class='ocr_(?:line|header|textfloat|caption|caption_text)'([^>]*)>|<span class='ocrx_word'([^>]*)>([^<]*)<\/span>|<\/p>/g
  let match
  while ((match = tag.exec(hocr))) {
    if (match[0] === '</p>') {
      current = null
      continue
    }
    if (match[1] !== undefined) {
      const attrs = match[1]
      const bbox = (attrs.match(/bbox (\d+) (\d+) (\d+) (\d+)/) || []).slice(1).map(Number)
      const lang = (attrs.match(/lang='([^']+)'/) || [])[1] || null
      current = { lang, bbox, lines: [] }
      paragraphs.push(current)
      continue
    }
    if (!current) continue
    if (match[2] !== undefined) {
      const bbox = (match[2].match(/bbox (\d+) (\d+) (\d+) (\d+)/) || []).slice(1).map(Number)
      current.lines.push({ bbox, words: [] })
      continue
    }
    const line = current.lines[current.lines.length - 1]
    if (!line) continue
    const attrs = match[3]
    const text = decode(match[4] || '').trim()
    if (!text) continue
    const bbox = (attrs.match(/bbox (\d+) (\d+) (\d+) (\d+)/) || []).slice(1).map(Number)
    const conf = Number((attrs.match(/x_wconf (\d+)/) || [])[1] ?? 0)
    const lang = (attrs.match(/lang='([^']+)'/) || [])[1] || current.lang || null
    line.words.push({ text, bbox, conf, lang })
  }
  return paragraphs.filter((paragraph) => paragraph.lines.some((line) => line.words.length))
}

// A header or a footer is not the paper's text. The top and bottom strips hold
// the page number, "SULIT", the paper code and the "Lihat halaman sebelah"
// line, and a bare "4" there is not question 4. In a scan the page is often
// shifted a little, so a line is only furniture when it also reads like one:
// no lower-case words, or one of the paper's own furniture phrases.
function edgeFurniture(text, inBand) {
  if (!inBand) return false
  if (/^[([{]?\s*(?:lihat|sulit|hak cipta|©)/i.test(text)) return true
  return !/[a-z]{3,}/.test(text)
}

// hOCR paragraphs → the converter's page lines. Positions are converted back
// to PDF points so the figure cropper and the margin test work as they do for
// a text layer. A paragraph's language becomes the line's `font` key: the
// parser already puts a blank line between two fonts on a paragraph boundary,
// so the Malay and English versions stay apart exactly as on the page.
export function hocrToLines(paragraphs, { scale = OCR_DPI / 72, pageHeight } = {}) {
  // hOCR positions are pixels at the render scale; the rest of the converter
  // works in PDF points.
  const heightPt = pageHeight / scale
  const lines = []
  paragraphs.forEach((paragraph, paragraphIndex) => {
    for (const line of paragraph.lines) {
      const text = line.words.map((word) => word.text).join(' ').trim()
      if (!text) continue
      const xs = line.words.map((word) => word.bbox[0])
      const rights = line.words.map((word) => word.bbox[2])
      const tops = line.words.map((word) => word.bbox[1])
      const bottoms = line.words.map((word) => word.bbox[3])
      const height = (Math.max(...bottoms) - Math.min(...tops)) / scale
      const y = (pageHeight - Math.max(...bottoms)) / scale
      const words = line.words.length
      const total = line.words.reduce((sum, word) => sum + word.conf, 0)
      // Tesseract joins the two columns of an option block into one line. The
      // word boxes still show the gap, so the line carries its cells and the
      // option reader can split it back into "A …" and "C …".
      const cells = []
      for (const word of line.words) {
        const left = word.bbox[0] / scale
        const right = word.bbox[2] / scale
        const last = cells[cells.length - 1]
        if (!last || left - last.right > COLUMN_GAP) {
          cells.push({ text: word.text, x: left, right })
        } else {
          last.text += ` ${word.text}`
          last.right = right
        }
      }
      lines.push({
        text,
        ...(cells.length > 1 ? { cells } : {}),
        margin: edgeFurniture(text, y > heightPt - 60 || y < 55),
        y,
        x: Math.min(...xs) / scale,
        right: Math.max(...rights) / scale,
        h: height || 10,
        font: paragraph.lang ? `ocr:${paragraph.lang}` : null,
        para: `ocr:${paragraphIndex}`,
        conf: words ? Math.round(total / words) : 0,
        words,
        low: line.words.filter((word) => word.conf < WEAK_WORD).length,
      })
    }
  })
  return lines
}

// A line's share of the page confidence. Weighted by words, because a line
// with one word should not count as much as a full sentence.
function tally(lines) {
  let words = 0
  let score = 0
  let low = 0
  for (const line of lines) {
    const count = line.words ?? 0
    if (!count) continue
    words += count
    score += (line.conf ?? 0) * count
    low += line.low ?? 0
  }
  return { words, low, confidence: words ? Math.round(score / words) : 0 }
}

export function pageConfidence(lines) {
  return tally(lines)
}

export function paperConfidence(pages) {
  return tally(pages.flatMap((page) => page.lines))
}

// The confidence of one parsed question, from the lines the parser kept for it.
export function questionConfidence(question) {
  return tally(question?.lines || [])
}

// One place decides whether an OCR paper may be written. It refuses on the
// paper's own score and on any question that is too weak to trust; the rest of
// the gates (question count, four choices, answers) run afterwards as usual.
export function ocrRefusal(pages, questions) {
  const paper = paperConfidence(pages)
  if (!paper.words) return { reason: 'OCR found no words on any page', confidence: 0 }
  if (paper.confidence < MIN_PAPER_CONFIDENCE) {
    return {
      reason: `OCR confidence ${paper.confidence} is below ${MIN_PAPER_CONFIDENCE}`,
      confidence: paper.confidence,
    }
  }
  const weak = questions
    .map((question) => ({ n: question.n, ...questionConfidence(question) }))
    .filter((entry) => entry.words && entry.confidence < MIN_QUESTION_CONFIDENCE)
  if (weak.length) {
    return {
      reason: `OCR confidence is below ${MIN_QUESTION_CONFIDENCE} for question(s) ${weak
        .map((entry) => `${entry.n} (${entry.confidence})`)
        .slice(0, 8)
        .join(', ')}`,
      confidence: paper.confidence,
    }
  }
  return null
}

// Render each page at 300 dpi and read it. The pages from the text-layer pass
// are reused for their size and picture boxes; only the lines are replaced.
export async function ocrPages(pdfPath, basePages, { dpi = OCR_DPI, psm = 3, log } = {}) {
  const { version, langs } = await ocrEngine()
  const language = ocrLanguageString(langs)
  if (language !== OCR_LANGS.join('+') && log) {
    log(`ocr: Malay language data is missing, reading as ${language} (brew install tesseract-lang)`)
  }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'spm-ocr-'))
  const scale = dpi / 72
  const task = getDocument({
    data: new Uint8Array(await fs.readFile(pdfPath)),
    standardFontDataUrl: path.join(ROOT, 'node_modules/pdfjs-dist/standard_fonts/'),
  })
  const doc = await task.promise
  const pages = []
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

      // No --dpi here: telling Tesseract the resolution makes it re-run its own
      // layout analysis on the rescaled page, and question numbers in the left
      // margin then drop out of the text. The render size already carries the
      // resolution this converter needs; `--ocr-dpi` controls that.
      const { stdout } = await exec(
        'tesseract',
        [image, 'stdout', '-l', language, '--psm', String(psm), 'hocr'],
        { maxBuffer: 64 * 1024 * 1024 },
      )
      const lines = hocrToLines(parseHocr(stdout), {
        scale,
        pageHeight: viewport.height,
      })
      const confidence = pageConfidence(lines)
      if (log) log(`ocr: page ${n}/${doc.numPages} · ${lines.length} lines · confidence ${confidence.confidence}`)
      pages.push({ n, width, height, lines, images: base.images ?? [] })
      page.cleanup()
    }
  } finally {
    await task.destroy()
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {})
  }
  return { pages, engine: { name: 'tesseract', version, languages: language, dpi, psm } }
}
