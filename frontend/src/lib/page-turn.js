import { pageKey, sharesPieces } from './route-order'

// Changing page. The next page simply takes the place of this one. Opening a
// subject or a chapter grows its cover or its number into the top of the next
// page, and going back returns it to where it came from.
//
// The browser's view transitions draw that: it keeps a picture of the old page
// while the new one is put in place under it. The CSS is under "Page changes" in
// index.css.

const root = document.documentElement
let running = null
// The link that was pressed, so two links to one page grow the right one.
let pressed = null

export function watchPresses() {
  const onClick = (event) => {
    pressed = event.target instanceof Element ? event.target.closest('a[href]') : null
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const onScreen = (node) => {
  const box = node.getBoundingClientRect()
  return box.width > 0 && box.height > 0 && box.bottom > 80 && box.top < window.innerHeight
}

// The pieces of this page that also exist on the page at `other`: those in the
// card that links to it, then those in the page's own band.
function sharedPieces(other) {
  const parts = new Map()
  const add = (scope) => {
    for (const node of scope?.querySelectorAll('[data-morph]') || []) {
      if (!parts.has(node.dataset.morph) && onScreen(node)) parts.set(node.dataset.morph, node)
    }
  }
  const main = document.querySelector('.app-main')
  const links = [...main.querySelectorAll('[data-morph-card] a[href], a[data-morph-card]')].filter(
    (link) => pageKey(link) === other && onScreen(link),
  )
  add((links.includes(pressed) ? pressed : links[0])?.closest('[data-morph-card]'))
  add(main.querySelector('header.band'))
  // The band itself carries a mark too, and is not its own descendant.
  const band = main.querySelector('header.band[data-morph]')
  if (band && !parts.has('band') && onScreen(band)) parts.set('band', band)
  return parts
}

function name(parts) {
  for (const [key, node] of parts) node.style.viewTransitionName = `morph-${key}`
}

function unname(parts) {
  for (const node of parts.values()) node.style.viewTransitionName = ''
}

// `commit` draws the new page. It must do so before it returns.
export function changePage({ from, to, instant, commit }) {
  running?.skipTransition()
  running = null
  // The bookshelf's own page is already covering the screen.
  if (instant || reducedMotion() || !document.startViewTransition || document.querySelector('.pull-layer')) return commit()

  let next = new Map()
  const old = sharesPieces(from, to) ? sharedPieces(pageKey(to)) : new Map()
  if (!old.size) return commit()
  name(old)
  return play('morph', async () => {
    unname(old)
    commit()
    // Text that was fetched early lands a tick after the page mounts. Nothing is
    // painted in here, so waiting for it costs nothing and saves a blank flash.
    await new Promise((resolve) => setTimeout(resolve, 16))
    next = sharedPieces(pageKey(from))
    for (const key of next.keys()) if (!old.has(key)) next.delete(key)
    name(next)
  }, () => {
    unname(old)
    unname(next)
  })
}

function play(kind, update, done = () => {}) {
  root.dataset.nav = kind
  const transition = document.startViewTransition(update)
  running = transition
  const finish = () => {
    done()
    if (running !== transition) return
    running = null
    delete root.dataset.nav
  }
  transition.ready.catch(() => {})
  transition.updateCallbackDone.catch(() => {})
  transition.finished.then(finish, finish)
}

// A change inside one page, such as a tab: whatever stays the same holds still
// and the rest fades across. `commit` must draw the change before it returns.
export function crossFade(commit) {
  if (reducedMotion() || !document.startViewTransition) return commit()
  running?.skipTransition()
  return play('fade', async () => {
    commit()
    await new Promise((resolve) => setTimeout(resolve, 16))
  })
}
