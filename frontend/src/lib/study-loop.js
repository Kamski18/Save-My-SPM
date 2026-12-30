import { useEffect, useState } from 'react'
import { addDays, dayKey, sortAssignments } from './assignments.js'
import { breakdownOf } from './insights.js'
import { finishPlanned } from './plan.js'

// The pieces that turn the site into one loop: plan, study, practise, review,
// and back to the plan. Device-local, like the rest of the study state.

const LAST_KEY = 'sms-last-chapter'
const LAST_EVENT = 'sms-last-chapter-changed'
const DISMISSED_KEY = 'sms-suggest-dismissed'

export const chapterPath = (subject, chapter) => `/subject/${subject}/${chapter}`
export const practicePath = (subject, chapter) => `${chapterPath(subject, chapter)}?tab=quiz`

// The chapter a student opened last, so the dashboard can take them back.
export function rememberChapter({ subject, chapter, title }) {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ subject, chapter, title, at: Date.now() }))
    window.dispatchEvent(new Event(LAST_EVENT))
  } catch {
    // Not remembering is fine.
  }
}

function readLast() {
  try {
    const value = JSON.parse(localStorage.getItem(LAST_KEY) || 'null')
    return value?.subject && value?.chapter ? value : null
  } catch {
    return null
  }
}

