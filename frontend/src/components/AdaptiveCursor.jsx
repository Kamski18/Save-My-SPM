import { useEffect, useRef } from 'react'

const NATIVE = 'input, textarea, select, [contenteditable="true"]'
const INTERACTIVE = 'a, button, summary, label, [role="button"]'

// Decide what the cursor should look like over `target`.
function describe(target) {
  if (!(target instanceof Element)) return { mode: 'dot' }
  if (target.closest(NATIVE)) return { mode: 'native' } // keep the real cursor in forms
  if (target.closest(INTERACTIVE)) return { mode: 'link' }

  const hasText = Array.from(target.childNodes).some(
    (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
  )
  if (hasText) {
    const size = parseFloat(getComputedStyle(target).fontSize) || 16
    return { mode: 'caret', height: Math.round(size * 1.25) }
  }
  return { mode: 'dot' }
}

export default function AdaptiveCursor() {
  const ref = useRef(null)

  useEffect(() => {
    // Only for a real mouse, and only if the user hasn't asked for less motion
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current
    // Without popovers the drawn cursor cannot be put above a dialog
    if (!fine || calm || !el.showPopover) return

    const root = document.documentElement

    // An open dialog is painted above every z-index, so the cursor goes into the
    // same top layer, and again each time a dialog opens: the newest one is on top.
    const raise = () => {
      if (el.matches(':popover-open')) el.hidePopover()
      el.showPopover()
    }
    raise()
    const dialogs = new MutationObserver((changes) => {
      if (changes.some(({ target }) => target.nodeName === 'DIALOG' && target.open)) raise()
    })
    dialogs.observe(document.body, { subtree: true, attributeFilter: ['open'] })

    let x = 0
    let y = 0
    let frame = 0
    let lastTarget = null

    const paint = () => {
      frame = 0
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    const apply = ({ mode, height }) => {
      el.dataset.mode = mode
      if (mode === 'caret') el.style.setProperty('--h', `${height}px`)
      else el.style.removeProperty('--h')
    }

    const onMove = (e) => {
      // The real cursor is only hidden once there is a position to draw ours at
      root.classList.add('has-custom-cursor')
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(paint)
      if (e.target !== lastTarget) {
        lastTarget = e.target
        apply(describe(e.target)) // only recalculated when the element changes
      }
    }
    const onLeave = () => {
      lastTarget = null
      el.dataset.mode = 'native' // hides the custom cursor
    }
    const onDown = () => el.classList.add('is-down')
    const onUp = () => el.classList.remove('is-down')

    window.addEventListener('pointermove', onMove, { passive: true })
    // Also when the page changes under a mouse that is not moving, as when a dialog closes
    window.addEventListener('pointerover', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    root.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(frame)
      dialogs.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      root.removeEventListener('mouseleave', onLeave)
      root.classList.remove('has-custom-cursor')
    }
  }, [])

  return <div ref={ref} popover="manual" className="adaptive-cursor" data-mode="native" aria-hidden="true" />
}