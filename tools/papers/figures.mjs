// Crop the pictures a Science paper draws between its text lines.
//
// Where the pictures are is not guessed from whitespace: the PDF's own drawing
// operators give each image an exact box on the page, and a question's text
// lines say which of those boxes belong to it (inside its own span, or below
// its stem for a picture-option strip). The crop is that box plus a small pad,
// so neighbouring question text is never inside the picture.
//
// Nothing is invented: a question that needs a picture but has no image box is
// refused (picture options) or reported as text-only (a table printed as text).

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas } from '@napi-rs/canvas'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// A4 at 72 pt, used when a page hands back no view box.
const A4 = { width: 595.28, height: 841.89 }

export const BAND = {
  // Shorter than this and there is no picture worth cropping.
  minHeight: 24,
  // Taller than half a page and the box has swallowed a neighbouring figure.
  maxHeight: 470,
  pad: 6,
  // Page margins: furniture lives here, so a crop stops short of it.
  margin: 35,
}

const FIGURE_WORD = /\b(rajah|diagram|gambar|figure|foto|photo|graf|graph|carta|chart|peta|map|jadual|table)\b/i
// "Rajah 6", "Diagram 2": the stem points at a picture that must be there.
const NAMED_FIGURE = /\b(rajah|diagram|gambar|figure|foto|photo|graf|graph|carta|chart|peta|map)\s*\d/i

function pageSize(pages, n) {
  const page = pages?.[n - 1]
  return {
    width: page?.width ?? A4.width,
    height: page?.height ?? A4.height,
  }
}

// Image boxes are recorded per page by the converter (getOperatorList), so a
// synthetic page without them simply has no pictures to find.
function imagesOf(pages, n) {
  return (pages?.[n - 1]?.images || []).filter(
    (box) => Number.isFinite(box.x0) && Number.isFinite(box.y0),
  )
}


function positioned(lines) {
  return lines.filter((line) => Number.isFinite(line.y) && Number.isFinite(line.x))
}

function firstLineOf(question) {
  return positioned(question?.lines || [])[0] || null
}

// Does this question need a picture at all?
export function needsPicture(question) {
  if (question?.figure || question?.optionFigure) return false
  if (question?.imageOptions) return true
  if (Array.isArray(question?.choices) && question.choices.length !== 4) return true
  return FIGURE_WORD.test(question?.stem || '')
}

// Where the picture for one question sits, in PDF points, or why it cannot be
// boxed. `kind: 'options'` is the strip of four pictures standing in for A–D;
// `kind: 'figure'` is a diagram or table the stem refers to.
export function planBand(question, nextQuestion, pages) {
  const n = question.n
  if (!needsPicture(question)) return { n, skip: 'no picture needed' }

  const lines = positioned(question.lines || [])
  if (!lines.length) return { n, refused: 'question has no positioned text to anchor a crop' }

  const pictureOptions = Boolean(question.imageOptions) || (question.choices || []).length !== 4
  const kind = pictureOptions ? 'options' : 'figure'
  const anchor = lines[lines.length - 1]
  const page = pageSize(pages, anchor.page)
  const onPage = lines.filter((line) => line.page === anchor.page)

  const top = Math.max(...onPage.map((line) => line.y + (line.h ?? 10))) + 2
  let bottom
  if (kind === 'options') {
    const next = firstLineOf(nextQuestion)
    bottom = next && next.page === anchor.page ? next.y + (next.h ?? 10) : BAND.margin
  } else {
    bottom = Math.min(...onPage.map((line) => line.y)) - 2
  }
  if (!(top - bottom > 0)) return { n, refused: 'question has no room for a picture' }

  // A background or watermark image lies under the page's text, so it is not a
  // figure: a real picture is artwork the paper placed, with no text layer
  // printed across it.
  const pageLines = positioned(pages?.[anchor.page - 1]?.lines || [])
  const overlapsText = (box) =>
    pageLines.filter(
      (line) =>
        line.y > box.y0 &&
        line.y < box.y1 &&
        line.x > box.x0 &&
        line.x < box.x1,
    ).length >= 3

  const boxes = imagesOf(pages, anchor.page).filter((box) => {
    const centre = (box.y0 + box.y1) / 2
    return centre < top && centre > bottom && !overlapsText(box)
  })
  if (!boxes.length) {
    if (kind === 'options') return { n, refused: 'no picture below the stem for the option strip' }
    // A table printed as text lines sits inside the stem, so there is nothing
    // to crop. A stem that names a figure ("Rajah 6") and has no picture is a
    // vector drawing this cropper does not box; that is reported, not guessed.
    return NAMED_FIGURE.test(question.stem || '')
      ? { n, refused: 'stem names a figure, but the page has no image to crop (vector drawing)' }
      : { n, skip: 'no picture on the page: table is text' }
  }

  const x0 = Math.min(...boxes.map((box) => box.x0))
  const x1 = Math.max(...boxes.map((box) => box.x1))
  const y0 = Math.min(...boxes.map((box) => box.y0))
  const y1 = Math.max(...boxes.map((box) => box.y1))
  // The caption ("Rajah 5") is a text line just below the picture. Padding is
  // dropped on any side where it would slice into a line of text.
  const textIn = (low, high) =>
    pageLines.some((line) => line.y + (line.h ?? 10) > low && line.y < high)
  const padTop = textIn(y1, y1 + BAND.pad) ? 0 : BAND.pad
  const padBottom = textIn(y0 - BAND.pad, y0) ? 0 : BAND.pad
  const x = Math.max(BAND.margin, x0 - BAND.pad)
  const right = Math.min(page.width - BAND.margin, x1 + BAND.pad)
  const yTop = Math.min(page.height - BAND.margin, y1 + padTop)
  const yBottom = Math.max(BAND.margin, y0 - padBottom)
  const height = yTop - yBottom
  if (height < BAND.minHeight) return { n, refused: `picture is only ${Math.round(height)} pt tall` }
  if (height > BAND.maxHeight) {
    return { n, refused: `picture is ${Math.round(height)} pt tall, too tall to be one figure` }
  }
  if (!(right - x > 60)) return { n, refused: 'picture is too narrow to read' }

  return { n, kind, page: anchor.page, x, yTop, yBottom, width: right - x, height }
}

