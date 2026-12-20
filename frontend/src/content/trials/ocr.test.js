import test from 'node:test'
import assert from 'node:assert/strict'
import {
  parseHocr,
  hocrToLines,
  ocrLanguageString,
  ocrRefusal,
  pageConfidence,
  questionConfidence,
  MIN_PAPER_CONFIDENCE,
} from '../../../../tools/papers/ocr.mjs'
import { parseQuestions } from '../../../../tools/papers/to-json.mjs'

// The OCR path is tested on the hOCR text Tesseract writes, so the tests never
// need Tesseract itself: this is the same shape of document, only short.
const word = (text, conf, lang) =>
  `<span class='ocrx_word' id='w' title='bbox 120 1000 260 1040; x_wconf ${conf}' lang='${lang}'>${text}</span>`

const line = (...words) =>
  `<span class='ocr_line' id='l' title="bbox 120 1000 1400 1040; x_size 40">${words.join(' ')}</span>`

const par = (lang, ...lines) =>
  `<p class='ocr_par' id='par' lang='${lang}' title="bbox 120 1000 1400 1040">${lines.join('')}</p>`

const hocr = (...pars) => `<?xml version="1.0" encoding="UTF-8"?><html><body>${pars.join('')}</body></html>`

const words = (text, conf, lang) => text.split(' ').map((token) => word(token, conf, lang))

// One question as a scanned paper prints it: the Malay version, then the
// English version, then four options, each with the same two versions.
function scannedQuestion(n, { confidence = 95, english = true } = {}) {
  const parts = [
    par('msa', line(...words(`${n}. Apakah ciri lapisan mantel dalam struktur bumi?`, confidence, 'msa'))),
  ]
  if (english) {
    parts.push(par('eng', line(...words('What is the characteristic of the mantle layer?', confidence, 'eng'))))
  }
  for (const [letter, malay, eng] of [
    ['A', 'Lapisan paling dalam', 'Innermost layer'],
    ['B', 'Suhu melebihi 5000 darjah', 'Temperature above 5000 degrees'],
    ['C', 'Terdapat arus perolakan', 'Convection currents'],
    ['D', 'Ketebalan melebihi 30 kilometer', 'Thickness above 30 kilometres'],
  ]) {
    parts.push(par('msa', line(...words(`${letter} ${malay}`, confidence, 'msa'))))
    if (english) parts.push(par('eng', line(...words(eng, confidence, 'eng'))))
  }
  return parts.join('')
}

const pagesWith = (body) => {
  const lines = hocrToLines(parseHocr(hocr(body)), { scale: 300 / 72, pageHeight: 3508 })
  return [{ n: 1, width: 595, height: 842, lines, images: [] }]
}

test('Tesseract paragraphs become page lines with a confidence and a language', () => {
  const lines = hocrToLines(parseHocr(hocr(scannedQuestion(1))), { scale: 300 / 72, pageHeight: 3508 })
  const stem = lines[0]
  assert.equal(stem.text, '1. Apakah ciri lapisan mantel dalam struktur bumi?')
  assert.equal(stem.conf, 95)
  assert.equal(stem.font, 'ocr:msa')
  assert.equal(stem.margin, false)
  assert.ok(stem.words > 3)
  assert.equal(lines[1].font, 'ocr:eng')
})

test('a scanned dual-language paper keeps the blank line between the versions', () => {
  const questions = parseQuestions(pagesWith(scannedQuestion(1)))
  assert.equal(questions.length, 1)
  assert.equal(
    questions[0].stem,
    'Apakah ciri lapisan mantel dalam struktur bumi?\n\nWhat is the characteristic of the mantle layer?',
  )
  assert.equal(questions[0].choices.length, 4)
  assert.equal(questions[0].choices[0], 'Lapisan paling dalam\n\nInnermost layer')
})

test('a single-language scan gets no blank line', () => {
  const questions = parseQuestions(pagesWith(scannedQuestion(1, { english: false })))
  assert.equal(questions[0].stem, 'Apakah ciri lapisan mantel dalam struktur bumi?')
  assert.ok(!questions[0].stem.includes('\n\n'))
})

test('the OCR path accepts a question number whose full stop was lost', () => {
  const body = par('msa', line(...words('3 Apakah kesan kejadian tersebut kepada alam sekitar?', 92, 'msa')))
  const choices = ['Perubahan landskap', 'Kemusnahan infrastruktur', 'Kawasan tanaman terjejas', 'Harta benda musnah']
  const all = body + choices.map((value, i) => par('msa', line(...words(`${'ABCD'[i]} ${value}`, 92, 'msa')))).join('')
  const questions = parseQuestions(pagesWith(all), true, { loose: true })
  assert.equal(questions.length, 1)
  assert.equal(questions[0].n, 3)
  assert.equal(questions[0].choices[0], 'Perubahan landskap')
})

test('a lost question number opens a gap instead of renumbering the next one', () => {
  const one = scannedQuestion(1, { english: false })
  const three = scannedQuestion(3, { english: false })
  const questions = parseQuestions(pagesWith(one + three), true, { loose: true })
  assert.deepEqual(
    questions.map((question) => question.n),
    [1, 3],
  )
  assert.equal(questions[1].near, 'question 2 missing')
})

test('the language string uses Malay and English together, and falls back', () => {
  assert.equal(ocrLanguageString(['eng', 'msa', 'deu']), 'msa+eng')
  assert.equal(ocrLanguageString(['eng']), 'eng')
})

test('a page confidence is weighted by word count', () => {
  const lines = [
    { conf: 90, words: 10, low: 0 },
    { conf: 40, words: 2, low: 2 },
  ]
  assert.equal(pageConfidence(lines).confidence, 82)
  assert.equal(pageConfidence(lines).low, 2)
})

test('a question confidence comes from the lines the parser kept', () => {
  const confidence = questionConfidence({ lines: [{ conf: 90, words: 4 }, { conf: 80, words: 2 }] })
  assert.equal(confidence.confidence, 87)
  assert.equal(confidence.words, 6)
})

test('a paper below the confidence floor is refused, and a clean one is not', () => {
  const good = pagesWith(scannedQuestion(1))
  const goodQuestions = parseQuestions(good)
  assert.equal(ocrRefusal(good, goodQuestions), null)

  const bad = pagesWith(scannedQuestion(1, { confidence: 45 }))
  const badQuestions = parseQuestions(bad)
  const refusal = ocrRefusal(bad, badQuestions)
  assert.ok(refusal)
  assert.match(refusal.reason, new RegExp(`below ${MIN_PAPER_CONFIDENCE}`))
})

test('a weak question refuses the paper even when the page average is high', () => {
  const body =
    scannedQuestion(1, { confidence: 100 }) + scannedQuestion(2, { confidence: 55 })
  const pages = pagesWith(body)
  const questions = parseQuestions(pages)
  const refusal = ocrRefusal(pages, questions)
  assert.ok(refusal)
  assert.match(refusal.reason, /below 60 for question\(s\) 2/)
})
