import { useEffect, useRef } from 'react'

// A hairline across the top of the landing page that fills as the page is read.
// Same lazy GSAP as the parallax layers: no cost until the chunk arrives, a
// single transform per frame while scrolling, and nothing at all when the reader
// asked for reduced motion.
export default function ScrollProgress() {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let context
    let cancelled = false

    import('../../lib/gsap').then(({ gsap }) => {
      if (cancelled) return
      context = gsap.context(() => {
        gsap.fromTo(
          node,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.4 },
          },
        )
      })
    })

    return () => {
      cancelled = true
      context?.revert()
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      // scale-x-0 is the state before GSAP arrives, and the state kept when the
      // reader asked for reduced motion (no line at all).
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left scale-x-0 bg-doodle-red"
    />
  )
}
