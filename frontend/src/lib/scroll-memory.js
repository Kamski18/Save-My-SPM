// Where the reader was on each page they opened, so Back returns them there.
// The browser's own version runs before React has drawn the page, against the
// height of the page being left, so it is switched off and done here instead.

const KEY = 'sms-scroll'
const KEEP = 50
// Long notes above a linked topic can still be growing seconds later.
const SETTLE = 4000
// How long a linked topic may take to appear at all, on a slow connection.
const APPEAR = 15000

const readPlaces = () => {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(KEY) || '[]'))
  } catch {
    return new Map()
  }
}

let places = null
let current = ''
let lenis = null
let stopSettling = () => {}

// Lenis eases towards its own idea of the target, so a jump has to go through it
// or it drags the page straight back.
export function setLenis(instance) {
  lenis = instance
}

function jump(y) {
  const top = Math.max(0, Math.round(y))
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(top, { immediate: true, force: true })
  }
  if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' })
}

const entryId = (location) => `${location.key}${location.pathname}${location.search}${location.hash}`

// The nearest marked section above the fold as well as the offset: notes load
// as they are read, so the same distance down the page can be another topic.
function placeNow() {
  const y = window.scrollY
  let anchor = null
  for (const node of document.querySelectorAll('main [data-topic-id][id]')) {
    const top = node.getBoundingClientRect().top
    if (top > 120) break
    anchor = { id: node.id, gap: top }
  }
  return { y, anchor }
}

export function rememberPlace() {
  if (current) places.set(current, placeNow())
}

export function enterPlace(location) {
  current = entryId(location)
}

function hashId(hash) {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    // A stray % typed into the address.
    return hash.slice(1)
  }
}

// Null while a linked section has not been drawn yet.
function targetOf({ y = 0, anchor = null, hash = '' }) {
  const node = document.getElementById(hash || anchor?.id || '')
  if (!node || !node.getClientRects().length) return hash ? null : y
  const gap = hash
    ? parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(node).scrollMarginTop)
    : anchor.gap
  // A topic's text is only drawn once it is near the screen, so it can still be
  // shorter than the place kept in it. Going to its end is what makes it grow.
  const box = node.getBoundingClientRect()
  return box.top + window.scrollY - Math.max(gap || 0, Math.min(0, 200 - box.height))
}

// Go to a place and hold it while the page finishes loading, until the reader
// scrolls for themselves.
export function holdPlace(place) {
  stopSettling()
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  const giveUp = performance.now() + APPEAR
  let until = performance.now() + SETTLE
  let frame = 0
  const step = () => {
    const y = targetOf(place)
    if (y === null) until = Math.min(giveUp, performance.now() + SETTLE)
    if (y !== null && Math.abs(window.scrollY - y) > 1) jump(y)
    if (performance.now() < until) frame = requestAnimationFrame(step)
    else stopSettling()
  }
  stopSettling = () => {
    cancelAnimationFrame(frame)
    for (const name of events) window.removeEventListener(name, stopSettling)
    stopSettling = () => {}
  }
  for (const name of events) window.addEventListener(name, stopSettling, { passive: true })
  step()
}

// Scroll a page that has just been drawn: back to where it was, to its anchor,
// or to the top.
export function arrive(location, { restore = false } = {}) {
  enterPlace(location)
  const saved = restore ? places.get(current) : null
  if (saved) return holdPlace(saved)
  if (location.hash.length > 1) {
    jump(0)
    return holdPlace({ hash: hashId(location.hash) })
  }
  stopSettling()
  jump(0)
}

export function startScrollMemory(location) {
  places = readPlaces()
  window.history.scrollRestoration = 'manual'
  // A fresh visit starts at the top even if the same address was open before.
  const [entry] = performance.getEntriesByType('navigation')
  arrive(location, { restore: entry?.type === 'reload' || entry?.type === 'back_forward' })

  const onScroll = () => {
    if (current) places.set(current, { y: window.scrollY, anchor: null })
  }
  const save = () => {
    rememberPlace()
    try {
      sessionStorage.setItem(KEY, JSON.stringify([...places].slice(-KEEP)))
    } catch {
      // Private mode: Back still works until the tab is reloaded.
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pagehide', save)
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pagehide', save)
    stopSettling()
  }
}
