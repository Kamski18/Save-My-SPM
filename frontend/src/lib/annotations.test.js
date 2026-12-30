import { test } from 'node:test'
import assert from 'node:assert/strict'
import { darkTint, findOccurrence, highlightId, occurrenceOf } from './annotations.js'

const NOTE = 'Ammeter reads the current. The current is 2 A. Current again.'

test('findOccurrence returns the nth match', () => {
  assert.equal(findOccurrence(NOTE, 'current', 0), NOTE.indexOf('current'))
  // Two lowercase matches only ('Current' is a different string).
  assert.equal(findOccurrence(NOTE, 'current', 1), NOTE.lastIndexOf('current'))
  assert.equal(findOccurrence(NOTE, 'current', 2), -1)
  assert.equal(findOccurrence(NOTE, 'not in the note', 0), -1)
})

test('occurrenceOf counts the matches that start before the selection', () => {
  const at = NOTE.indexOf('2 A')
  assert.equal(occurrenceOf(NOTE, 'current', at), 2)
  // 'Ammeter' occurs once, before the selection, so the selection is past it.
  assert.equal(occurrenceOf(NOTE, 'Ammeter', at), 1)
  assert.equal(occurrenceOf(NOTE, 'Ammeter', NOTE.indexOf('Ammeter')), 0)
})

test('occurrenceOf and findOccurrence agree, so a stored highlight re-anchors', () => {
  const text = 'The current is 2 A'
  const at = NOTE.indexOf(text)
  const occurrence = occurrenceOf(NOTE, text, at)
  assert.equal(findOccurrence(NOTE, text, occurrence), at)
})

const luminance = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

test('darkTint keeps any pick visible on navy without breaking text contrast', () => {
  const paper = 0.8 // the dark theme's body text
  for (const pick of ['#f6e3b4', '#2f5fdd', '#e4002b', '#ffffff', '#000000', '#808080']) {
    const tint = darkTint(pick)
    assert.match(tint, /^#[0-9a-f]{6}$/)
    assert.ok(luminance(tint) > 0.07, `${pick} -> ${tint} is too dark to see on navy`)
    assert.ok((paper + 0.05) / (luminance(tint) + 0.05) >= 4.5, `${pick} -> ${tint} is too bright for body text`)
  }
  // A coloured pick keeps its hue family rather than turning grey.
  assert.notEqual(darkTint('#2f5fdd'), darkTint('#e4002b'))
})

test('highlightId is stable for the same range and changes with the occurrence', () => {
  const base = { topic: 3, text: 'current', occurrence: 1 }
  assert.equal(highlightId(base), highlightId({ ...base }))
  assert.notEqual(highlightId(base), highlightId({ ...base, occurrence: 2 }))
  assert.notEqual(highlightId(base), highlightId({ ...base, topic: 4 }))
  assert.notEqual(highlightId({ ...base, subject: 'physics' }), highlightId({ ...base, subject: 'biology' }))
})
