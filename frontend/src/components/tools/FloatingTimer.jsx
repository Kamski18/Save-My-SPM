import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import TimerBar, { useTimerTask } from './TimerBar'
import { focusOnTask, useClock } from '../../lib/clock'
import { isUnderWay } from '../../lib/timer'

// The timer bar on every page but the dashboard, which has its own, and an open
// past paper, which has a clock and buttons of its own down there. The timer goes
// on under both.
export default function FloatingTimer({ pathname }) {
  const navigate = useNavigate()
  const clock = useClock()
  const { item, asking } = useTimerTask()
  const running = clock.endsAt !== null
  // One paused here stays, to be started again. One left paused on the dashboard
  // does not follow the student around.
  const seen = useRef(false)
  if (running) seen.current = true
  if (!isUnderWay(clock) || (pathname === '/dashboard' && !running)) seen.current = false

  // A task ticked off or deleted anywhere is let go of.
  useEffect(() => {
    if (clock.focusId && !item) focusOnTask(null)
  }, [clock.focusId, item])

  if (pathname === '/dashboard' || /^\/trials\/[^/]+\/paper\//.test(pathname)) return null
  if (!asking && !(isUnderWay(clock) && seen.current)) return null
  return (
    <TimerBar
      small
      onOpen={() => {
        navigate('/dashboard')
        // The dashboard opens at the top; go on to the timer once it is there.
        const until = Date.now() + 5000
        const look = () => {
          if (document.querySelector('[data-board]')) window.dispatchEvent(new CustomEvent('sms-show-tile', { detail: 'timer' }))
          else if (Date.now() < until) requestAnimationFrame(look)
        }
        requestAnimationFrame(look)
      }}
    />
  )
}
