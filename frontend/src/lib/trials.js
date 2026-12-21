import { useEffect, useState } from 'react'
import { finishPlanned } from './plan.js'
import { markStudied } from './streak.js'

// Trial progress lives beside bookmarks and the theme: small, device-local and
// never sent anywhere. The best score is kept when a paper is retaken; the draft
// is kept so a half-finished paper survives a refresh.
const KEY = 'sms-trials-v1'
const EVENT = 'sms-trials-changed'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function writeAll(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
    window.dispatchEvent(new Event(EVENT))
  } catch {
    // A full or blocked storage should never break the paper.
  }
}

export function paperPath(trialId, paperId) {
  return `/trials/${trialId}/paper/${paperId}`
}

export function getPaperRecord(trialId, paperId) {
  return readAll()?.[trialId]?.[paperId] || null
}

export function useTrialRecords() {
  const [records, setRecords] = useState(readAll)

  useEffect(() => {
    const sync = () => setRecords(readAll())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return records
}

// `progress` is { done, total }, so other pages can show how far a paper has
// got without downloading it.
export function saveDraft(trialId, paperId, draft, progress = null) {
  const all = readAll()
  const existing = all?.[trialId]?.[paperId] || {}
  // Opening a paper saves a draft too; only a newly answered question counts.
  if (progress && progress.done > (existing.progress?.done || 0)) markStudied()
  all[trialId] = all[trialId] || {}
  all[trialId][paperId] = {
    ...existing,
    draft,
    ...(progress ? { progress } : {}),
    updatedAt: new Date().toISOString(),
  }
  writeAll(all)
  if (draft?.finished) finishPlanned(paperPath(trialId, paperId))
}

export function finishAttempt(trialId, paperId, percentage, draft) {
  markStudied()
  const all = readAll()
  const existing = all?.[trialId]?.[paperId] || {}
  const best = Math.max(existing.best ?? 0, percentage)
  all[trialId] = all[trialId] || {}
  all[trialId][paperId] = {
    ...existing,
    best,
    last: percentage,
    attempts: (existing.attempts ?? 0) + 1,
    draft: { ...draft, finished: true },
    updatedAt: new Date().toISOString(),
  }
  writeAll(all)
  finishPlanned(paperPath(trialId, paperId))
  return best
}

export function resetAttempt(trialId, paperId) {
  const all = readAll()
  const existing = all?.[trialId]?.[paperId]
  if (!existing) return
  all[trialId][paperId] = { ...existing, draft: null, progress: null, updatedAt: new Date().toISOString() }
  writeAll(all)
}

// How far one paper has got. A scored or handed-in paper stays finished through
// a retake. Drafts saved before progress was stored fall back to counting their
// answers against the paper's question count.
export function paperProgress(record, paper) {
  const draft = record?.draft
  if (record?.best != null || draft?.finished) return { percent: 100, finished: true, started: true }
  const total = record?.progress?.total || paper?.count || 0
  const done = record?.progress?.done ?? Object.keys(draft?.answers || {}).length
  const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
  return { percent, finished: false, started: done > 0 }
}

// A paper duration like "1 hour 15 minutes" in seconds. Zero when unknown.
export function parseDuration(duration) {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return Math.max(0, Math.round(duration))
  }
  const text = String(duration ?? '').toLowerCase()
  const hours = text.match(/(\d+)\s*hour/)
  const minutes = text.match(/(\d+)\s*min/)
  if (!hours && !minutes) return 0
  return (hours ? Number(hours[1]) * 3600 : 0) + (minutes ? Number(minutes[1]) * 60 : 0)
}

// mm:ss under an hour, h:mm:ss above it.
export function formatElapsed(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const pad = (value) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`
}

export function normalizeAnswer(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, '')
    .trim()
}

// A part is one model answer. Values are stored in blank order, so an empty
// slot is a missing word rather than a missing part.
export function blankValues(part, values) {
  return part.answers.map((_, index) => values?.[index] ?? null)
}

// A part is a cloze only when it has both blanks and accepted answers. A
// part with neither is answered in writing and is not scored.
export function hasWordBank(part) {
  return (
    Array.isArray(part.answers) &&
    part.answers.length > 0 &&
    /\{\{\d+\}\}/.test(String(part.text ?? ''))
  )
}

// A one-word written answer, like the summary in an English Paper 1. The paper
// gives the answer and the other words it accepts.
export function isFillQuestion(question) {
  return question?.type === 'fill'
}

// The one rule for one-word marking. Every screen and the score use this.
export function fillIsCorrect(question, value) {
  const accepted = [question?.answer, ...(question?.accept || [])]
    .filter(Boolean)
    .map(normalizeAnswer)
  return accepted.includes(normalizeAnswer(value))
}

// A question can be marked only when the paper gives an answer key. A fill
// answer is keyed by its accepted words; an MCQ by its option index. A null
// answer stays empty on purpose: a missing key is never guessed.
export function hasAnswerKey(question) {
  if (isFillQuestion(question)) {
    return (
      Boolean(normalizeAnswer(question?.answer)) ||
      (Array.isArray(question?.accept) &&
        question.accept.some((value) => normalizeAnswer(value)))
    )
  }
  return Number.isInteger(question?.answer)
}

// A written answer counts as answered once it has a word in it.
export function isQuestionAnswered(question, value) {
  if (isFillQuestion(question)) return typeof value === 'string' && value.trim().length > 0
  return value != null
}

export function isPartFilled(part, values) {
  return blankValues(part, values).every((value) => typeof value === 'string' && value.length > 0)
}

export function partScore(part, values) {
  return part.answers.reduce((total, answer, index) => {
    return total + (normalizeAnswer(values?.[index]) === normalizeAnswer(answer) ? 1 : 0)
  }, 0)
}

export { shuffleWithSeed } from './shuffle.js'
