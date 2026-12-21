import { useEffect, useState } from 'react'
import { addDays, dayKey, parseDay } from './assignments.js'
import { supabase } from './supabase.js'

// The days a student did some real studying, as local dates: a topic read to the
// end, a question answered, a practice set finished or a focus block completed.
// Opening a page does not count. Kept in this browser; signed in, the days with
// practice answers saved to the account are added, so the streak survives a
// change of device.
const KEY = 'sms-study-days'
const EVENT = 'sms-study-days-changed'
// Sent once a day, the moment today first counts, with the new streak.
export const NEW_DAY_EVENT = 'sms-study-day-counted'
const KEEP = 400
const DAY = /^\d{4}-\d{2}-\d{2}$/

function readDays() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(value) ? value.filter((day) => DAY.test(day)) : []
  } catch {
    return []
  }
}

export function markStudied(now = new Date()) {
  const today = dayKey(now)
  const days = readDays()
  if (days.includes(today)) return
  try {
    const next = [...days, today].sort().slice(-KEEP)
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(EVENT))
    window.dispatchEvent(new CustomEvent(NEW_DAY_EVENT, { detail: { ...streakOf(next, today), week: recentOf(next, today) } }))
  } catch {
    // A full or blocked storage should never stop anyone studying.
  }
}

// A streak is still alive on a day that has not been studied yet: it only breaks
// once a whole day has gone by.
export function streakOf(days, today) {
  const set = new Set(days.filter((day) => day <= today))
  const studiedToday = set.has(today)
  let current = 0
  for (let day = studiedToday ? today : addDays(today, -1); set.has(day); day = addDays(day, -1)) current += 1

  let longest = 0
  let run = 0
  let previous = null
  for (const day of [...set].sort()) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1
    longest = Math.max(longest, run)
    previous = day
  }
  return { current, longest, studiedToday, total: set.size }
}

// Monday to Sunday of the week that holds `today`.
export function weekOf(days, today) {
  const set = new Set(days)
  const monday = addDays(today, -((parseDay(today).getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(monday, index)
    return { day, studied: set.has(day), today: day === today, future: day > today }
  })
}

// The seven days up to and including today, for the celebration and the story.
export function recentOf(days, today) {
  const set = new Set(days)
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(today, index - 6)
    return { day, studied: set.has(day), today: day === today, future: false }
  })
}

export function useStudyDays(userId) {
  const [local, setLocal] = useState(readDays)
  const [saved, setSaved] = useState([])

  useEffect(() => {
    const sync = () => setLocal(readDays())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    setSaved([])
    if (!supabase || !userId) return undefined
    let live = true
    supabase
      .from('attempts')
      .select('created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(2000)
      .then(({ data }) => {
        if (live) setSaved((data || []).map((row) => dayKey(new Date(row.created_at))))
      })
    return () => {
      live = false
    }
  }, [userId])

  return [...new Set([...local, ...saved])]
}
