import { useEffect, useRef, useState } from 'react'
import { finishPlanned } from './plan.js'
import { markStudied } from './streak.js'

// Trial progress lives beside bookmarks and the theme: small, device-local and
// never sent anywhere. The best score is kept when a paper is retaken; the draft
// is kept so a half-finished paper survives a refresh.
const KEY = 'sms-trials-v1'
const EVENT = 'sms-trials-changed'

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function readAll() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}')
    // Anything damaged is left out, so one bad entry never stops a paper.
    return isObject(value) ? Object.fromEntries(Object.entries(value).filter(([, papers]) => isObject(papers))) : {}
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

// The same paper open in another tab. `follow` is given the record each time that
// tab changes it, so the tab left behind never saves its older answers over the
// newer ones. Returns `note`, to be called after this tab's own saves: a save
// that failed leaves an older record, which must not replace what is on screen.
export function useOtherTab(trialId, paperId, follow) {
  const known = useRef(undefined)
  const latest = useRef(follow)
  latest.current = follow
  const stamp = () => getPaperRecord(trialId, paperId)?.updatedAt || null
  const note = useRef(() => {
    known.current = stamp()
  })
  if (known.current === undefined) note.current()

  useEffect(() => {
    const look = () => {
      const record = getPaperRecord(trialId, paperId)
      if ((record?.updatedAt || null) === known.current) return
      known.current = record?.updatedAt || null
      latest.current(record)
    }
    const shown = () => document.visibilityState === 'visible' && look()
    window.addEventListener('storage', look)
    // A phone puts a background tab to sleep, and it then misses the changes.
    window.addEventListener('pageshow', shown)
    document.addEventListener('visibilitychange', shown)
    return () => {
      window.removeEventListener('storage', look)
      window.removeEventListener('pageshow', shown)
      document.removeEventListener('visibilitychange', shown)
    }
  }, [trialId, paperId])
  return note.current
}

export const sameDraft = (one, two) => JSON.stringify(one) === JSON.stringify(two)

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

// A small note on the draft already saved, without counting as new work.
export function keepDraft(trialId, paperId, fields) {
  const all = readAll()
  const record = all?.[trialId]?.[paperId]
  if (!record?.draft) return
  record.draft = { ...record.draft, ...fields }
  writeAll(all)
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

// Whether a picked option earns the mark. A few papers print the same words
// under two letters; whichever one the key names, both say the right thing. Not
// so when the options are drawn: there the difference is in the picture.
export function isRightChoice(question, index) {
  if (index == null || !hasAnswerKey(question)) return false
  if (index === question.answer) return true
  // The official scheme accepts more than one letter for a few questions.
  if (question.alsoRight?.includes(index)) return true
  if (question.optionFigure) return false
  const words = (position) => String(question.choices?.[position] ?? '').replace(/\s+/g, ' ').trim()
  return words(index) !== '' && words(index) === words(question.answer)
}

// A written answer counts as answered once it has a word in it.
export function isQuestionAnswered(question, value) {
  if (isFillQuestion(question)) return typeof value === 'string' && value.trim().length > 0
  return value != null
}

// Which chips of a word bank are used up. A model answer can need a word twice
// while its bank prints it once, so the last chip of a word stays until every
// blank that needs it could be filled.
export function usedChips(part, bank, values) {
  const count = (list, word) => list.filter((item) => item === word).length
  const placed = blankValues(part, values)
  return bank.map((word, index) => {
    const nth = count(bank.slice(0, index), word) + 1
    const last = nth === count(bank, word)
    const uses = last ? Math.max(nth, count(part.answers, word)) : nth
    return count(placed, word) >= uses
  })
}

export function isPartFilled(part, values) {
  return blankValues(part, values).every((value) => typeof value === 'string' && value.length > 0)
}

// One mark a blank, except in the few parts worth more marks than they have
// blanks: there the blanks share the marks, so all of them right is full marks.
export function partScore(part, values) {
  const right = part.answers.filter((answer, index) => normalizeAnswer(values?.[index]) === normalizeAnswer(answer)).length
  return Math.round((right * (part.marks ?? part.answers.length)) / part.answers.length)
}

export { shuffleWithSeed } from './shuffle.js'
