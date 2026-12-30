import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isSubject, subjectId, subjectName } from './subject-name.js'

test('a subject is the same one in either language', () => {
  assert.equal(subjectId('sejarah'), 'History')
  assert.equal(subjectId('Maths'), 'Mathematics')
  assert.equal(subjectName('Geography', 'ms'), 'Geografi')
  assert.equal(subjectName('Maths', 'ms'), 'Matematik')
  assert.equal(subjectName('Malay', 'ms'), 'Bahasa Melayu')
})

test('anything that is not a subject is kept as written', () => {
  assert.equal(subjectId(' Scouts '), 'Scouts')
  assert.equal(subjectName('Scouts', 'ms'), 'Scouts')
  assert.equal(isSubject('Scouts'), false)
})
