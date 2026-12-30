import { useEffect, useRef, useState } from 'react'
import ProgressRing from '../ui/progress-ring'
import { gsap, reducedMotion } from '../../lib/motion'

// Today's plan as a jelly bubble that fills with ink as tasks are ticked off,
// sloshing and wobbling when the number changes. Until three.js has loaded,
// and wherever WebGL is missing, the plain ring stands in.
export default function TodayOrb({ percent = 0, label, size = 92, children, className = '' }) {
  const canvasRef = useRef(null)
  const jellyRef = useRef(null)
  const [ready, setReady] = useState(false)
  const fill = Math.min(1, Math.max(0, percent / 100))
  // In the dark the number is white, until the bright ink has risen behind it.
  const onInk = ready && fill > 0.55

  useEffect(() => {
    let live = true
    let observer
    let theme
    import('./jelly-scene')
      .then(({ createJelly }) => {
        if (!live || !canvasRef.current) return
        const page = document.documentElement
        const isDark = () => page.classList.contains('dark')
        let dark = isDark()
        const jelly = createJelly(canvasRef.current, { dark })
        // The canvas cannot follow the page's colours by itself.
        theme = new MutationObserver(() => {
          if (isDark() === dark) return
          dark = isDark()
          jelly.setDark(dark)
        })
        theme.observe(page, { attributes: true, attributeFilter: ['class'] })
        jellyRef.current = jelly
        jelly.uniforms.uFill.value = fill
        jelly.setFill(fill)
        const still = reducedMotion()
        jelly.play(false)
        // Only moves while it is on screen.
        observer = new IntersectionObserver(([entry]) => jelly.play(entry.isIntersecting && !still))
        observer.observe(canvasRef.current)
        setReady(true)
      })
      .catch(() => {})
    return () => {
      live = false
      observer?.disconnect()
      theme?.disconnect()
      jellyRef.current?.dispose()
      jellyRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A change sloshes the ink up or down and wobbles the bubble.
  useEffect(() => {
    const jelly = jellyRef.current
    if (!jelly) return
    jelly.setFill(fill)
    if (reducedMotion()) {
      jelly.uniforms.uFill.value = fill
      jelly.play(false)
      return
    }
    gsap.to(jelly.uniforms.uFill, { value: fill, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: true })
    gsap.fromTo(jelly.uniforms.uSlosh, { value: 1 }, { value: 0, duration: 1.8, ease: 'power2.out', overwrite: true })
    gsap.fromTo(jelly.uniforms.uWobble, { value: 1 }, { value: 0, duration: 1.4, ease: 'power3.out', overwrite: true })
  }, [fill])

  const poke = () => {
    const jelly = jellyRef.current
    if (!jelly || reducedMotion()) return
    gsap.fromTo(jelly.uniforms.uWobble, { value: 0.7 }, { value: 0, duration: 1, ease: 'power3.out', overwrite: true })
  }

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size }}
      onPointerEnter={poke}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
    >
      {/* Wrapped, because the ring sets its own position and would push the number down. */}
      {!ready && (
        <span className="absolute inset-0">
          <ProgressRing percent={percent} size={size} stroke={Math.round(size / 9)} />
        </span>
      )}
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full ${ready ? '' : 'invisible'}`} />
      {/* Nudged left: the slanted figures lean to the right of the ball's middle. */}
      <span
        className={`relative -left-[0.1em] font-hand font-bold leading-none tabular-nums text-graphite [text-shadow:0_0_6px_#FFFEF7,0_0_2px_#FFFEF7] ${
          onInk ? 'dark:[text-shadow:0_0_5px_#FFFEF7]' : 'dark:text-paper dark:[text-shadow:0_0_2px_#101722,0_0_3px_#101722,0_0_6px_#101722]'
        }`}
      >
        {children}
      </span>
    </span>
  )
}
