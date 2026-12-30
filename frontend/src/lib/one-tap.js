const DOUBLE = 450
const NEAR = 30

// Call this in the click handler of anything that moves or goes away when it is
// pressed. The second click of a double click would land on whatever took its
// place; this drops it.
export function oneTap(event) {
  // Enter or Space on a button is a click with no place.
  if (!event.detail) return
  const { clientX: x, clientY: y } = event
  const until = Date.now() + DOUBLE
  const drop = (next) => {
    if (Date.now() > until || !next.detail || Math.hypot(next.clientX - x, next.clientY - y) > NEAR) return
    next.preventDefault()
    next.stopPropagation()
  }
  window.addEventListener('click', drop, true)
  setTimeout(() => window.removeEventListener('click', drop, true), DOUBLE)
}
