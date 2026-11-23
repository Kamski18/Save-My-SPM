import { useEffect, useRef } from 'react'

// Words sit below the baseline inside a clipped line box, then rise into place
// one after another with a short rotation, and an accent phrase gets a marker
// swipe behind it once its words have landed.
//
// The animation itself is CSS (see .split in index.css) so the timing is owned by
// the compositor; this component only decides when a line goes live and hands
// each word its index. It costs one observer per headline and no dependency.
export default function SplitWords({
  as: Tag = 'span',
  text,
  className = '',
  delay = 0,
  stagger = 0.055,
  ink = false,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const go = () => {
      node.dataset.live = 'true'
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      go()
      return undefined
    }

    let observer
    // If the observer never fires (text laid out before fonts, say), the line
    // still appears rather than staying hidden behind its mask.
    const fallback = window.setTimeout(go, 1400)

    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        window.clearTimeout(fallback)
        go()
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    )
    observer.observe(node)

    // A headline already on screen (the hero) plays straight away.
    const box = node.getBoundingClientRect()
    if (box.top < window.innerHeight * 0.92 && box.bottom > 0) {
      observer.disconnect()
      window.clearTimeout(fallback)
      go()
    }

    return () => {
      observer?.disconnect()
      window.clearTimeout(fallback)
    }
  }, [text, delay, stagger, ink])

  return (
    <Tag
      ref={ref}
      className={`split ${className}`}
      style={{ '--split-delay': `${delay}s`, '--split-stagger': `${stagger}s` }}
    >
      {text.split(' ').map((word, index) => (
        <span key={`${word}-${index}`}>
          {index > 0 ? ' ' : ''}
          <span className="split-mask">
            <span
              className={`split-word${ink ? ' is-inked' : ''}`}
              style={{ '--i': index }}
            >
              {word}
            </span>
          </span>
        </span>
      ))}
    </Tag>
  )
}
