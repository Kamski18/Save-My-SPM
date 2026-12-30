import { useRef, useState } from 'react'
import { useAccount } from './account'

// What a student is still writing, kept until it is sent: through a reload, a
// lost connection or a sign-in that ran out. It stays in this tab and under this
// account only, because phones and computers get shared at home and at school.
const PREFIX = 'sms-draft:'
const keyFor = (userId, name) => (userId ? `${PREFIX}${userId}:${name}` : '')

export function readDraft(userId, name) {
  try {
    return JSON.parse(sessionStorage.getItem(keyFor(userId, name)) || 'null')
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else if (key) sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage blocked or full: the words are still in the box.
  }
}

// Something is half-written in the feed, whoever wrote it.
export function feedDraftWaiting() {
  try {
    return Object.keys(sessionStorage).some((key) => key.startsWith(PREFIX) && key.includes(':feed-'))
  } catch {
    return false
  }
}

export function clearDrafts() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(PREFIX)) sessionStorage.removeItem(key)
  } catch {
    // Nothing was stored.
  }
}

// const [value, setValue, forget] = useDraft('feed-post', blank)
// `blank` is what the box holds when nothing is written. `forget` drops the
// stored copy and leaves the box alone.
export function useDraft(name, blank) {
  const { user } = useAccount()
  const key = keyFor(user?.id, name)
  const load = () => ({ key, value: readDraft(user?.id, name) ?? blank })
  const [draft, setDraft] = useState(load)
  let current = draft
  if (draft.key !== key) {
    current = load()
    setDraft(current)
  }
  const latest = useRef(current)
  latest.current = current

  function set(next) {
    const value = typeof next === 'function' ? next(latest.current.value) : next
    latest.current = { key, value }
    write(key, JSON.stringify(value) === JSON.stringify(blank) ? null : value)
    setDraft(latest.current)
  }
  return [current.value, set, () => write(key, null)]
}
