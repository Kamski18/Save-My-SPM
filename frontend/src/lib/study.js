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

// What the account was last known to hold, and whose account it is. With it, a
// change made here can be told apart from one made on another device, and lists
// that came from an account are never given to the next person to sign in.
const BASE_KEY = 'sms-study-base'
// Lists set aside for an account that signed out before they could be sent.
const HELD_KEY = 'sms-study-held'
const LEAVE_WAIT = 8000

let client = supabase
let userId = null
let pulledFor = null
let running = null
let again = false

// Tests hand in a stand-in for the Supabase client.
export function setStudyClient(next) {
  client = next
}

export function setStudyUser(id) {
  if (id !== userId) pulledFor = null
  userId = id || null
  // Signed out somewhere else, or the session ran out: the lists leave with it.
  const owner = readJson(BASE_KEY)?.owner
  if (!userId && owner) setAside(owner)
}

function readJson(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

// What the reader's browser holds may be old or damaged, and one bad entry must
// not stop a page from opening: anything of the wrong shape is left out.
export function cleanStudy(key, value) {
  if (key === KEYS.positions) return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const fits = key === KEYS.bookmarks ? (item) => typeof item === 'string' : (item) => typeof item?.text === 'string'
  return Array.isArray(value) ? value.filter(fits) : []
}

export function readStudy(key) {
  try {
    return cleanStudy(key, JSON.parse(localStorage.getItem(key)))
  } catch {
    return cleanStudy(key, null)
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    // Private mode or a full quota: the change lasts for this view only.
    return false
  }
}

function forget(...keys) {
  try {
    keys.forEach((key) => localStorage.removeItem(key))
  } catch {
    // Storage is blocked, so nothing was kept there either.
  }
}

const idOf = (item) => (typeof item === 'string' ? item : item?.id || item?.text)

// Everything that can change about each entry, by id. Small enough to keep
// beside the lists themselves, and sorted, because the database does not keep
// the order of an object's keys.
function printOf(study) {
  const sorted = (pairs) => Object.fromEntries(pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
  const colours = (list) => sorted((list || []).map((item) => [idOf(item), item?.color || '']))
  return {
    bookmarks: colours(study?.bookmarks),
    highlights: colours(study?.highlights),
    positions: sorted(Object.entries(study?.positions || {}).map(([key, value]) => [key, value?.at || 0])),
  }
}

// `known` is what the account last held. An entry in it that is missing on one
// side was removed there; one that is not in it is new. Without `known` the two
// are simply joined, which loses nothing.
function join(local, remote, known = {}) {
  const here = new Map((local || []).map((item) => [idOf(item), item]))
  const there = new Map((remote || []).map((item) => [idOf(item), item]))
  const merged = []
  for (const [id, item] of here) {
    if (!id) continue
    if (known[id] !== (item?.color || '')) merged.push(item)
    else if (there.has(id)) merged.push(there.get(id))
  }
  for (const [id, item] of there) {
    if (id && !here.has(id) && known[id] === undefined) merged.push(item)
  }
  return merged
}

// A reading position is one spot per chapter, so the newest `at` wins.
function latest(local, remote) {
  const merged = { ...(local || {}) }
  for (const [key, value] of Object.entries(remote || {})) {
    if (!merged[key] || (value?.at || 0) > (merged[key]?.at || 0)) merged[key] = value
  }
  return merged
}

export function mergeStudy(local, remote, known) {
  return {
    bookmarks: join(local?.bookmarks, remote?.bookmarks, known?.bookmarks),
    highlights: join(local?.highlights, remote?.highlights, known?.highlights),
    positions: latest(local?.positions, remote?.positions),
  }
}

function snapshot() {
  return {
    bookmarks: readStudy(KEYS.bookmarks),
    highlights: readStudy(KEYS.highlights),
    positions: readStudy(KEYS.positions),
  }
}

const same = (a, b) => JSON.stringify(printOf(a)) === JSON.stringify(printOf(b))
const isEmpty = (study) => same(study, null)

function announce() {
  window.dispatchEvent(new Event('sms-annotations-changed'))
  window.dispatchEvent(new Event('sms-bookmarks-changed'))
}

function writeSnapshot(study) {
  return Object.entries(KEYS).every(([name, key]) => writeLocal(key, study[name]))
}

function clearSnapshot() {
  forget(...Object.values(KEYS), BASE_KEY)
  announce()
}

function readHeld() {
  return readJson(HELD_KEY) || {}
}

function writeHeld(held) {
  if (Object.keys(held).length) return writeLocal(HELD_KEY, held)
  forget(HELD_KEY)
  return true
}

// Moves the lists out of sight until their owner signs in on this browser again.
function setAside(owner) {
  const study = snapshot()
  if (!isEmpty(study)) {
    const held = readHeld()
    const base = readJson(BASE_KEY)
    const before = held[owner]
    held[owner] = { ...mergeStudy(study, before), base: before ? before.base : base?.owner === owner ? base : null }
    if (!writeHeld(held)) return false
  }
  clearSnapshot()
  return true
}

// The account already has everything this browser holds for it.
function isSent(owner) {
  const base = readJson(BASE_KEY)
  if (base?.owner !== owner || readHeld()[owner]) return false
  const { bookmarks, highlights, positions } = base
  return JSON.stringify(printOf(snapshot())) === JSON.stringify({ bookmarks, highlights, positions })
}

// Reads the account's copy, joins it with this browser's, and sends the result.
// The account is always read first: a tab left open since yesterday would
// otherwise replace what another device has added since. True once it is sent.
async function exchange() {
  const owner = userId
  const { data: auth } = await client.auth.getSession()
  // Without its session a request answers as if the account were empty.
  if (owner !== userId || auth?.session?.user?.id !== owner) return false
  const { data, error } = await client
    .from('study_state')
    .select('bookmarks,highlights,positions')
    .eq('user_id', owner)
    .maybeSingle()
  if (error || owner !== userId) return false

  let base = readJson(BASE_KEY)
  if (base && base.owner !== owner) {
    if (!setAside(base.owner)) return false
    base = null
  }
  const before = snapshot()
  const held = readHeld()
  const mine = held[owner]
  // No row means nothing was ever sent, not that everything was removed.
  let merged = data
  if (mine) merged = mergeStudy(mine, merged, data && mine.base)
  merged = mergeStudy(before, merged, data && base)

  if (!same(before, merged)) {
    if (!writeSnapshot(merged)) return false
    announce()
  }
  if (!writeLocal(BASE_KEY, { owner, ...printOf(data) })) return false
  if (mine) {
    delete held[owner]
    writeHeld(held)
  }
  if (!data || !same(data, merged)) {
    const { error: refused } = await client
      .from('study_state')
      .upsert({ user_id: owner, ...merged, updated_at: new Date().toISOString() })
    if (refused || owner !== userId) return false
    writeLocal(BASE_KEY, { owner, ...printOf(merged) })
  }
  return true
}

// One exchange at a time; a change made during one is sent by another after it.
function sync() {
  again = true
  running ||= (async () => {
    let sent = false
    try {
      while (again && userId) {
        again = false
        sent = await exchange()
      }
    } catch {
      sent = false
    } finally {
      running = null
    }
    return sent
  })()
  return running
}

// Fire and forget: a failed write must never block a highlight or a bookmark.
export function pushStudy() {
  if (client && userId) sync()
}

// On sign-in the browser copy and the account copy are merged, never replaced,
// so work done before signing in survives and the other device's work arrives.
export async function pullStudy() {
  if (!client || !userId || pulledFor === userId) return
  const owner = userId
  pulledFor = owner
  // The next change to a list, or the connection coming back, tries again.
  if (!(await sync()) && owner === userId) pulledFor = null
}

// Signing out takes the account's lists off this browser, which may be shared,
// but only once the account has them. What could not be sent is set aside for
// its owner. Returns false when that happened.
export async function leaveStudy(wait = LEAVE_WAIT) {
  const owner = userId
  if (!client || !owner) return true
  // Offline there is nothing to wait for.
  if (!isSent(owner) && globalThis.navigator?.onLine !== false) {
    let timer
    await Promise.race([sync(), new Promise((resolve) => (timer = setTimeout(resolve, wait)))])
    clearTimeout(timer)
  }
  const safe = isSent(owner) || (isEmpty(snapshot()) && !readHeld()[owner])
  userId = null
  pulledFor = null
  if (safe) clearSnapshot()
  else setAside(owner)
  return safe
}

if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', pushStudy)
