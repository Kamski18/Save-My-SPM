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

  useEffect(() => {
    let live = true
    let observer
    import('./jelly-scene')
      .then(({ createJelly }) => {
        if (!live || !canvasRef.current) return
        const jelly = createJelly(canvasRef.current, { dark: document.documentElement.classList.contains('dark') })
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
      {!ready && <ProgressRing percent={percent} size={size} stroke={Math.round(size / 9)} className="absolute inset-0" />}
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full ${ready ? '' : 'invisible'}`} />
      <span className="relative font-hand font-bold leading-none tabular-nums [text-shadow:0_0_6px_#FFFEF7,0_0_2px_#FFFEF7] dark:[text-shadow:0_0_6px_#101722]">
        {children}
      </span>
    </span>
  )
}
