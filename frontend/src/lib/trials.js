import { useEffect, useState } from 'react'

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

export function saveDraft(trialId, paperId, draft) {
  const all = readAll()
  const existing = all?.[trialId]?.[paperId] || {}
  all[trialId] = all[trialId] || {}
  all[trialId][paperId] = {
    ...existing,
    draft,
    updatedAt: new Date().toISOString(),
  }
  writeAll(all)
}

export function finishAttempt(trialId, paperId, percentage, draft) {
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
  return best
}

export function resetAttempt(trialId, paperId) {
  const all = readAll()
  const existing = all?.[trialId]?.[paperId]
  if (!existing) return
  all[trialId][paperId] = { ...existing, draft: null, updatedAt: new Date().toISOString() }
  writeAll(all)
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

export function isPartFilled(part, values) {
  return blankValues(part, values).every((value) => typeof value === 'string' && value.length > 0)
}

export function partScore(part, values) {
  return part.answers.reduce((total, answer, index) => {
    return total + (normalizeAnswer(values?.[index]) === normalizeAnswer(answer) ? 1 : 0)
  }, 0)
}

export function shuffleWithSeed(list, seed) {
  const result = [...list]
  let state = hash(seed) || 1
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const swap = state % (index + 1)
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  return result
}

function hash(value) {
  let result = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index)
    result = Math.imul(result, 16777619)
  }
  return result >>> 0
}
