import { useEffect, useRef, useState } from 'react'
import { Clock3 } from 'lucide-react'
import { formatElapsed } from '../../lib/trials'
import { useT } from '../../lib/i18n'

// Timed or not is a habit, so the choice is kept for the next paper.
const PACE_KEY = 'sms-paper-pace'

export function usePace() {
  const [timed, setTimed] = useState(() => {
    try {
      return localStorage.getItem(PACE_KEY) !== 'relaxed'
    } catch {
      return true
    }
  })
  const choose = (value) => {
    setTimed(value)
    try {
      localStorage.setItem(PACE_KEY, value ? 'timed' : 'relaxed')
    } catch {
      // It is asked again next time.
    }
  }
  return { timed, choose }
}

// Seconds spent on the paper, carried over a reload. It lives in a ref, so a
// tick redraws the clock and not the whole paper. Nothing counts until
// `running`: the clock starts with the first answer.
export function useClock(saved, running) {
  const seconds = useRef(Number(saved) > 0 ? Number(saved) : 0)
  useEffect(() => {
    if (!running) return undefined
    const from = Date.now() - seconds.current * 1000
    const id = setInterval(() => {
      seconds.current = Math.floor((Date.now() - from) / 1000)
    }, 250)
    return () => clearInterval(id)
  }, [running])
  return seconds
}

// Time left, as in the exam hall; once it runs out, the time over.
export function PaperClock({ clock, limit }) {
  const { t } = useT()
  const [now, setNow] = useState(clock.current)
  useEffect(() => {
    const id = setInterval(() => setNow(clock.current), 500)
    return () => clearInterval(id)
  }, [clock])

  const over = limit > 0 && now >= limit
  const text = limit > 0 ? `${over ? '+' : ''}${formatElapsed(Math.abs(limit - now))}` : formatElapsed(now)
  return (
    <span
      role="timer"
      aria-label={over ? `${t('mcq_timeUp')}, ${text}` : limit > 0 ? t('pp_timeLeft', { time: text }) : t('mcq_elapsed', { time: text })}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap font-print text-[18px] tabular-nums ${over ? 'bad' : 'text-graphite dark:text-paper'}`}
    >
      <Clock3 className="h-[18px] w-[18px] opacity-70" aria-hidden="true" />
      {text}
      {over && <span className="text-[16px]">{t('mcq_timeUp')}</span>}
    </span>
  )
}
