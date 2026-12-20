import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildPaper2,
  checkPaper2,
  parseQuestionPaper,
  parseScheme,
} from '../../../../tools/papers/paper2.mjs'
import { hasWordBank } from '../../lib/trials.js'

const ANSWER = (id, marks) => ({
  id,
  label: `${id[0]} (${id[1]})`,
  prompt: 'Soalan',
  marks,
  text: '',
  answers: [],
  bank: [],
  scheme: ['F1 Satu marking point'],
})

function paper() {
  const questions = (numbers, marks) =>
    numbers.map((n) => ({
      n,
      stimulus: `Stimulus ${n}`,
      parts: ['a', 'b', 'c'].map((letter, index) =>
        ANSWER(`${n}${letter}`, marks[index]),
      ),
    }))
  return {
    id: 'sejarah-contoh-2024',
    paperId: 'paper-2',
    intro: 'Jawab.',
    sections: [
      { id: 'A', title: 'Bahagian A', instruction: 'Answer all questions.', marks: 40, questions: questions([1, 2, 3, 4], [4, 3, 3]) },
      { id: 'B', title: 'Bahagian B', instruction: 'Answer three questions only.', marks: 60, choose: 3, questions: questions([5, 6, 7, 8, 9], [6, 6, 8]) },
    ],
  }
}

test('a Paper 2 question paper keeps each number, part and mark', () => {
  const lines = [
    'SULIT 14 1249/2',
    'BA HAGIAN A',
    '[ 40 markah ]',
    'Jawab semua soalan',
    '1 Imperialisme Barat mencetuskan gerakan nasionalisme.',
    'Jelaskan maksud nasionalisme.',
    '( a )',
    '................................................................',
    '[ 3 markah ]',
    '( b ) Bagaimanakah gerakan itu mencetuskan idea radikal?',
    '...............................................................',
    '[ 4 markah ]',
    '2 Soalan dua.',
    '( a ) Jelaskan dua perkara. [ 4 markah ]',
    '3 Soalan tiga.',
    '( a ) Jelaskan tiga perkara. [ 4 markah ]',
    '4 Soalan empat.',
    '( a ) Jelaskan empat perkara. [ 4 markah ]',
    'Bahagian B',
    '[ 60 markah ]',
    'Jawab tiga soalan sahaja.',
    '5 Persekutuan Tanah Melayu 1948 diperkenalkan.',
    '( a ) Jelaskan latar belakangnya. [ 4 markah ]',
    '( b ) Terangkan kepentingannya. [ 8 markah ]',
    '( c ) Baca petikan di bawah. [ 8 markah ]',
    'KERTAS SOALAN TAMAT',
    '7 Tidak dibaca kerana selepas tamat',
  ]
  const questions = parseQuestionPaper(lines)
  assert.deepEqual(questions.map((question) => question.n), [1, 2, 3, 4, 5])
  assert.equal(questions[0].section, 'A')
  const five = questions.find((question) => question.n === 5)
  assert.equal(five.section, 'B')
  assert.deepEqual(questions[0].parts.map((part) => part.label), ['1 (a)', '1 (b)'])
  assert.deepEqual(questions[0].parts.map((part) => part.marks), [3, 4])
  assert.equal(questions[0].parts[0].prompt, 'Jelaskan maksud nasionalisme.')
  assert.equal(questions[0].stimulus, 'Imperialisme Barat mencetuskan gerakan nasionalisme.')
  assert.deepEqual(five.parts.map((part) => part.marks), [4, 8, 8])
})

test('a scheme block keeps its marking points, wrapped rows and its note', () => {
  const lines = [
    'KERTAS 1',
    '1 D 2 C',
    'KERTAS 2',
    'Soalan Perincian Markah',
    '1 Imperialisme Barat mencetuskan gerakan nasionalisme.',
    '(a) Jelaskan maksud nasionalisme.',
    'F1 Perasaan cinta yang mendalam terhadap bangsa 1',
    'dan negara',
    'F2 Semangat kebangsaan 1',
    '[Mana - mana 2 x 1 m] [2 m]',
    '(b) Huraikan faktor tersebut.',
    'F1 Faktor pertama 1',
    'Mana - mana jawapan munasabah [4 m]',
  ]
  const prompts = new Map([['1a', 'Jelaskan maksud nasionalisme.']])
  const scheme = parseScheme(lines, prompts)
  assert.deepEqual(scheme.get('1a').points, [
    'F1 Perasaan cinta yang mendalam terhadap bangsa dan negara',
    'F2 Semangat kebangsaan',
  ])
  assert.equal(scheme.get('1a').note, '[Mana - mana 2 x 1 m]')
  assert.deepEqual(scheme.get('1a').schemeMarks, [2])
  assert.deepEqual(scheme.get('1b').points, ['F1 Faktor pertama'])
  assert.equal(scheme.get('1b').note, 'Mana - mana jawapan munasabah')
})

