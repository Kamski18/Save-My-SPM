// The pull-out: the clicked book leaves the shelf, turns its cover to the
// reader, opens, and its first page grows until it is the screen. The route
// changes behind that page, which then fades off the subject's notes.
//
// It is plain DOM on <body> rather than React state because it has to outlive
// the homepage that started it.

const PULL = 220
const TURN = 440
const OPEN = 480
const FADE = 280

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.25, 1)'

let busy = false

function el(className, parent, text) {
  const node = document.createElement('div')
  node.className = className
  if (text) node.textContent = text
  parent?.appendChild(node)
  return node
}

// A hidden tab can stall animations, and the reader must still arrive.
function play(node, keyframes, options) {
  const animation = node.animate(keyframes, { fill: 'forwards', ...options })
  const total = (options.delay || 0) + options.duration
  return Promise.race([
    animation.finished.catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, total + 250)),
  ])
}

export async function pullBook({ spine, book, ready, onOpen }) {
  if (busy) return
  busy = true

  // A leaning or lying book has a bounding box that is not its own shape, but
  // the middle of that box is still the middle of the book.
  const box = spine.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight

  // Built at its final size and scaled down to the shelf, so the cover is
  // sharp when it is being read.
  const height = Math.min(vh * 0.6, vw * 0.95, 480)
  const k = height / spine.offsetHeight
  const spineWidth = spine.offsetWidth * k
  const coverWidth = height * 0.72

  const layer = el('pull-layer')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.setProperty('--cover', book.color)
  layer.style.setProperty('--trim', book.trim)
  layer.style.setProperty('--text', book.text)
  // The cloned spine is drawn in shelf units, which only exist on the shelf.
  layer.style.setProperty('--u', `${spine.offsetHeight / book.h}px`)
  const shade = el('pull-shade', layer)
  const stage = el('pull-stage', layer)
  Object.assign(stage.style, {
    left: `${cx - spineWidth / 2}px`,
    top: `${cy - height / 2}px`,
    width: `${spineWidth}px`,
    height: `${height}px`,
  })
  const body = el('pull-book', stage)
  body.style.transformOrigin = `${spineWidth}px 50%`

  const spineFace = el('pull-spine', body)
  const copy = spine.cloneNode(true)
  Object.assign(copy.style, {
    width: `${spine.offsetWidth}px`,
    height: `${spine.offsetHeight}px`,
    transform: `scale(${k})`,
    transformOrigin: '0 0',
    transition: 'none',
  })
  spineFace.appendChild(copy)

  const page = el('pull-page', body)
  const cover = el('pull-cover', body)
  for (const face of [page, cover]) {
    face.style.left = `${spineWidth}px`
    face.style.width = `${coverWidth}px`
  }
  const front = el('pull-front', cover)
  front.style.fontSize = `${height / 20}px`
  el('pull-front-code', front, `${book.code} · KSSM`)
  el('pull-front-title', front, book.name)
  el('pull-front-form', front, `${book.form} · ${book.chapters}`)
  el('pull-inside', cover)
  const sheet = el('pull-sheet', layer)

  document.body.appendChild(layer)
  spine.style.visibility = 'hidden'

  try {
    const rest = 1 / k
    // Out along its own spine first, whichever way it was standing or lying.
    const tilt = (book.angle * Math.PI) / 180
    const lift = Math.min(spine.offsetHeight * 0.3, 80)
    const start = `translate(0px, 0px) scale(${rest}) rotate(${book.angle}deg)`
    const lifted = `translate(${Math.sin(tilt) * lift}px, ${-Math.cos(tilt) * lift}px) scale(${rest * 1.1}) rotate(${book.angle}deg)`
    // The cover's middle sits this far right of the stage's middle.
    const offset = (spineWidth + coverWidth) / 2
    const centredAt = (scale) =>
      `translate(${vw / 2 - cx - offset * scale}px, ${vh / 2 - cy}px) scale(${scale}) rotate(0deg)`
    const centred = centredAt(1)

    play(shade, [{ opacity: 0 }, { opacity: 1 }], { duration: PULL + TURN, easing: 'ease-out' })
    await play(stage, [{ transform: start }, { transform: lifted }], {
      duration: PULL,
      easing: EASE_OUT,
    })

    play(body, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-90deg)' }], {
      duration: TURN,
      easing: EASE_IN_OUT,
    })
    await play(stage, [{ transform: lifted }, { transform: centred }], {
      duration: TURN,
      easing: EASE_IN_OUT,
    })

    // Grow about the middle of the page, which sits at the screen's centre.
    const fill = Math.max(vw / coverWidth, vh / height) * 1.08
    const filled = centredAt(fill)
    play(cover, [{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(-75deg)' }], {
      duration: OPEN,
      delay: 90,
      easing: EASE_IN_OUT,
    })
    play(stage, [{ transform: centred }, { transform: filled }], {
      duration: OPEN - 100,
      delay: 250,
      easing: EASE_IN_OUT,
    })
    await play(sheet, [{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      delay: 90 + OPEN,
      easing: 'ease-in',
    })

    // The page chunk is normally here already; a failed load is the router's
    // to report, so it never strands the reader on blank paper.
    await Promise.race([
      Promise.resolve(ready).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ])
    onOpen()
    stage.remove()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await play(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease-out' })
  } finally {
    layer.remove()
    spine.style.visibility = ''
    busy = false
  }
}
