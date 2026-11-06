import { useLayoutEffect } from 'react'
import { gsap } from './gsap'

// The boxes your Markdown renderer produces. Delete a line to skip that box type.
export const CALLOUT_SELECTOR = [
  '.md-info', // \info{}
  '.md-center-box', // \definition{}
  '.md-note',
  '.md-important',
  '.md-tip',
  '.md-warning',
].join(',')

const TEXT_SELECTOR = 'p, li, h3, h4, dt, dd, table, figure, .md-table-scroll'
const SIDES = { T: 'Top', R: 'Right', B: 'Bottom', L: 'Left' }
const VARS = ['--pT', '--pR', '--pB', '--pL', '--wT', '--wR', '--wB', '--wL', '--cT', '--cR', '--cB', '--cL']
const CLEAR = 'opacity,visibility,transform,filter,backgroundColor'
const DRAW_ALPHA = 0.9 // the line is drawn this opaque, then settles to the real border colour
const DRAW_MIN_WIDTH = 1.5 // and at least this thick

// keep only elements that are not inside another element of the same list
const outermost = (nodes) => nodes.filter((el) => !nodes.some((o) => o !== el && o.contains(el)))

function parseColor(value) {
  const m = /rgba?\(([^)]+)\)/.exec(value || '')
  if (!m) return null
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat)
  if (p.length < 3 || p.slice(0, 3).some(Number.isNaN)) return null
  return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined || Number.isNaN(p[3]) ? 1 : p[3] }
}
const fmt = (c, a) => `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`

function cleanBox(box) {
  box.classList.remove('reveal-box')
  VARS.forEach((v) => box.style.removeProperty(v))
  box.style.removeProperty('transition')
}

/**
 * Animates every callout box inside `containerRef` the first time it scrolls into view.
 * Works with late-rendered content: a MutationObserver picks up boxes as they appear,
 * and an IntersectionObserver plays each one when the reader reaches it.
 *
 * Colours are read when the animation STARTS, not when the box is prepared, so a
 * light/dark switch in between can never make the box animate in the wrong theme.
 */
export default function useCalloutReveal(containerRef, enabled = true) {
  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root || !enabled) return undefined
    if (typeof IntersectionObserver === 'undefined') return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const seen = new WeakSet()
    const items = [] // { box, targets, tl, done }

    const reset = (item) => {
      item.done = true
      io.unobserve(item.box)
      if (item.tl) item.tl.kill()
      gsap.set([item.box, ...item.targets], { clearProps: CLEAR })
      item.targets.forEach((el) => el.style.removeProperty('transition'))
      cleanBox(item.box)
    }

    const play = (item) => {
      const { box, targets } = item
      item.done = true
      try {
        // 1. Read the colours as they are RIGHT NOW. The reveal class and the inline
        //    background are removed for a moment (no paint happens in between).
        box.classList.remove('reveal-box')
        box.style.removeProperty('background-color')
        const cs = getComputedStyle(box)
        const bg = parseColor(cs.backgroundColor)
        const lines = {}
        let drawable = false
        Object.entries(SIDES).forEach(([k, side]) => {
          const w = parseFloat(cs[`border${side}Width`]) || 0
          const raw = cs[`border${side}Color`]
          const c = parseColor(raw)
          if (w > 0) drawable = true
          lines[k] = {
            w,
            end: c ? fmt(c, c.a) : raw,
            start: c ? fmt(c, Math.max(c.a, DRAW_ALPHA)) : raw,
          }
        })

        // 2. Put the box back into its hidden state, now with the right colours.
        box.classList.add('reveal-box')
        Object.entries(lines).forEach(([k, l]) => {
          box.style.setProperty(`--w${k}`, `${l.w > 0 ? Math.max(l.w, DRAW_MIN_WIDTH) : 0}px`)
          box.style.setProperty(`--c${k}`, l.start)
        })
        if (bg) gsap.set(box, { backgroundColor: fmt(bg, 0) })

        // 3. Play.
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          onComplete: () => {
            // hand control back to your normal CSS
            gsap.set([box, ...targets], { clearProps: CLEAR })
            targets.forEach((el) => el.style.removeProperty('transition'))
            cleanBox(box)
          },
        })

        if (drawable) {
          tl.to(box, { '--pT': 1, duration: 0.42 })
            .to(box, { '--pR': 1, duration: 0.32 }, '>-0.1')
            .to(box, { '--pB': 1, duration: 0.42 }, '>-0.1')
            .to(box, { '--pL': 1, duration: 0.32 }, '>-0.1')
            .to(
              box,
              {
                '--cT': lines.T.end, '--cR': lines.R.end, '--cB': lines.B.end, '--cL': lines.L.end,
                '--wT': `${lines.T.w}px`, '--wR': `${lines.R.w}px`, '--wB': `${lines.B.w}px`, '--wL': `${lines.L.w}px`,
                duration: 0.5,
                ease: 'power1.out',
              },
              '>-0.1',
            )
        }
        const boxVars = { y: 0, duration: 0.7, ease: 'power3.out' }
        if (bg) boxVars.backgroundColor = fmt(bg, bg.a)
        tl.to(box, boxVars, 0.15)
        tl.to(
          targets,
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.75, ease: 'power3.out', stagger: 0.07 },
          0.5,
        )
        item.tl = tl
      } catch {
        reset(item) // never leave a box half-hidden if something goes wrong
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const item = items.find((it) => it.box === entry.target)
          if (!item || item.done) return
          io.unobserve(item.box)
          play(item)
        })
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0 }, // plays when the box is 12% inside the screen
    )

    // Prepare a box: hide it. No colours are stored here on purpose.
    const setup = (box) => {
      try {
        const blocks = outermost(Array.from(box.querySelectorAll(TEXT_SELECTOR)))
        const targets = blocks.length ? blocks : Array.from(box.children)

        // This runs before the browser paints, so nothing flashes.
        box.classList.add('reveal-box')
        box.style.transition = 'none' // stops CSS transitions fighting GSAP
        targets.forEach((el) => { el.style.transition = 'none' })
        Object.keys(SIDES).forEach((k) => {
          box.style.setProperty(`--w${k}`, '0px')
          box.style.setProperty(`--c${k}`, 'transparent')
        })
        gsap.set(box, { '--pT': 0, '--pR': 0, '--pB': 0, '--pL': 0, backgroundColor: 'rgba(0, 0, 0, 0)', y: 16 })
        gsap.set(targets, { autoAlpha: 0, y: 14, filter: 'blur(6px)' })

        items.push({ box, targets, tl: null, done: false })
        io.observe(box)
      } catch {
        cleanBox(box)
      }
    }

    const scan = () => {
      // forget boxes that were removed from the page (for example after a language switch)
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i].box.isConnected) {
          reset(items[i])
          items.splice(i, 1)
        }
      }
      outermost(Array.from(root.querySelectorAll(CALLOUT_SELECTOR))).forEach((box) => {
        if (seen.has(box)) return
        seen.add(box)
        setup(box)
      })
    }

    scan()
    const mo = new MutationObserver(scan) // runs before the next paint, so no flash
    mo.observe(root, { childList: true, subtree: true })

    // PDF export calls window.print() at any scroll position: finish running animations
    // and reveal boxes that have not played yet.
    const finishAll = () =>
      items.slice().forEach((it) => {
        if (it.tl) it.tl.progress(1, false)
        else reset(it)
      })
    window.addEventListener('beforeprint', finishAll)

    return () => {
      window.removeEventListener('beforeprint', finishAll)
      mo.disconnect()
      io.disconnect()
      items.forEach(reset)
      items.length = 0
    }
  }, [containerRef, enabled])
}