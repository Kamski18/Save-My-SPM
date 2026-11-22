import { useEffect, useRef } from 'react'

// Drifts its children as the page scrolls: `speed` is roughly how many pixels
// the element travels across one full pass of the viewport. Decoration only, so
// it is skipped under prefers-reduced-motion, and it only ever writes transform,
// never layout. GSAP is imported lazily for the same reason App.jsx does it.
export default function Parallax({ speed = 40, className = '', children, ...rest }) {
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
          { y: speed / 2 },
          {
            y: -speed / 2,
            ease: 'none',
            scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )
      })
    })

    return () => {
      cancelled = true
      context?.revert()
    }
  }, [speed])

  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  )
}
