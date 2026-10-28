import { useEffect, useMemo, useRef } from 'react'

const easeOut = (value) => 1 - Math.pow(1 - value, 3)

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function CountUp({ value, duration = 850, className = '' }) {
  const ref = useRef(null)
  const formatter = useMemo(() => new Intl.NumberFormat('en-MY'), [])

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    if (prefersReduced() || !('IntersectionObserver' in window)) {
      node.textContent = formatter.format(value)
      return undefined
    }

    node.textContent = formatter.format(0)
    let frame = 0
    let startedAt = 0

    // Write straight to the DOM instead of setting state on every frame. The
    // number is decorative; re-rendering the page 60 times is not.
    const tick = (now) => {
      if (!startedAt) startedAt = now
      const progress = Math.min(1, (now - startedAt) / duration)
      node.textContent = formatter.format(Math.round(easeOut(progress) * value))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value, duration, formatter])

  return (
    <span
      ref={ref}
      className={`tabular-nums ${className}`}
      aria-label={formatter.format(value)}
    >
      {formatter.format(prefersReduced() ? value : 0)}
    </span>
  )
}
