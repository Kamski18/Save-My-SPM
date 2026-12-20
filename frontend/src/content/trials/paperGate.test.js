import test from 'node:test'
import assert from 'node:assert/strict'
import {
  classifyInput,
  parseQuestions,
  joinStem,
  joinChoice,
  GATE_REASONS,
} from '../../../../tools/papers/to-json.mjs'

const page = (lines, n = 1) => ({ n, lines: lines.map((text) => ({ text, margin: false })) })

function objectivePaper() {
  const lines = []
  for (let n = 1; n <= 40; n += 1) {
    lines.push(`${n}. Apakah ciri utama tamadun tersebut?`)
    lines.push(`A. Pilihan pertama bagi soalan ${n}`)
    lines.push(`B. Pilihan kedua bagi soalan ${n}`)
    lines.push(`C. Pilihan ketiga bagi soalan ${n}`)
    lines.push(`D. Pilihan keempat bagi soalan ${n}`)
  }
  return [page(['SULIT', '1249/1 Sejarah Kertas 1', 'Jawab semua soalan.'], 1), page(lines, 2)]
}

test('an objective Paper 1 passes the gate and parses into 40 four-choice questions', () => {
  const pages = objectivePaper()
  assert.equal(classifyInput(pages, 'sejarah-johor-2026.pdf').kind, 'paper1')
  const questions = parseQuestions(pages)
  assert.equal(questions.length, 40)
  assert.equal(questions[0].n, 1)
  assert.ok(questions.every((question) => question.choices.length === 4))
})

test('a Kertas 2 / Paper 2 is refused by its own title', () => {
  const pages = [
    page(['SULIT', '1249/2 Sejarah Kertas 2', 'Bahagian A: Jawab semua soalan.'], 1),
    page(['1. Huraikan faktor-faktor tersebut.'], 2),
  ]
  const verdict = classifyInput(pages, 'sejarah-johor-kertas-2.pdf')
  assert.equal(verdict.kind, 'paper2')
  assert.match(GATE_REASONS.paper2, /looks like Kertas 2 \/ Paper 2/)
})

test('a marking scheme passed as the question paper is refused', () => {
  const rows = []
  for (let n = 1; n <= 40; n += 1) rows.push(`${n}. ${'ABCD'[n % 4]}`)
  const pages = [page(['SKEMA JAWAPAN SEJARAH 2026'], 1), page(rows, 2)]
  const verdict = classifyInput(pages, 'skema-jawapan-sejarah-2026.pdf')
  assert.equal(verdict.kind, 'scheme')
  assert.match(GATE_REASONS.scheme, /looks like a marking scheme, not a question paper/)
})

test('answer-key rows alone are enough to spot a scheme, even with a neutral name', () => {
  const rows = []
  for (let n = 1; n <= 40; n += 1) rows.push(`${n} ${'ABCD'[n % 4]}`)
  const verdict = classifyInput([page(rows)], 'sejarah-2026.pdf')
  assert.equal(verdict.kind, 'scheme')
})

test('a Paper 1 whose options are pictures still passes the gate', () => {
  const lines = []
  for (let n = 1; n <= 40; n += 1) {
    lines.push(`${n}. Rajah ${n} menunjukkan satu pepejal.`)
    lines.push(n % 2 ? 'A C' : 'B D')
  }
  const verdict = classifyInput([page(lines)], 'matematik-johor-2026-set2.pdf')
  assert.equal(verdict.kind, 'paper1')
})

test('a scheme whose answer rows share one line is still caught', () => {
  const verdict = classifyInput(
    [page(['1 B 2 C 3 A 4 D 5 B 6 C 7 A 8 D 9 B 10 C 11 A 12 D'])],
    'sejarah-2026-answers.pdf',
  )
  assert.equal(verdict.kind, 'scheme')
})

test('a dual-language stem gets a blank line between the two versions', () => {
  const lines = [
    { text: 'Rajah 1 menunjukkan satu situasi di dalam makmal.', para: 1, font: 'f3' },
    { text: 'Diagram 1 shows a situation in the laboratory.', para: 2, font: 'f4' },
  ]
  assert.equal(
    joinStem(lines),
    'Rajah 1 menunjukkan satu situasi di dalam makmal.\n\nDiagram 1 shows a situation in the laboratory.',
  )
})

