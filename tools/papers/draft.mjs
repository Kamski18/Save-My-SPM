// Draft output for a paper that failed the gate.
//
// A draft keeps everything that was read and marks what was not. It is written
// to papers/drafts/<trial-id>/ together with its report, the page pictures and
// one static HTML preview. It is never registered in the app: nothing here is
// imported by frontend/src/content/trials/.
//
// Nothing is repaired. A choice whose letter was not read stays empty, and a
// question whose number was not read stays flagged.

import fs from 'node:fs/promises'
import path from 'node:path'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas } from '@napi-rs/canvas'

const PREVIEW_DPI = 110

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// One PNG per page, beside the preview. Small enough to open in a browser.
async function renderPages(pdfPath, outDir, root) {
  const data = new Uint8Array(await fs.readFile(pdfPath))
  const task = getDocument({
    data,
    standardFontDataUrl: path.join(root, 'node_modules/pdfjs-dist/standard_fonts/'),
  })
  const doc = await task.promise
  const files = []
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n)
    const viewport = page.getViewport({ scale: PREVIEW_DPI / 72 })
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
    await page.render({ canvasContext: canvas.getContext('2d'), viewport, canvas }).promise
    const name = `page-${String(n).padStart(2, '0')}.jpg`
    // JPEG keeps the inline preview a few MB instead of tens of MB; the page
    // only has to be readable, not archival.
    const jpg = canvas.toBuffer('image/jpeg', 72)
    await fs.writeFile(path.join(outDir, name), jpg)
    files.push({ n, name, data: `data:image/jpeg;base64,${jpg.toString('base64')}` })
  }
  await task.destroy()
  return files
}

// Every defect the draft knows about, in words a reviewer can act on.
export function draftFlags(question, answer) {
  const flags = []
  if (question.imageOptions) {
    flags.push({ code: 'table-options', text: 'options are a table or pictures: no text read' })
  } else if (Array.isArray(question.partial)) {
    const missing = ['A', 'B', 'C', 'D'].filter((letter, i) => !question.partial[i])
    if (missing.length) {
      flags.push({ code: 'missing-option-letter', text: `missing option letter: ${missing.join(', ')}` })
    }
  }
  if (!question.stem || !question.stem.trim()) {
    flags.push({ code: 'no-stem', text: 'question text not read' })
  }
  if (answer === null || answer === undefined) {
    flags.push({ code: 'no-answer', text: 'no answer read from the scheme' })
  }
  if (/\b(rajah|diagram|gambar|figure|graf|graph|jadual|table|carta|chart)\b/i.test(question.stem || '')) {
    flags.push({ code: 'figure-or-table', text: 'question refers to a figure or table' })
  }
  return flags
}

