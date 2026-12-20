import test from 'node:test'
import assert from 'node:assert/strict'
import { figureOf } from '../../components/trials/mcq-figure.js'
import { planBands, needsPicture } from '../../../../tools/papers/figures.mjs'

const A4 = { width: 595.28, height: 841.89 }

// A line of text at a PDF y (points from the bottom of the page).
const line = (text, y, extra = {}) => ({ text, page: 1, y, x: 70, right: 500, h: 11, ...extra })

const page = (lines, images = []) => ({
  n: 1,
  ...A4,
  lines: lines.map((item) => ({ ...item, margin: false })),
  images,
})

test('figureOf reads a diagram, a picture-option strip, or nothing', () => {
  assert.equal(figureOf({ n: 7 }).mode, 'none')
  assert.deepEqual(figureOf({ n: 7, figure: { src: '/trials/x/q7.webp' } }), {
    mode: 'figure',
    src: '/trials/x/q7.webp',
    alt: 'Rajah bagi Soalan 7',
  })
  assert.deepEqual(
    figureOf({
      n: 3,
      figure: { src: '/trials/x/q3-diagram.webp' },
      optionFigure: { src: '/trials/x/q3.webp' },
    }),
    {
      mode: 'options',
      src: '/trials/x/q3.webp',
      alt: 'Empat pilihan bergambar bagi Soalan 3',
      diagram: { src: '/trials/x/q3-diagram.webp', alt: 'Rajah bagi Soalan 3' },
    },
  )
  assert.deepEqual(figureOf({ n: 3, optionFigure: { src: '/trials/x/q3.webp', alt: 'Pilihan' } }), {
    mode: 'options',
    src: '/trials/x/q3.webp',
    alt: 'Pilihan',
  })
})

test('a diagram is boxed from its own image box, not from whitespace', () => {
  const question = {
    n: 12,
    stem: 'Rajah 1 menunjukkan sebuah sel.',
    choices: ['Satu', 'Dua', 'Tiga', 'Empat'],
    lines: [line('Rajah 1 menunjukkan sebuah sel.', 700), line('A. Satu', 600), line('B. Dua', 585)],
    firstLabel: 1,
  }
  const [plan] = planBands([question], [page(question.lines, [{ x0: 80, x1: 500, y0: 620, y1: 690 }])])
  assert.equal(plan.kind, 'figure')
  assert.equal(plan.refused, undefined)
  // Image box (620–690) plus the small pad, never the option text at 600.
  assert.equal(Math.round(plan.yTop), 696)
  assert.equal(Math.round(plan.yBottom), 614)
  assert.ok(plan.height > 80)
})

test('a picture-option question is boxed down to the next question', () => {
  const question = {
    n: 3,
    stem: 'Antara A, B, C dan D, yang manakah betul?',
    choices: [],
    lines: [line('Antara A, B, C dan D, yang manakah betul?', 700)],
    firstLabel: 1,
  }
  const next = {
    n: 4,
    lines: [line('4. Soalan seterusnya', 400)],
    firstLabel: 1,
    choices: ['a', 'b', 'c', 'd'],
  }
  const images = [
    { x0: 90, x1: 250, y0: 600, y1: 680 },
    { x0: 320, x1: 480, y0: 600, y1: 680 },
  ]
  const [plan] = planBands([question, next], [page([...question.lines, ...next.lines], images)])
  assert.equal(plan.kind, 'options')
  // Both option images are one strip.
  assert.equal(Math.round(plan.x), 84)
  assert.equal(Math.round(plan.width), 402)
})

test('a table printed as text is skipped, not cropped', () => {
  const question = {
    n: 9,
    stem: 'Jadual 1 menunjukkan keputusan eksperimen.',
    choices: ['Satu', 'Dua', 'Tiga', 'Empat'],
    lines: [line('Jadual 1 menunjukkan keputusan eksperimen.', 700), line('A. Satu', 690)],
    firstLabel: 1,
  }
  const [plan] = planBands([question], [page(question.lines)])
  assert.equal(plan.kind, undefined)
  assert.match(plan.skip, /table is text/)
})

test('a picture taller than half a page is refused rather than guessed', () => {
  const question = {
    n: 5,
    stem: 'Rajah 2 menunjukkan satu graf.',
    choices: ['Satu', 'Dua', 'Tiga', 'Empat'],
    lines: [line('Rajah 2 menunjukkan satu graf.', 800), line('A. Satu', 200)],
    firstLabel: 1,
  }
  const [plan] = planBands([question], [page(question.lines, [{ x0: 80, x1: 500, y0: 100, y1: 790 }])])
  assert.match(plan.refused, /too tall/)
})

test('picture options with no image are refused, an empty stem too', () => {
  const question = { n: 21, stem: 'Peralatan manakah menghasilkan imej maya?', choices: [], lines: [], firstLabel: 0 }
  const [plan] = planBands([question], [page([])])
  assert.match(plan.refused, /no positioned text/)
  const optionless = {
    n: 3,
    stem: 'Yang manakah betul?',
    choices: [],
    lines: [line('Yang manakah betul?', 700)],
    firstLabel: 1,
  }
  const [strip] = planBands([optionless], [page(optionless.lines)])
  assert.match(strip.refused, /no picture below the stem/)
  assert.equal(needsPicture(optionless), true)
  assert.equal(needsPicture({ n: 2, stem: 'Apakah unit bagi daya?', choices: ['a', 'b', 'c', 'd'] }), false)
})
