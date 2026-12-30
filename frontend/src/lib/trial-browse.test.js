import test from 'node:test'
import assert from 'node:assert/strict'
import { TRIALS, getTrial } from '../content/trials/index.js'
import {
  NO_FILTERS,
  countDone,
  countPapers,
  detailOf,
  filterChoices,
  filterPapers,
  nextNewPaper,
  paperStatus,
  readFilters,
  regionOf,
  setsByYear,
  suggestNext,
  unfinishedPapers,
  writeFilters,
} from './trial-browse.js'

const HISTORY = TRIALS.filter((trial) => trial.subject === 'Sejarah')
const done = (at, best = 70) => ({ best, updatedAt: at, draft: { finished: true } })
const going = (at, count = 5) => ({ updatedAt: at, draft: { answers: {}, finished: false }, progress: { done: count, total: 40 } })

test('filters go into the address and come back out, next to what was there', () => {
  const filters = { q: 'kedah', year: '2026', state: 'Kedah', paper: '1', todo: true }
  const params = writeFilters(new URLSearchParams('subject=History&view=topic'), filters)
  assert.equal(params.get('subject'), 'History')
  assert.equal(params.get('view'), 'topic')
  assert.deepEqual(readFilters(params), filters)
  assert.equal(writeFilters(params, NO_FILTERS).toString(), 'subject=History&view=topic')
})

test('no filter keeps every paper', () => {
  const papers = TRIALS.reduce((total, trial) => total + trial.papers.length, 0)
  assert.equal(countPapers(filterPapers(TRIALS, NO_FILTERS, {})), papers)
})

test('a filter keeps only matching papers, not whole sets', () => {
  const found = filterPapers(HISTORY, { ...NO_FILTERS, year: '2026', paper: '2' }, {})
  assert.ok(found.length > 0)
  assert.ok(found.every(({ trial, papers }) => trial.year === 2026 && papers.length === 1 && papers[0].id === 'paper-2'))
})

test('the state filter takes every district of the state', () => {
  const found = filterPapers(HISTORY, { ...NO_FILTERS, state: 'Johor', year: '2026' }, {})
  assert.ok(new Set(found.map(({ trial }) => trial.district)).size > 1)
  assert.ok(found.every(({ trial }) => trial.state === 'Johor'))
})

test('not done leaves out finished papers and keeps half-finished ones', () => {
  const id = 'sejarah-kedah-2026'
  const records = { [id]: { 'paper-1': done('2026-01-01'), 'paper-2': going('2026-01-02') } }
  const set = filterPapers([getTrial(id)], { ...NO_FILTERS, todo: true }, records)[0]
  assert.deepEqual(set.papers.map((paper) => paper.id), ['paper-2'])
  assert.equal(countDone(filterPapers([getTrial(id)], NO_FILTERS, records), records), 1)
})

test('every choice offered leads to at least one paper', () => {
  const { years, states, papers } = filterChoices(TRIALS)
  for (const year of years) assert.ok(filterPapers(TRIALS, { ...NO_FILTERS, year }, {}).length, year)
  for (const state of states) assert.ok(filterPapers(TRIALS, { ...NO_FILTERS, state }, {}).length, state)
  assert.deepEqual(papers, ['1', '2'])
})

test('kertas 2 finds the same papers as paper 2', () => {
  const ids = (q) => filterPapers(TRIALS, { ...NO_FILTERS, q }, {}).map(({ trial }) => trial.id)
  assert.deepEqual(ids('kertas 2'), ids('paper 2'))
  assert.deepEqual(ids('sejarah k2'), ids('sejarah paper 2'))
})

test('two rows of one subject and year never read the same', () => {
  const seen = new Set()
  const twins = []
  for (const trial of TRIALS) {
    const key = [trial.subject, trial.year, regionOf(trial), detailOf(trial)].join('|')
    if (seen.has(key)) twins.push(key)
    seen.add(key)
  }
  assert.deepEqual(twins, [])
})

test('years run newest first with each state together', () => {
  const [first, second] = setsByYear(filterPapers(HISTORY, NO_FILTERS, {}))
  assert.ok(first.year > second.year)
  const regions = first.sets.map(({ trial }) => regionOf(trial))
  assert.deepEqual(regions, [...regions].sort((a, b) => a.localeCompare(b)))
})

test('a paper is new, going or done, and a retake is going again', () => {
  const paper = getTrial('sejarah-kedah-2026').papers[0]
  assert.equal(paperStatus(undefined, paper).state, 'new')
  assert.equal(paperStatus({ draft: { answers: {}, finished: false }, progress: { done: 0, total: 40 } }, paper).state, 'new')
  assert.deepEqual(paperStatus(going('x'), paper), { state: 'going', done: 5, total: 40, best: null })
  assert.equal(paperStatus({ ...going('x'), best: 60 }, paper).state, 'going')
  assert.equal(paperStatus(done('x', 0), paper).best, 0)
  // Drafts from before progress was saved count their answers.
  assert.equal(paperStatus({ draft: { answers: { 0: 1, 1: 2 } } }, paper).done, 2)
})

test('continue lists half-finished papers, last touched first', () => {
  const records = {
    'fizik-kedah-2026': { 'paper-1': going('2026-02-01') },
    'biologi-kedah-2026': { 'paper-1': going('2026-03-01') },
    'biologi-perak-2026': { 'paper-1': done('2026-04-01') },
  }
  assert.deepEqual(unfinishedPapers(records).map(({ trial }) => trial.id), ['biologi-kedah-2026', 'fizik-kedah-2026'])
})

test('try next needs a finished paper and stays in its subject', () => {
  assert.equal(suggestNext({}), null)
  const next = suggestNext({ 'fizik-kedah-2026': { 'paper-1': done('2026-02-01') } })
  assert.equal(next.trial.subject, 'Fizik')
  assert.notEqual(next.trial.id, 'fizik-kedah-2026')
})

test('the next paper skips what is done, goes round, and ends when all is done', () => {
  const physics = TRIALS.filter((trial) => trial.subject === 'Fizik')
  const all = (skip) => Object.fromEntries(physics.filter((trial) => trial !== skip).map((trial) => [trial.id, { 'paper-1': done('x') }]))
  const last = physics.at(-1)
  assert.equal(nextNewPaper(last.id, 'paper-1', all(physics[2])).trial.id, physics[2].id)
  assert.equal(nextNewPaper(last.id, 'paper-1', all()), null)
  assert.equal(nextNewPaper('nope', 'paper-1', {}), null)
})
