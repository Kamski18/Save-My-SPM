import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preprocessMarkdown } from './markdown-processing.js'

test('a lone numbered answer is escaped instead of becoming an empty list', () => {
  assert.equal(preprocessMarkdown('180.'), '180\\.')
  assert.equal(preprocessMarkdown('342. '), '342\\.')
})

test('real ordered lists and decimals keep their dots', () => {
  assert.equal(preprocessMarkdown('1. First step'), '1. First step')
  assert.equal(preprocessMarkdown('1.204 x 10^23 atoms.'), '1.204 x 10^23 atoms.')
})
