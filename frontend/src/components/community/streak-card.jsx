import { useState } from 'react'
import { Flame, Share2 } from 'lucide-react'
import StoryShare from '../streak/story-share'
import { dayKey } from '../../lib/assignments'
import { recentOf, streakOf, useStudyDays, weekOf } from '../../lib/streak'
import { useT } from '../../lib/i18n'
import WeekDots from '../ui/week-dots'

// How many days in a row this student has studied, with the current week shown
// day by day.
export default function StreakCard({ userId }) {
  const { t } = useT()
  const today = dayKey(new Date())
  const days = useStudyDays(userId)
  const streak = streakOf(days, today)
  const { current, longest, studiedToday } = streak
  const [sharing, setSharing] = useState(null)

  return (
    <section aria-labelledby="streak-title" className="sheet p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 ${
            current > 0
              ? 'border-graphite bg-highlight-orange text-graphite dark:border-paper/30'
              : 'border-graphite/20 text-graphite-muted dark:border-paper/20 dark:text-paper/45'
          }`}
        >
          <Flame className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 id="streak-title" className="flex min-w-0 items-baseline gap-3" data-testid="streak-current">
          <span className="sr-only">{t('streak_title')}: </span>
          <span className="font-hand text-[3.4rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{current}</span>
          <span className="whitespace-nowrap font-print text-[17px] text-graphite-soft dark:text-paper/70">
            {t(current === 1 ? 'streak_day' : 'streak_days')}
          </span>
        </h2>
        <p className="ml-auto text-right small-print">{t('streak_longest', { n: longest })}</p>
      </div>
      <WeekDots week={weekOf(days, today)} className="mt-5" />
      {!studiedToday && <p className="mt-4 small-print">{t('streak_keepGoing')}</p>}
      {current > 0 && (
        <button type="button" onClick={() => setSharing({ ...streak, week: recentOf(days, today) })} className="tap btn btn-sm btn-quiet mt-4">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {t('story_open')}
        </button>
      )}
      {sharing && <StoryShare streak={sharing} onClose={() => setSharing(null)} />}
    </section>
  )
}