test('a complete Paper 2 passes the number, mark, part and note checks', () => {
  const result = checkPaper2(paper())
  assert.equal(result.ok, true, result.errors.join('; '))
  assert.equal(result.counts.questions, 9)
  assert.equal(result.counts.parts, 27)
  assert.equal(result.counts.schemePoints, 27)
  // No word-bank answer exists in a scheme, so every part is flagged, not guessed.
  assert.equal(result.counts.answers, 0)
  assert.equal(result.flags.length, 27)
})

test('a part with no answers is a written part, not a blank', () => {
  assert.equal(hasWordBank({ text: '', answers: [] }), false)
  assert.equal(hasWordBank({ text: 'Satu {{1}}.', answers: [] }), false)
  assert.equal(hasWordBank({ text: 'Satu.', answers: ['jawapan'] }), false)
  assert.equal(hasWordBank({ text: 'Satu {{1}}.', answers: ['jawapan'] }), true)
})

test('every part of the converted Serian paper is a written part', () => {
  const data = JSON.parse(
    readFileSync(new URL('./sejarah-sarawak-serian-2024.paper2.json', import.meta.url), 'utf8'),
  )
  const parts = data.sections.flatMap((section) => section.questions).flatMap((q) => q.parts)
  assert.ok(parts.every((part) => hasWordBank(part) === false))
})

test('a part with no mark is an error, never a filled-in value', () => {
  const data = paper()
  data.sections[0].questions[0].parts[0].marks = null
  const result = checkPaper2(data)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some((error) => /1a has no mark value/.test(error)))
})

test('a part whose letter was lost is an error', () => {
  const data = paper()
  data.sections[0].questions[1].parts[1].label = '2 (d)'
  const result = checkPaper2(data)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some((error) => /bad label/.test(error)))
})

test('a part with no marking point is an error', () => {
  const data = paper()
  data.sections[1].questions[0].parts[2].scheme = []
  const result = checkPaper2(data)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some((error) => /5c has no marking point/.test(error)))
})

test('a question number that does not follow on is an error', () => {
  const data = paper()
  data.sections[1].questions[0].n = 6
  const result = checkPaper2(data)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some((error) => /must hold questions 5, 6, 7, 8, 9/.test(error)))
})

test('Bahagian B is three questions of 20 marks, not five added together', () => {
  const data = paper()
  data.sections[1].questions[0].parts[0].marks = 8
  const result = checkPaper2(data)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some((error) => /average/.test(error)))
})

test('the converted Serian paper holds all nine questions and their marks', () => {
  const data = JSON.parse(
    readFileSync(new URL('./sejarah-sarawak-serian-2024.paper2.json', import.meta.url), 'utf8'),
  )
  const result = checkPaper2(data)
  assert.equal(result.ok, true, result.errors.join('; '))
  const [a, b] = data.sections
  assert.deepEqual(a.questions.map((question) => question.n), [1, 2, 3, 4])
  assert.deepEqual(b.questions.map((question) => question.n), [5, 6, 7, 8, 9])
  assert.equal(a.questions.flatMap((q) => q.parts).reduce((sum, part) => sum + part.marks, 0), 40)
  assert.equal(b.choose, 3)
  assert.ok(b.questions.every((q) => q.parts.reduce((sum, part) => sum + part.marks, 0) === 20))
  assert.ok(
    data.sections
      .flatMap((section) => section.questions)
      .flatMap((question) => question.parts)
      .every((part) => part.scheme.length > 0 && part.schemeNote),
  )
})

test('the built paper has the app shape and keeps every marking point', () => {
  const questions = [
    {
      n: 1,
      section: 'A',
      stimulus: 'Stimulus',
      parts: [{ id: '1a', label: '1 (a)', prompt: 'Soalan', marks: 2, subs: [] }],
    },
  ]
  const scheme = new Map([
    ['1a', { id: '1a', points: ['F1 Satu', 'F2 Dua'], note: '[Mana-mana 2 x 1m]', schemeMarks: [2] }],
  ])
  const built = buildPaper2({ id: 'x', questions, scheme })
  const part = built.sections[0].questions[0].parts[0]
  assert.deepEqual(Object.keys(part), ['id', 'label', 'prompt', 'marks', 'text', 'answers', 'bank', 'scheme', 'schemeNote'])
  assert.deepEqual(part.scheme, ['F1 Satu', 'F2 Dua'])
  assert.equal(part.schemeNote, '[Mana-mana 2 x 1m]')
  assert.deepEqual(part.answers, [])
  assert.equal(part.text, '')
})