export function planBands(questions, pages) {
  return questions.map((question, index) => planBand(question, questions[index + 1], pages))
}

// Render the pages that carry pictures once each, then cut every band out of
// that render. 300 dpi keeps thin diagram lines and small labels legible.
export async function cropBands(pdfPath, plans, { outDir, urlPath, dpi = 300 } = {}) {
  const wanted = plans.filter((plan) => !plan.skip && !plan.refused)
  if (!wanted.length) return { cropped: [] }
  await fs.mkdir(outDir, { recursive: true })

  const scale = dpi / 72
  const task = getDocument({
    data: new Uint8Array(await fs.readFile(pdfPath)),
    standardFontDataUrl: path.join(ROOT, 'node_modules/pdfjs-dist/standard_fonts/'),
  })
  const doc = await task.promise
  const cropped = []
  try {
    for (const pageNumber of [...new Set(wanted.map((plan) => plan.page))].sort((a, b) => a - b)) {
      const page = await doc.getPage(pageNumber)
      const height = page.view[3] - page.view[1]
      const viewport = page.getViewport({ scale })
      const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
      await page.render({ canvasContext: canvas.getContext('2d'), viewport, canvas }).promise
      const png = canvas.toBuffer('image/png')

      for (const plan of wanted.filter((entry) => entry.page === pageNumber)) {
        const left = Math.max(0, Math.round(plan.x * scale))
        const top = Math.max(0, Math.round((height - plan.yTop) * scale))
        const width = Math.min(Math.round(plan.width * scale), Math.ceil(viewport.width) - left)
        const bandHeight = Math.min(
          Math.round(plan.height * scale),
          Math.ceil(viewport.height) - top,
        )
        const file = path.join(outDir, `q${plan.n}.webp`)
        await sharp(png)
          .extract({ left, top, width, height: bandHeight })
          .webp({ quality: 82 })
          .toFile(file)
        const stats = await fs.stat(file)
        cropped.push({
          n: plan.n,
          kind: plan.kind,
          page: plan.page,
          rect: {
            x: Math.round(plan.x),
            y: Math.round(plan.yBottom),
            width: Math.round(plan.width),
            height: Math.round(plan.height),
          },
          src: `${urlPath}/q${plan.n}.webp`,
          bytes: stats.size,
        })
      }
      page.cleanup()
    }
  } finally {
    await task.destroy()
  }
  return { cropped }
}
