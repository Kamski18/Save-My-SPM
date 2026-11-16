// Explicit extension: the node test runner does not resolve extension-less imports.
import { supabase } from './supabase.js'

// The three lists the note tools and the heart button already keep in this
// browser. Signed in, they are mirrored to one row per account so highlights,
// saved chapters and reading positions follow the reader to another device.
export const KEYS = {
  bookmarks: 'sms-bookmarks',
  highlights: 'sms-highlights',
  positions: 'sms-reading-position',
}

let userId = null
let pulledFor = null

export function setStudyUser(id) {
  if (id !== userId) pulledFor = null
  userId = id || null
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private mode or a full quota: the change lasts for this view only.
  }
}

// A bookmark is an id and a highlight carries a stable id, so the union of two
// devices loses nothing. A reading position is one spot per chapter, so the
// newest `at` wins.
function union(local, remote) {
  const seen = new Set()
  return [...(local || []), ...(remote || [])].filter((item) => {
    const id = typeof item === 'string' ? item : item?.id
    if (!id || seen.has(id)) return false
    seen.add(id)
    return true
  })
}

function latest(local, remote) {
  const merged = { ...(local || {}) }
  for (const [key, value] of Object.entries(remote || {})) {
    if (!merged[key] || (value?.at || 0) > (merged[key]?.at || 0)) merged[key] = value
  }
  return merged
}

export function mergeStudy(local, remote) {
  return {
    bookmarks: union(local?.bookmarks, remote?.bookmarks),
    highlights: union(local?.highlights, remote?.highlights),
    positions: latest(local?.positions, remote?.positions),
  }
}

function snapshot() {
  return {
    bookmarks: read(KEYS.bookmarks, []),
    highlights: read(KEYS.highlights, []),
    positions: read(KEYS.positions, {}),
  }
}

// Fire and forget: a failed write must never block a highlight or a bookmark.
export function pushStudy() {
  if (!supabase || !userId) return
  supabase
    .from('study_state')
    .upsert({ user_id: userId, ...snapshot(), updated_at: new Date().toISOString() })
    .then(
      () => {},
      () => {},
    )
}

// On sign-in the browser copy and the account copy are merged, never replaced,
// so work done before signing in survives and the other device's work arrives.
export async function pullStudy() {
  if (!supabase || !userId || pulledFor === userId) return
  pulledFor = userId
  const { data } = await supabase
    .from('study_state')
    .select('bookmarks,highlights,positions')
    .eq('user_id', userId)
    .maybeSingle()

  const merged = mergeStudy(snapshot(), data)
  writeLocal(KEYS.bookmarks, merged.bookmarks)
  writeLocal(KEYS.highlights, merged.highlights)
  writeLocal(KEYS.positions, merged.positions)
  window.dispatchEvent(new Event('sms-annotations-changed'))
  window.dispatchEvent(new Event('sms-bookmarks-changed'))
  // Also creates the row the first time, uploading what this browser already had.
  pushStudy()
}