export function useLastChapter() {
  const [last, setLast] = useState(readLast)
  useEffect(() => {
    const sync = () => setLast(readLast())
    window.addEventListener(LAST_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(LAST_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return last
}

// A finished practice set ticks off the chapter's practice task, and its
// reading task too: the student has worked through it.
// True when something on the plan was ticked.
export function finishPractice(subject, chapter, topicId = null) {
  if (!subject || !chapter) return false
  const ticked = [
    practicePath(subject, chapter),
    topicId != null && revisePath(subject, chapter, topicId),
    chapterPath(subject, chapter),
  ].filter(Boolean).map(finishPlanned)
  return ticked.some(Boolean)
}

export const revisePath = (subject, chapter, topicId) => `${chapterPath(subject, chapter)}#topic-${topicId}`

// A practice set's key says where it came from: topic/<subject>/<chapter>/<topic>/<level>
// or chapter/<subject>/<chapter>/<level>. Trial papers tick themselves off.
export function placeOfSet(setKey = '') {
  const [kind, subject, chapter, topic] = String(setKey).split('/')
  if (kind === 'topic') return { subject, chapter, topic }
  if (kind === 'chapter') return { subject, chapter, topic: null }
  return null
}

// Suggestions a student has waved away stay away for the rest of the day.
export function readDismissed(today) {
  try {
    const value = JSON.parse(localStorage.getItem(DISMISSED_KEY) || 'null')
    return value?.day === today && Array.isArray(value.ids) ? value.ids : []
  } catch {
    return []
  }
}

export function dismiss(id, today) {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify({ day: today, ids: [...readDismissed(today), id] }))
  } catch {
    // It comes back next time; no harm.
  }
}

const WEAK = 60

// What to do today, worked out from everything the site knows: the chapter
// left half-read, the subtopics that went worst last time, a paper left
// unfinished (`papers`, already worked out) and the next deadline, then something
// new from the subjects the student chose (`fresh`, already worked out too).
// `mine` is the slugs of those subjects: their weak spots come first. Pure, so
// it can be tested; at most `limit`, and nothing already on the plan.
export function suggestionsFor({
  rows = [],
  papers = [],
  deadline = null,
  last = null,
  lastProgress = null,
  plan = [],
  dismissed = [],
  names = {},
  mine = [],
  fresh = [],
  limit = 4,
}) {
  const planned = new Set(plan.filter((item) => !item.done).map((item) => (item.to || '').split('#')[0]))
  const out = []
  // A chapter's notes and its practice are one suggestion, not two.
  const page = (to) => to.split(/[?#]/)[0]
  const push = (item) => {
    if (dismissed.includes(item.id) || planned.has(item.to.split('#')[0]) || out.some((row) => page(row.to) === page(item.to))) return
    out.push(item)
  }

  if (last && !(lastProgress && lastProgress.done >= lastProgress.total && lastProgress.total > 0)) {
    push({
      id: `continue:${last.subject}/${last.chapter}`,
      kind: 'continue',
      subject: last.subject,
      title: last.title || last.chapter,
      to: chapterPath(last.subject, last.chapter),
      percent: lastProgress?.total ? Math.round((lastProgress.done / lastProgress.total) * 100) : null,
    })
  }

  const weak = []
  for (const subject of breakdownOf(rows)) {
    for (const chapter of subject.chapters) {
      for (const topic of chapter.topics) {
        if (topic.answered >= 3 && topic.percentage < WEAK) weak.push({ subject: subject.key, chapter: chapter.key, topic })
      }
      if (!chapter.topics.length && chapter.answered >= 3 && chapter.percentage < WEAK) {
        weak.push({ subject: subject.key, chapter: chapter.key, topic: null, percentage: chapter.percentage })
      }
    }
  }
  const others = (item) => (mine.length && !mine.includes(item.subject) ? 1 : 0)
  weak.sort((a, b) => others(a) - others(b) || (a.topic?.percentage ?? a.percentage) - (b.topic?.percentage ?? b.percentage))
  for (const item of weak.slice(0, 2)) {
    const percent = item.topic?.percentage ?? item.percentage
    push({
      id: `weak:${item.subject}/${item.chapter}/${item.topic?.key ?? ''}`,
      kind: 'weak',
      subject: item.subject,
      title: item.topic ? `${item.topic.key} ${item.topic.label}` : names[`${item.subject}/${item.chapter}`] || item.chapter,
      to: practicePath(item.subject, item.chapter),
      percent,
    })
  }

  for (const paper of papers) {
    push({ id: `paper:${paper.to}`, kind: 'paper', ...paper })
  }

  if (deadline && deadline.days <= 30) {
    push({
      id: `deadline:${deadline.id}`,
      kind: 'deadline',
      to: '/trials',
      title: deadline.title,
      days: deadline.days,
    })
  }

  fresh.forEach(push)

  return out.slice(0, limit)
}

// The one thing to do now, for the top of the dashboard. Whatever is planned for
// today (or late) comes first, then the best suggestion, then getting ahead on
// the plan, then a past paper: there is always exactly one.
export function nextAction({ plan = [], today, suggestions = [], paper = null }) {
  const open = sortAssignments(plan.filter((item) => !item.done))
  if (open[0]?.due && open[0].due <= today) return { source: 'plan', item: open[0] }
  if (suggestions[0]) return { source: 'suggestion', item: suggestions[0] }
  if (open[0]) return { source: 'ahead', item: open[0] }
  return { source: 'paper', item: paper }
}

// Where to go after a practice set. Under WEAK the same notes again, otherwise
// the next topic, the next chapter, and past papers after the last one.
// `chapters` is the subject's list, `topics` the topics of this chapter.
export function nextAfterSet({ place, percentage, chapters = [], topics = [] }) {
  const index = chapters.findIndex((chapter) => chapter.slug === place?.chapter)
  if (index < 0) return null
  const at = topics.findIndex((topic) => String(topic.id) === String(place.topic))
  const notes = (kind, topic) => ({
    kind,
    title: topic?.title || chapters[index].title,
    to: topic ? revisePath(place.subject, place.chapter, topic.id) : chapterPath(place.subject, place.chapter),
  })
  if (percentage < WEAK) return notes('reread', topics[at])
  if (at >= 0 && topics[at + 1]) return notes('topic', topics[at + 1])
  const next = chapters[index + 1]
  if (next) return { kind: 'chapter', title: next.title, to: chapterPath(place.subject, next.slug) }
  return { kind: 'papers', title: '', to: '/trials' }
}

// The day a "revise this" next step is planned for.
export function tomorrow(today = dayKey(new Date())) {
  return addDays(today, 1)
}
