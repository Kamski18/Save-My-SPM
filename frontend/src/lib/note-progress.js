import { useEffect, useState } from 'react'
import { finishPlanned } from './plan.js'
import { markStudied } from './streak.js'

// Which topics of a chapter the reader has finished. Kept in this browser like
// the trial records: { "physics/daya-dan-gerakan": { topics: ['1','2'], at } }.
const KEY = 'sms-note-progress'
const EVENT = 'sms-note-progress-changed'

function readAll() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).filter(([, item]) => Array.isArray(item?.topics)))
  } catch {
    return {}
  }
}

// Pure so it can be tested: add or remove one topic, newest activity last.
export function withTopic(all, chapterKey, topicId, read, at = Date.now()) {
  const id = String(topicId)
  const others = (all[chapterKey]?.topics || []).filter((item) => item !== id)
  const topics = read ? [...others, id] : others
  const next = { ...all }
  if (topics.length) next[chapterKey] = { topics, at }
  else delete next[chapterKey]
  return next
}

// Reading the last of `total` topics also ticks the chapter off the plan.
export function setTopicRead(subjectSlug, chapterSlug, topicId, read, total = 0) {
  if (read) markStudied()
  const key = `${subjectSlug}/${chapterSlug}`
  try {
    const all = readAll()
    const next = withTopic(all, key, topicId, read)
    localStorage.setItem(KEY, JSON.stringify(next))
    const count = (value) => value[key]?.topics.length || 0
    if (total > 0 && count(next) >= total && count(all) < total) finishPlanned(`/subject/${key}`)
  } catch {
    // A full or blocked storage should never break the notes.
  }
  window.dispatchEvent(new Event(EVENT))
}

export function useNoteProgress() {
  const [all, setAll] = useState(readAll)
  useEffect(() => {
    const sync = () => setAll(readAll())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return all
}

// A chapter that loses a topic in a later edit must not read as 6 of 5.
export function chapterProgress(all, subjectSlug, chapter) {
  const record = all[`${subjectSlug}/${chapter.slug}`]
  const total = chapter.topicCount || 0
  const done = Math.min(record?.topics?.length || 0, total)
  return { done, total, at: record?.at || 0, complete: total > 0 && done === total }
}

// A subject counts topics rather than chapters, so one finished topic already
// moves its bar.
export function subjectNoteProgress(all, subjectSlug, chapters = []) {
  return chapters.reduce(
    (sum, chapter) => {
      const progress = chapterProgress(all, subjectSlug, chapter)
      return {
        done: sum.done + progress.done,
        total: sum.total + progress.total,
        chaptersDone: sum.chaptersDone + (progress.complete ? 1 : 0),
      }
    },
    { done: 0, total: 0, chaptersDone: 0 },
  )
}

// Seconds a topic has to be on screen before reaching its end counts as read,
// so flicking to the bottom of a chapter does not finish it.
export function secondsToRead(length) {
  return Math.min(25, Math.max(5, Math.round((length || 0) / 150)))
}
