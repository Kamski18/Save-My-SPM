import { reducedMotion } from '../../lib/motion'

// Moves to an element at once. The page scrolls smoothly by default, which is
// too slow between two questions.
export function goTo(element, block = 'start') {
  element?.scrollIntoView({ behavior: 'instant', block })
}

// The same for a "#..." in the address. The app starts its own smooth scroll for
// those, which would carry on past the mark, so it is held there for a moment.
export function landOn(element, block = 'start') {
  if (!element) return
  goTo(element, block)
  const mark = element.getBoundingClientRect().top
  let frames = 15
  const hold = () => {
    if (!element.isConnected || frames-- === 0) return
    if (Math.abs(element.getBoundingClientRect().top - mark) > 2) goTo(element, block)
    requestAnimationFrame(hold)
  }
  requestAnimationFrame(hold)
}

export function glideTo(element, block = 'start') {
  element?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block })
}

// What was asked for slides in a little from the side it came from.
export function slideIn(element, direction = 0) {
  if (!element?.animate || reducedMotion()) return
  element.animate(
    [
      { opacity: 0, transform: `translate3d(${direction * 14}px, ${direction ? 0 : 6}px, 0)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 190, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
  )
}
