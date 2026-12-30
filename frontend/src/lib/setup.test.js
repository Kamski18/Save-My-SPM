import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanSetup, firstPlan, hasSavedStudy } from './setup.js'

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
  assert.deepEqual(cleanSetup(null), { done: false, subjects: [], form: '' })
  assert.deepEqual(cleanSetup({ done: 1, subjects: ['Physics', 'Physics', 3], form: 'form-9' }), { done: true, subjects: ['Physics'], form: '' })
})

const chapter = (name, practice = true) => ({ to: `/subject/${name}/c1`, practice: practice ? `/subject/${name}/c1?tab=quiz` : null, title: `${name} 1` })

test('the first plan reads, practises and ends on a past paper', () => {
  const plan = firstPlan({
    subjects: ['Physics', 'Biology', 'Chemistry'],
    chapters: { Physics: [chapter('physics')], Biology: [chapter('biology')], Chemistry: [chapter('chemistry')] },
    papers: { Physics: [{ to: '/trials/p/paper/paper-1', title: 'Kedah' }], Chemistry: [{ to: '/trials/c/paper/paper-1', title: 'Johor' }] },
    today: '2026-12-30',
    practiseTitle: (title) => `Practise ${title}`,
  })
  assert.deepEqual(
    plan.map((item) => [item.due, item.title]),
    [
      ['2026-12-30', 'physics 1'],
      ['2026-12-31', 'Practise physics 1'],
      ['2026-12-31', 'biology 1'],
      ['2027-01-01', 'Practise biology 1'],
      // From the subject that got no chapter yet.
      ['2027-01-02', 'Johor'],
    ],
  )
})

test('subjects without questions or without notes still get something to do today', () => {
  const moral = firstPlan({ subjects: ['Moral Education'], chapters: { 'Moral Education': [chapter('moral', false)] }, today: '2026-12-30' })
  assert.deepEqual(moral.map((item) => item.due), ['2026-12-30'])
  const paperOnly = firstPlan({ subjects: ['English'], papers: { English: [{ to: '/trials/e/paper/paper-1', title: 'Johor' }] }, today: '2026-12-30' })
  assert.deepEqual(paperOnly, [{ to: '/trials/e/paper/paper-1', title: 'Johor', subject: 'English', due: '2026-12-30' }])
  assert.deepEqual(firstPlan({ today: '2026-12-30' }), [])
})
