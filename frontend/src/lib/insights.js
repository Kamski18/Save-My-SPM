import { TRIAL_TOPICS } from '../content/trials/topics.js'
import { MIN_ATTEMPTS } from './scoring.js'

// Deeper reads of the attempt rows for the analysis page: where a student
// struggles, subject by chapter by subtopic, and how each past paper went.
// Rows are one per graded question; every row of one finished set shares a
// created_at, which is how a run is told apart from the next try.

function percentOf(group) {
  return group.total ? Math.round((group.earned / group.total) * 100) : 0
}

function add(group, row) {
  const marks = Number(row.marks) > 0 ? Number(row.marks) : 1
  group.answered += 1
  group.total += marks
  group.earned += row.correct ? marks : 0
}

const empty = (extra) => ({ answered: 0, total: 0, earned: 0, ...extra })

// Only the newest run of each set counts, as on the rest of the page: an old
// bad try should not hide that the student has since improved.
export function latestRuns(rows = []) {
  const newest = new Map()
  for (const row of rows) {
    if (!row.set_key) continue
    const run = row.created_at || ''
    if (!newest.has(row.set_key) || run > newest.get(row.set_key)) newest.set(row.set_key, run)
  }
  return rows.filter((row) => row.set_key && (row.created_at || '') === newest.get(row.set_key))
}

// Which syllabus chapter a trial question tests, from the topical index.
function trialChapter(trialId, paperId, number) {
  const list = paperId === 'paper-2' ? 'paper2' : 'paper1'
  return (TRIAL_TOPICS[trialId] || []).find((topic) => topic[list].includes(number)) || null
}

// Where one answer belongs: subject, chapter and, when known, the subtopic.
export function placeOf(row) {
  const [kind, a, b, c] = String(row.set_key || '').split('/')
  if (kind === 'topic' && a && b) {
    return { subject: a, chapter: b, topic: c || null, label: String(row.topic || '').replace(/^Topic\s+[\d.]+\s*·\s*/, '') }
  }
  if (kind === 'chapter' && a && b) return { subject: a, chapter: b, topic: null }
  if (kind === 'trial' && a && b) {
    const found = trialChapter(a, b, Number(row.question_key) + 1)
    return found?.subjectSlug && found.chapterSlug ? { subject: found.subjectSlug, chapter: found.chapterSlug, topic: null } : null
  }
  return null
}

// Weakest first, but a score from one or two questions goes below the rest:
// it says too little to lead the list.
const thin = (group) => (group.answered < MIN_ATTEMPTS ? 1 : 0)
const byScore = (a, b) => thin(a) - thin(b) || a.percentage - b.percentage || b.answered - a.answered

// Subject, then chapter, then subtopic, weakest first at every level.
export function breakdownOf(rows = []) {
  const subjects = new Map()
  for (const row of latestRuns(rows)) {
    const place = placeOf(row)
    if (!place) continue
    if (!subjects.has(place.subject)) subjects.set(place.subject, empty({ key: place.subject, chapters: new Map() }))
    const subject = subjects.get(place.subject)
    if (!subject.chapters.has(place.chapter)) subject.chapters.set(place.chapter, empty({ key: place.chapter, subject: place.subject, topics: new Map() }))
    const chapter = subject.chapters.get(place.chapter)
    add(subject, row)
    add(chapter, row)
    if (place.topic) {
      if (!chapter.topics.has(place.topic)) chapter.topics.set(place.topic, empty({ key: place.topic, label: place.label }))
      add(chapter.topics.get(place.topic), row)
    }
  }
  const finish = (group) => ({ ...group, percentage: percentOf(group) })
  return [...subjects.values()]
    .map((subject) =>
      finish({
        ...subject,
        chapters: [...subject.chapters.values()]
          .map((chapter) => finish({ ...chapter, topics: [...chapter.topics.values()].map(finish).sort(byScore) }))
          .sort(byScore),
      }),
    )
    .sort(byScore)
}

// Form 4 and Form 5 of a subject are one subject to a student. `nameOf` gives
// the name a subject slug goes by; slugs sharing it are folded together.
export function mergeSubjects(subjects, nameOf) {
  const merged = new Map()
  for (const subject of subjects) {
    const name = nameOf(subject.key)
    const group = merged.get(name) || empty({ key: name, slugs: [], chapters: [] })
    group.slugs.push(subject.key)
    group.answered += subject.answered
    group.total += subject.total
    group.earned += subject.earned
    group.chapters.push(...subject.chapters)
    merged.set(name, group)
  }
  return [...merged.values()]
    .map((group) => ({ ...group, percentage: percentOf(group), chapters: group.chapters.sort(byScore) }))
    .sort(byScore)
}

// Every past paper the student has touched: tries from the account, and the
// best score and draft kept on this device. Newest first.
export function paperTrackerOf(rows = [], records = {}) {
  const papers = new Map()
  const paperOf = (trialId, paperId) => {
    const key = `${trialId}/${paperId}`
    if (!papers.has(key)) papers.set(key, { key, trialId, paperId, runs: new Map(), record: records?.[trialId]?.[paperId] || null })
    return papers.get(key)
  }

  for (const row of rows) {
    const [kind, trialId, paperId] = String(row.set_key || '').split('/')
    if (kind !== 'trial' || !trialId || !paperId) continue
    const paper = paperOf(trialId, paperId)
    const at = row.created_at || ''
    if (!paper.runs.has(at)) paper.runs.set(at, empty({ at, wrong: [], chapters: new Map() }))
    const run = paper.runs.get(at)
    add(run, row)
    const number = Number(row.question_key) + 1
    if (!row.correct) run.wrong.push(number)
    const chapter = trialChapter(trialId, paperId, number)
    if (chapter) {
      if (!run.chapters.has(chapter.id)) run.chapters.set(chapter.id, empty({ key: chapter.id, chapter }))
      add(run.chapters.get(chapter.id), row)
    }
  }
  for (const [trialId, list] of Object.entries(records || {})) {
    for (const paperId of Object.keys(list || {})) paperOf(trialId, paperId)
  }

  return [...papers.values()]
    .map((paper) => {
      const runs = [...paper.runs.values()]
        .sort((a, b) => a.at.localeCompare(b.at))
        .map((run) => ({
          ...run,
          percentage: percentOf(run),
          wrong: run.wrong.sort((a, b) => a - b),
          chapters: [...run.chapters.values()].map((group) => ({ ...group, percentage: percentOf(group) })).sort(byScore),
        }))
      const last = runs.at(-1) || null
      const record = paper.record
      const best = Math.max(record?.best ?? -1, ...runs.map((run) => run.percentage))
      return {
        ...paper,
        runs,
        last,
        best: best >= 0 ? best : null,
        tries: Math.max(runs.length, record?.attempts ?? 0),
        updated: [last?.at, record?.updatedAt].filter(Boolean).sort().at(-1) || '',
      }
    })
    .sort((a, b) => b.updated.localeCompare(a.updated))
}