test('a single-language stem keeps its lines together', () => {
  const lines = [
    { text: 'Apakah ciri negara bangsa Kesultanan Melayu Melaka?', para: 1, font: 'f3' },
    { text: 'Berikan satu contoh.', para: 1, font: 'f3' },
  ]
  // One language: no blank line, and the paper's own line wrap joins up.
  assert.equal(
    joinStem(lines),
    'Apakah ciri negara bangsa Kesultanan Melayu Melaka? Berikan satu contoh.',
  )
})

test('a dual-language answer choice gets a blank line between the versions', () => {
  const lines = [
    { text: 'Lap dengan menggunakan kain basah', font: 'f3' },
    { text: 'Wipe with wet cloth', font: 'f4' },
  ]
  assert.equal(joinChoice(lines), 'Lap dengan menggunakan kain basah\n\nWipe with wet cloth')
})

const oneChoice = (n, malay, english) => {
  const lines = []
  if (english) {
    lines.push({ text: `${n}. ${malay}`, para: n * 10, font: 'f3', margin: false })
    lines.push({ text: english, para: n * 10 + 1, font: 'f4', margin: false })
  } else {
    lines.push({ text: `${n}. ${malay}`, para: n * 10, font: 'f3', margin: false })
  }
  for (const letter of 'ABCD') {
    lines.push({ text: `${letter}. Pilihan ${letter}`, para: n * 10 + 2, font: 'f3', margin: false })
    lines.push({ text: `Choice ${letter}`, para: n * 10 + 3, font: 'f4', margin: false })
  }
  return lines
}

test('a formula-fragment stem keeps one language per block', () => {
  const lines = [
    { text: 'Rajah 1 menunjukkan jek hidraulik.', para: 1, font: 'f3' },
    { text: 'Diagram 1 shows a hydraulic jack.', para: 2, font: 'f4' },
    { text: 'Force', para: 3, font: 'f4' },
    { text: 'Daya', para: 4, font: 'f3' },
    { text: '=', para: 5, font: 'f3' },
    { text: 'Load', para: 6, font: 'f4' },
  ]
  assert.equal(
    joinStem(lines),
    // Blank line only where the language changes. The label fragments stay on
    // their own lines, and a fragment that continues a label stays with it.
    'Rajah 1 menunjukkan jek hidraulik.\n\nDiagram 1 shows a hydraulic jack.\nForce\nDaya =\nLoad',
  )
})

test('an answer choice keeps its two language values apart in the parsed paper', () => {
  const pages = [page(['SULIT', 'Kertas 1'], 1)]
  const lines = []
  for (let n = 1; n <= 4; n += 1) {
    lines.push(...oneChoice(n, `Soalan ${n} dalam Bahasa Melayu.`, `Question ${n} in English.`))
  }
  pages.push({ n: 2, lines })
  const questions = parseQuestions(pages)
  assert.equal(questions[0].choices[0], 'Pilihan A\n\nChoice A')
  assert.ok(questions[0].stem.includes('\n\n'))
})

test('the parsed stem carries the blank line into the paper data', () => {
  const lines = []
  for (let n = 1; n <= 4; n += 1) {
    lines.push({ text: `${n}. Soalan ${n} dalam Bahasa Melayu.`, para: n * 10, font: 'f3', margin: false })
    if (n <= 2) {
      lines.push({ text: `Question ${n} in English.`, para: n * 10 + 1, font: 'f4', margin: false })
    }
    for (const letter of 'ABCD') {
      lines.push({ text: `${letter}. Pilihan ${letter}`, para: n * 10 + 2, font: 'f3', margin: false })
    }
  }
  const questions = parseQuestions([page(['SULIT', 'Kertas 1'], 1), { n: 2, lines }])
  assert.equal(questions[0].stem, 'Soalan 1 dalam Bahasa Melayu.\n\nQuestion 1 in English.')
  assert.equal(questions[2].stem, 'Soalan 3 dalam Bahasa Melayu.')
})

test('a subjective/essay paper with no A–D structure is refused', () => {
  const pages = [
    page(['SULIT', '1249/1 Sejarah Kertas 1'], 1),
    page(
      [
        '1. Huraikan peranan tokoh tersebut.',
        '(a) Jelaskan tiga faktor.',
        '(b) Nyatakan kesannya.',
        '2. Bincangkan kepentingan tamadun itu.',
        '(a) Huraikan.',
      ],
      2,
    ),
  ]
  const verdict = classifyInput(pages, 'sejarah-essay-2026.pdf')
  assert.equal(verdict.kind, 'subjective')
  assert.match(GATE_REASONS.subjective, /no A–D option structure/)
})
