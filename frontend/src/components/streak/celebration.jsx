import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Flame, Share2, X } from 'lucide-react'
import StoryShare from './story-share'
import { NEW_DAY_EVENT } from '../../lib/streak'
import { parseDay } from '../../lib/assignments'
import { getPaperRecord } from '../../lib/trials'
import { dateLocale, useT } from '../../lib/i18n'

// The first time each day that some studying counts, a card pops in under the
// header, clear of the buttons at the foot of a paper, with the flame, the new
// number and the week filling in, over a burst of confetti. It offers the story
// picture and goes away on its own.

const CONFETTI = ['#E8554E', '#3A7BD5', '#4CAF78', '#F59E42', '#9B6DFF', '#F7C02F']
const STAY = 6000

// In the middle of a paper is no time for a party: it waits for the results, or
// for the student to leave the paper.
function inPaper(path) {
  const [, trialId, paperId] = /^\/trials\/([^/]+)\/paper\/([^/]+)/.exec(path) || []
  return Boolean(trialId) && !getPaperRecord(trialId, paperId)?.draft?.finished
}

function cheerKey(n) {
  if (n === 1) return 'cheer_first'
  if ([30, 50, 100, 150, 200, 365].includes(n)) return 'cheer_big'
  if (n === 7) return 'cheer_week'
  if (n % 7 === 0) return 'cheer_weeks'
  if (n === 3) return 'cheer_three'
  return 'cheer_more'
}

export default function StreakCelebration() {
  const { t, lang } = useT()
  const [streak, setStreak] = useState(null)
  const [sharing, setSharing] = useState(null)
  const [shown, setShown] = useState(0)
  const timer = useRef(0)
  const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const { pathname } = useLocation()
  const waiting = useRef(null)
  useEffect(() => {
    const release = () => {
      if (!waiting.current || inPaper(pathname)) return
      setStreak(waiting.current)
      setShown(Math.max(waiting.current.current - 1, 0))
      waiting.current = null
    }
    const onDay = (event) => {
      waiting.current = event.detail
      release()
    }
    release()
    window.addEventListener(NEW_DAY_EVENT, onDay)
    window.addEventListener('sms-trials-changed', release)
    return () => {
      window.removeEventListener(NEW_DAY_EVENT, onDay)
      window.removeEventListener('sms-trials-changed', release)
    }
  }, [pathname])

  // The number ticks over to the new day after the flame lands.
  useEffect(() => {
    if (!streak) return undefined
    const tick = setTimeout(() => setShown(streak.current), calm ? 0 : 650)
    timer.current = setTimeout(() => setStreak(null), STAY)
    return () => {
      clearTimeout(tick)
      clearTimeout(timer.current)
    }
  }, [streak, calm])

  const close = () => setStreak(null)
  const hold = () => clearTimeout(timer.current)

  return (
    <>
      {streak && (
        <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden print:hidden" data-testid="streak-celebration">
          {!calm &&
            Array.from({ length: 42 }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="confetti absolute top-[-4vh] block h-3 w-2 rounded-[2px]"
                style={{
                  left: `${(index * 37) % 100}%`,
                  background: CONFETTI[index % CONFETTI.length],
                  animationDelay: `${(index % 7) * 70}ms`,
                  animationDuration: `${1700 + ((index * 53) % 900)}ms`,
                  '--drift': `${((index * 29) % 120) - 60}px`,
                  '--spin': `${360 + ((index * 47) % 540)}deg`,
                }}
              />
            ))}

          <div
            role="status"
            onPointerEnter={hold}
            onFocus={hold}
            className="streak-pop pointer-events-auto absolute inset-x-3 top-20 mx-auto max-w-sm rounded-[22px] border-2 border-graphite bg-paper p-5 text-graphite shadow-lift dark:border-paper/40 dark:bg-surface-dark dark:text-paper"
          >
            <button type="button" onClick={close} aria-label={t('dash_close')} className="tap absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 dark:text-paper/55 dark:hover:bg-white/10">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-4">
              <span className="streak-flame grid h-20 w-20 shrink-0 place-items-center rounded-full border-2 border-graphite bg-highlight-orange dark:border-paper/40">
                <Flame className="h-11 w-11 fill-doodle-orange text-graphite" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-2">
                  <span key={shown} className="streak-number font-hand text-[4.2rem] font-bold leading-[0.85] tabular-nums">
                    {shown}
                  </span>
                  <span className="font-print text-[17px] text-graphite-soft dark:text-paper/70">
                    {t(streak.current === 1 ? 'streak_day' : 'streak_days')}
                  </span>
                </p>
                <p className="mt-1 font-hand text-[1.6rem] font-bold leading-7">{t(cheerKey(streak.current), { n: streak.current, w: Math.floor(streak.current / 7) })}</p>
              </div>
            </div>

            <ol className="mt-4 grid grid-cols-7 max-sm:hidden gap-1.5" aria-hidden="true">
              {streak.week.map(({ day, studied, today }, index) => (
                <li key={day} className="grid justify-items-center gap-1">
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full border-2 ${
                      studied ? 'border-graphite bg-highlight-orange text-graphite dark:border-paper/30' : 'border-graphite/20 dark:border-paper/20'
                    } ${today ? 'streak-today' : ''}`}
                    style={today ? { animationDelay: `${400 + index * 20}ms` } : undefined}
                  >
                    {studied && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  <span className={`font-print text-[13px] leading-4 ${today ? '' : 'text-graphite-muted dark:text-paper/50'}`}>
                    {parseDay(day).toLocaleDateString(dateLocale(lang), { weekday: 'narrow' })}
                  </span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => {
                setSharing(streak)
                close()
              }}
              data-testid="celebration-share"
              className="tap btn btn-primary mt-4 w-full"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              {t('story_make')}
            </button>
          </div>
        </div>
      )}
      {sharing && <StoryShare streak={sharing} onClose={() => setSharing(null)} />}
    </>
  )
}
