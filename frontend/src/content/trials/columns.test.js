import test from 'node:test'
import assert from 'node:assert/strict'
import { rowsOf, readingOrder, tableAnswers } from '../../../../tools/papers/columns.mjs'
import { parseQuestions, parseAnswers } from '../../../../tools/papers/to-json.mjs'

const cell = (text, x, y, extra = {}) => ({
  text,
  x,
  right: x + text.length * 5,
  y,
  h: 12,
  margin: false,
  page: 2,
  ...extra,
})

// A cover page, so the parser starts on the page with question 1.
const cover = { n: 1, lines: [cell('SULIT', 40, 800), cell('Kertas 1', 40, 780, { page: 1 })] }

// Four questions printed as a table: a column of letters, then a column of
// values to the right of it. Read line by line the four letters arrive first
// and the four values after them, so every choice comes out empty.
function tablePaper() {
  const lines = []
  for (let n = 1; n <= 4; n += 1) {
    lines.push(cell(`${n}. Apakah pilihan yang betul bagi soalan ini?`, 60, 700 - n * 90))
    const top = 680 - n * 90
    ;['A', 'B', 'C', 'D'].forEach((letter, i) => {
      lines.push(cell(letter, 84, top - i * 16))
      lines.push(cell(`Nilai ${letter} bagi soalan ${n}`, 113, top - i * 16))
    })
  }
  return [cover, { n: 2, lines }]
}

test('lines on one baseline become one row, read left to right', () => {
  const rows = rowsOf([
    cell('A', 84, 680),
    cell('C', 330, 680),
    cell('B', 84, 664),
    cell('D', 330, 664),
  ])
  assert.equal(rows.length, 2)
  assert.deepEqual(
    rows[0].cells.map((entry) => entry.text),
    ['A', 'C'],
  )
})

test('a row of cells keeps its page together', () => {
  const rows = rowsOf([cell('A', 84, 680), cell('C', 330, 680, { page: 3 })])
  assert.equal(rows.length, 2)
})

test('an option table reads each letter next to its own value', () => {
  const questions = parseQuestions(tablePaper())
  assert.equal(questions.length, 4)
  assert.deepEqual(questions[0].choices, [
    'Nilai A bagi soalan 1',
    'Nilai B bagi soalan 1',
    'Nilai C bagi soalan 1',
    'Nilai D bagi soalan 1',
  ])
  assert.equal(questions[3].choices[3], 'Nilai D bagi soalan 4')
})

test('a line that OCR joined across two columns is split by its cells', () => {
  const lines = [
    cell('1. Pilih jawapan yang betul bagi soalan ini.', 60, 700),
    cell('A Satu C Tiga', 84, 680, {
      cells: [
        { text: 'A Satu', x: 84, right: 140 },
        { text: 'C Tiga', x: 330, right: 390 },
      ],
    }),
    cell('B Dua D Empat', 84, 664, {
      cells: [
        { text: 'B Dua', x: 84, right: 140 },
        { text: 'D Empat', x: 330, right: 390 },
      ],
    }),
  ]
  const questions = parseQuestions([cover, { n: 2, lines }])
  assert.equal(questions.length, 1)
  assert.deepEqual(questions[0].choices, ['Satu', 'Dua', 'Tiga', 'Empat'])
})

test('a scheme with its numbers in one row and letters in the next is paired', () => {
  const numbers = [1, 2, 3, 4, 5].map((n, i) => cell(String(n), 100 + i * 60, 700))
  const letters = ['A', 'C', 'B', 'D', 'A'].map((letter, i) => cell(letter, 100 + i * 60, 684))
  const { answers } = tableAnswers([{ n: 1, lines: [...numbers, ...letters] }], 40)
  assert.deepEqual([...answers.entries()], [
    [1, 'A'],
    [2, 'C'],
    [3, 'B'],
    [4, 'D'],
    [5, 'A'],
  ])
})

test('a scheme table with a rule between the number and the letter is read', () => {
  const { answers } = parseAnswers(
    [{ n: 1, lines: [cell('1 A R 21 C S', 130, 700), cell('7 D 27 | A R', 130, 684)] }],
    40,
  )
  assert.equal(answers.get(27), 'A')
  assert.equal(answers.get(7), 'D')
  assert.equal(answers.get(21), 'C')
})

test('a number with no letter stays missing instead of being guessed', () => {
  const answers = readingOrder([cell('28', 130, 700), cell('30 B', 130, 684)])
  assert.equal(answers.length, 2)
  const { answers: found } = tableAnswers([{ n: 1, lines: [cell('28', 130, 700)] }], 40)
  assert.equal(found.size, 0)
})