function previewHtml(draft, pageFiles) {
  const bad = draft.questions.filter((question) => question.flags.length).length
  // The page pictures are inlined so the preview works as one file: double-click
  // it, or copy it anywhere, and the pages still show. Each page is written
  // once, and every question points at it by number.
  const pages = new Map(pageFiles.map((page) => [page.n, page]))
  const pageData = JSON.stringify(Object.fromEntries(pageFiles.map((page) => [page.n, page.data])))
  const rows = draft.questions
    .map((question) => {
      const page = question.page && pages.has(question.page) ? pages.get(question.page) : null
      const choices = draft.expected === 0
        ? ''
        : question.choices
            .map((value, i) => {
              const letter = 'ABCD'[i]
              const filled = value && value.trim()
              return `<li class="${filled ? '' : 'missing'}"><b>${letter}</b> ${filled ? escapeHtml(value) : '— not read —'}</li>`
            })
            .join('')
      const answer =
        Number.isInteger(question.answer) && question.answer >= 1 && question.answer <= 4
          ? 'ABCD'[question.answer - 1]
          : '— not read —'
      const flags = question.flags.length
        ? `<ul class="flags">${question.flags.map((flag) => `<li>${escapeHtml(flag.text)}</li>`).join('')}</ul>`
        : '<p class="ok">no flags</p>'
      return `<tr class="${question.flags.length ? 'bad' : 'good'}" id="q${question.n}">
  <td class="n">${question.n}</td>
  <td class="body">
    <p class="stem">${escapeHtml(question.stem || '') || '<i>question text not read</i>'}</p>
    <ul class="choices">${choices}</ul>
    <p class="answer">Answer: <b>${answer}</b></p>
    ${flags}
  </td>
  <td class="page">${page ? `<img data-page="${question.page}" alt="page ${question.page}">` : '<i>no page picture</i>'}</td>
</tr>`
    })
    .join('\n')

  const reasons = draft.flagCounts
    .map((entry) => `<li>${entry.count} × ${escapeHtml(entry.text)}</li>`)
    .join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Draft: ${escapeHtml(draft.id)}</title>
<style>
  body { font: 15px/1.45 -apple-system, system-ui, sans-serif; margin: 24px; color: #111; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .meta { color: #555; margin: 0 0 16px; }
  .summary { background: #f4f4f4; border-left: 4px solid #888; padding: 8px 12px; margin-bottom: 20px; }
  table { border-collapse: collapse; width: 100%; }
  tr { vertical-align: top; border-top: 1px solid #ddd; }
  tr.bad { background: #fff3f3; }
  tr.bad td.n { background: #e00; color: #fff; }
  td { padding: 10px 8px; }
  td.n { width: 40px; font-weight: 700; text-align: center; }
  td.page { width: 260px; }
  td.page img { width: 240px; border: 1px solid #bbb; }
  .stem { margin: 0 0 6px; white-space: pre-wrap; }
  .choices { margin: 0 0 6px; padding-left: 0; list-style: none; }
  .choices li { margin: 2px 0; }
  .choices .missing { color: #b00; }
  .answer { margin: 0 0 6px; color: #333; }
  .flags { color: #b00; margin: 0; padding-left: 18px; font-weight: 600; }
  .ok { color: #0a0; margin: 0; }
</style>
</head>
<body>
<h1>Draft: ${escapeHtml(draft.id)}</h1>
<p class="meta">${draft.questions.length} questions · ${bad} flagged · read with ${escapeHtml(draft.engine)} · source <code>${escapeHtml(draft.source)}</code></p>
<div class="summary">
  <p><b>This is a draft. It is not in the app and cannot be played.</b></p>
  <p>Flag reasons: ${reasons ? `<ul>${reasons}</ul>` : 'none'}</p>
</div>
<table>
${rows}
</table>
<script>
  const PAGES = ${pageData}
  for (const img of document.querySelectorAll('img[data-page]')) {
    img.src = PAGES[img.dataset.page]
  }
</script>
</body>
</html>
`
}

// Write the draft JSON, the page pictures and the preview. The report is
// written by the caller, once it knows where the draft landed.
export async function writeDraft({ root, outDir, draft, pdfPath }) {
  await fs.mkdir(outDir, { recursive: true })
  const pageFiles = await renderPages(pdfPath, outDir, root)
  const preview = path.join(outDir, 'preview.html')
  await fs.writeFile(preview, previewHtml(draft, pageFiles))
  const draftFile = path.join(outDir, `${draft.id}.draft.json`)
  await fs.writeFile(draftFile, `${JSON.stringify(draft, null, 2)}\n`)
  return {
    dir: path.relative(root, outDir),
    draft: path.relative(root, draftFile),
    preview: path.relative(root, preview),
    report: path.relative(root, path.join(outDir, `${draft.id}.report.json`)),
    pages: pageFiles.length,
  }
}

// The draft paper: every question that was read, plus one flagged placeholder
// for each number that was not. Bad questions keep their flags; nothing is
// filled in from position, and nothing is renumbered.
export function buildDraft({ trialId, source, engine, expected, questions, graded, answers }) {
  const byNumber = new Map(graded.map((entry) => [entry.question.n, entry]))
  const draftQuestions = []
  for (let n = 1; n <= Math.max(expected, ...questions.map((question) => question.n), 0); n += 1) {
    const entry = byNumber.get(n)
    if (!entry) {
      draftQuestions.push({
        n,
        stem: '',
        choices: ['', '', '', ''],
        answer: null,
        page: null,
        flags: [{ code: 'number-not-read', text: 'question number not read: no block for this number' }],
      })
      continue
    }
    const { question, answer } = entry
    const flags = draftFlags(question, answer)
    const choices = Array.isArray(question.partial)
      ? question.partial.map((value) => value ?? '')
      : question.choices
    if (choices.length !== 4) choices.length = 4
    draftQuestions.push({
      n,
      stem: question.stem,
      choices,
      answer: answer ?? null,
      page: question.pages?.[0] ?? null,
      flags,
    })
  }
  const counts = new Map()
  for (const question of draftQuestions) {
    for (const flag of question.flags) counts.set(flag.text, (counts.get(flag.text) ?? 0) + 1)
  }
  const flagCounts = [...counts].map(([text, count]) => ({ text, count })).sort((a, b) => b.count - a.count)
  return {
    id: trialId,
    paperId: 'paper-1',
    draft: true,
    source,
    engine,
    expected,
    questionsRead: draftQuestions.filter((question) => !question.flags.some((flag) => flag.code === 'number-not-read')).length,
    questionsFlagged: draftQuestions.filter((question) => question.flags.length).length,
    flagCounts,
    questions: draftQuestions,
  }
}
