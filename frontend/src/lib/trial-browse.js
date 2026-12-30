import { TRIALS, nextPaperAfter, trialMatches, trialPlace, trialSet } from '../content/trials/index.js'
import { paperProgress } from './trials.js'

// Finding a paper: the filters, what is half-finished and what to try next.
// Pure, and worked out only from the papers and the progress saved on this device.

export const NO_FILTERS = { q: '', year: '', state: '', paper: '', todo: false }

const recordOf = (records, trial, paper) => records?.[trial.id]?.[paper.id]

// Exam groups such as SBP and MRSM have no state, so they stand as their own.
export const regionOf = (trial) => trial.state || trialPlace(trial)

// What tells two sets of one state apart: the district or school, then the set.
export function detailOf(trial) {
  const place = trialPlace(trial)
  return [place !== regionOf(trial) && place, trialSet(trial)].filter(Boolean).join(', ')
}

export const paperNumber = (paper) => paper.id.replace(/\D+/g, '')

// What each filter can be set to, from the papers themselves, so no choice is
// ever empty by itself.
export function filterChoices(trials) {
  const unique = (values) => [...new Set(values)]
  return {
    years: unique(trials.map((trial) => String(trial.year))).sort((a, b) => b - a),
    states: unique(trials.map(regionOf)).sort((a, b) => a.localeCompare(b)),
    papers: unique(trials.flatMap((trial) => trial.papers.map(paperNumber))).sort(),
  }
}

export function readFilters(params) {
  return {
    q: params.get('q') || '',
    year: params.get('year') || '',
    state: params.get('state') || '',
    paper: params.get('paper') || '',
    todo: params.get('todo') === '1',
  }
}

// The address keeps only the filters that are set, next to whatever else it held.
export function writeFilters(params, filters) {
  const next = new URLSearchParams(params)
  for (const key of ['q', 'year', 'state', 'paper']) {
    if (filters[key]) next.set(key, filters[key])
    else next.delete(key)
  }
  if (filters.todo) next.set('todo', '1')
  else next.delete('todo')
  return next
}

export const isFiltered = (filters) => Boolean(filters.q.trim() || filters.year || filters.state || filters.paper || filters.todo)

// How one paper stands: new, going (answers saved, not handed in) or done.
// A retake in progress shows as going; its best score is still there.
export function paperStatus(record, paper) {
  const draft = record?.draft
  const { percent, finished } = paperProgress(record, paper)
  const done = record?.progress?.done ?? Object.keys(draft?.answers || {}).length
  const total = record?.progress?.total || paper?.count || 0
  const best = record?.best ?? null
  if (draft && !draft.finished && done > 0) return { state: 'going', done, total, best }
  if (finished) return { state: 'done', percent, best }
  return { state: 'new', best: null }
}

// The sets that match, each with only its matching papers.
export function filterPapers(trials, filters, records) {
  return trials
    .filter(
      (trial) =>
        (!filters.year || String(trial.year) === filters.year) &&
        (!filters.state || regionOf(trial) === filters.state) &&
        trialMatches(trial, filters.q),
    )
    .map((trial) => ({
      trial,
      papers: trial.papers.filter(
        (paper) =>
          (!filters.paper || paperNumber(paper) === filters.paper) &&
          !(filters.todo && paperStatus(recordOf(records, trial, paper), paper).state === 'done'),
      ),
    }))
    .filter((set) => set.papers.length > 0)
}

export const countPapers = (sets) => sets.reduce((total, set) => total + set.papers.length, 0)

export function countDone(sets, records) {
  return sets.reduce(
    (total, { trial, papers }) =>
      total + papers.filter((paper) => paperProgress(recordOf(records, trial, paper), paper).finished).length,
    0,
  )
}

// Newest year first, then by state, so every Johor district sits together.
export function setsByYear(sets) {
  const years = new Map()
  for (const set of sets) {
    if (!years.has(set.trial.year)) years.set(set.trial.year, [])
    years.get(set.trial.year).push(set)
  }
  const label = ({ trial }) => `${regionOf(trial)} ${detailOf(trial)}`
  return [...years]
    .sort(([a], [b]) => b - a)
    .map(([year, list]) => ({ year, sets: list.sort((a, b) => label(a).localeCompare(label(b))) }))
}

// Papers with answers saved but not handed in, the last touched first.
export function unfinishedPapers(records, trials = TRIALS) {
  return trials
    .flatMap((trial) =>
      trial.papers.map((paper) => {
        const record = recordOf(records, trial, paper)
        return { trial, paper, at: record?.updatedAt || '', ...paperStatus(record, paper) }
      }),
    )
    .filter((item) => item.state === 'going')
    .sort((a, b) => b.at.localeCompare(a.at))
}

// The next paper of the same subject that is neither finished nor under way,
// going round to the start of the shelf. Null once the subject is finished.
export function nextNewPaper(trialId, paperId, records) {
  const start = TRIALS.find((trial) => trial.id === trialId)
  if (!start) return null
  const first = TRIALS.find((trial) => trial.subject === start.subject)
  const isNew = ({ trial, paper }) => paperStatus(recordOf(records, trial, paper), paper).state === 'new'
  const isStart = ({ trial, paper }) => trial.id === trialId && paper.id === paperId

  let item = nextPaperAfter(trialId, paperId)
  while (item && !isNew(item)) item = nextPaperAfter(item.trial.id, item.paper.id)
  if (item) return item
  item = { trial: first, paper: first.papers[0] }
  while (item && !isStart(item) && !isNew(item)) item = nextPaperAfter(item.trial.id, item.paper.id)
  return item && !isStart(item) ? item : null
}

// What to try after the paper finished most recently. Nothing finished yet
// means nothing to go on, so nothing is suggested.
export function suggestNext(records) {
  const last = TRIALS.flatMap((trial) =>
    trial.papers.map((paper) => ({ trial, paper, record: recordOf(records, trial, paper) })),
  )
    .filter(({ record, paper }) => paperStatus(record, paper).state === 'done')
    .sort((a, b) => (b.record.updatedAt || '').localeCompare(a.record.updatedAt || ''))[0]
  return last ? nextNewPaper(last.trial.id, last.paper.id, records) : null
}
