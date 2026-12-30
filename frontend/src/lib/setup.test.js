import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanSetup, hasSavedStudy } from './setup.js'

const from = (store) => (key) => store[key] ?? null

test('a visitor with only the sample to-dos and an opened chapter is still new', () => {
  assert.equal(
    hasSavedStudy(
      from({
        'sms-landing-todos': [{ id: 'seed-chemistry-moles', label: 'Chemistry moles', done: true }],
        'sms-last-chapter': { subject: 'physics', chapter: 'x' },
        'sms-trials-v1': { a: { 'paper-1': { draft: { answers: {} }, progress: { done: 0, total: 40 } } } },
        'sms-assignments': [],
      }),
    ),
    false,
  )
})

test('anything of their own means they are never asked', () => {
  for (const store of [
    { 'sms-assignments': [{ title: 'Essay' }] },
    { 'sms-deadlines': [{ title: 'Trial', date: '2027-08-01' }] },
    { 'sms-exam-date': '2027-12-01' },
    { 'sms-note-progress': { 'physics/daya': { topics: ['1'] } } },
    { 'sms-trials-v1': { a: { 'paper-1': { best: 60 } } } },
    { 'sms-trials-v1': { a: { 'paper-1': { progress: { done: 3, total: 40 } } } } },
    { 'sms-landing-todos': [{ id: 'todo-1', label: 'Buy a compass' }] },
  ]) {
    assert.equal(hasSavedStudy(from(store)), true, JSON.stringify(store))
  }
})

test('stored answers are cleaned', () => {
  assert.deepEqual(cleanSetup(null), { done: false, subjects: [], form: '', goal: '' })
  assert.deepEqual(cleanSetup({ done: 1, subjects: ['Physics', 'Physics', 3], form: 'form-9', goal: 'win' }), { done: true, subjects: ['Physics'], form: '', goal: '' })
})
