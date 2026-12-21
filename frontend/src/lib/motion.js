import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

// Small, bouncy motion shared across the dashboard. Everything here checks
// prefers-reduced-motion first and does nothing (or the bare minimum) then.

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const BUBBLES = ['#FFF3B0', '#CAFFBF', '#FFD6E0', '#BDB2FF', '#FFDCA2', '#3A7BD5', '#4CAF78', '#E8554E']

// A puff of little round bubbles from the middle of `element`: for ticking a
// task off, planning a suggestion, finishing a focus block.
export function burst(element, { count = 12, spread = 46, colors = BUBBLES } = {}) {
  if (!element || reducedMotion()) return
  const box = element.getBoundingClientRect()
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: 'fixed',
    left: `${box.left + box.width / 2}px`,
    top: `${box.top + box.height / 2}px`,
    width: '0',
    height: '0',
    pointerEvents: 'none',
    zIndex: '80',
  })
  document.body.appendChild(layer)
  const dots = Array.from({ length: count }, (_, index) => {
    const dot = document.createElement('span')
    const size = gsap.utils.random(7, 15, 1)
    Object.assign(dot.style, {
      position: 'absolute',
      left: `${-size / 2}px`,
      top: `${-size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '999px',
      background: colors[index % colors.length],
      border: '2px solid #2B3A55',
    })
    layer.appendChild(dot)
    return dot
  })
  gsap
    .timeline({ onComplete: () => layer.remove() })
    .fromTo(
      dots,
      { scale: 0, x: 0, y: 0 },
      {
        scale: () => gsap.utils.random(0.8, 1.2),
        x: (index) => Math.cos((index / count) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3)) * gsap.utils.random(spread * 0.6, spread),
        y: (index) => Math.sin((index / count) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3)) * gsap.utils.random(spread * 0.6, spread) - 8,
        duration: 0.55,
        ease: 'back.out(2.2)',
      },
    )
    .to(dots, { scale: 0, y: '+=14', duration: 0.35, ease: 'power2.in', stagger: 0.012 }, 0.42)
}

// A jelly squash on an element: a tap that lands.
export function squish(element, amount = 0.14) {
  if (!element || reducedMotion()) return
  gsap.fromTo(
    element,
    { scaleX: 1 + amount, scaleY: 1 - amount },
    { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.35)', overwrite: 'auto', clearProps: 'transform' },
  )
}

// A card shrinking away into a bubble before it is removed.
export function popAway(element, done) {
  if (!element || reducedMotion()) return done()
  gsap.to(element, {
    scale: 0.82,
    autoAlpha: 0,
    y: -10,
    duration: 0.32,
    ease: 'back.in(2)',
    onComplete: done,
  })
}

export { gsap }
