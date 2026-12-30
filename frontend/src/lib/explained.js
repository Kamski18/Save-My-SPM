import { getTrial, getTrialPaper } from '../content/trials/index.js'
import { subjectId } from './subject-name.js'

// Every question students have explained, for the Community page. An explanation
// is stored under "trial/<set>/<paper>/<index>" or "community/<upload>/<index>".

export function placeOfKey(key) {
  const parts = String(key || '').split('/')
  const index = Number(parts.at(-1))
  if (!/^\d+$/.test(parts.at(-1))) return null
  if (parts[0] === 'trial' && parts.length === 4) {
    if (!getTrialPaper(parts[1], parts[2])) return null
    return { setKey: parts.slice(0, 3).join('/'), index, subject: subjectId(getTrial(parts[1]).subject), upload: '' }
  }
  if (parts[0] === 'community' && parts.length === 3) return { setKey: parts.slice(0, 2).join('/'), index, subject: '', upload: parts[1] }
  return null
}

export const uploadsIn = (rows) => [...new Set(rows.map((row) => placeOfKey(row.question_key)?.upload).filter(Boolean))]

// The same order as in a thread: most liked, then first written.
export const bestFirst = (rows) =>
  [...rows].sort((a, b) => (b.likes || 0) - (a.likes || 0) || new Date(a.created_at) - new Date(b.created_at))

// One entry per question, newest or most helpful first. `uploads` holds the
// approved uploads by id: { subject, ... }, the subject in English. A question
// that is no longer on the site is left out, and so is anyone the reader muted.
export function explainedQuestions(rows, { order = 'new', uploads = {}, muted = new Set() } = {}) {
  const byKey = new Map()
  for (const row of new Map(rows.map((item) => [item.id, item])).values()) {
    if (muted.has(row.author)) continue
    const place = placeOfKey(row.question_key)
    if (!place || (place.upload && !uploads[place.upload])) continue
    const entry = byKey.get(row.question_key) || { key: row.question_key, ...place, subject: place.subject || uploads[place.upload].subject, likes: 0, newest: 0 }
    entry.likes = Math.max(entry.likes, row.likes || 0)
    entry.newest = Math.max(entry.newest, new Date(row.created_at).getTime())
    byKey.set(row.question_key, entry)
  }
  return [...byKey.values()].sort((a, b) => (order === 'top' ? b.likes - a.likes : 0) || b.newest - a.newest)
}

// Subjects with something explained, the most explained first.
export function explainedSubjects(entries) {
  const counts = new Map()
  for (const { subject } of entries) counts.set(subject, (counts.get(subject) || 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([subject]) => subject)
}
