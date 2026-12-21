import { useEffect, useState } from 'react'
import { HelpCircle, MessageSquare, ThumbsUp } from 'lucide-react'
import { loadLeaderboard, rankLeaderboard } from '../../lib/explanations'
import { useT } from '../../lib/i18n'
import Avatar from '../ui/avatar'

const MEDALS = ['bg-highlight-yellow', 'bg-graphite/10 dark:bg-paper/20', 'bg-highlight-orange']

function Count({ icon: Icon, value, label }) {
  return (
    <span className="inline-flex items-center gap-1 small-print tabular-nums" title={label}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {value || 0}
      <span className="sr-only">{label}</span>
    </span>
  )
}

// One read of the aggregate view; ranking is client-side. The bar is each
// reader's points against whoever is in first place.
export default function Leaderboard() {
  const { t } = useT()
  const [rows, setRows] = useState(null)

  useEffect(() => {
    let live = true
    loadLeaderboard().then((data) => {
      if (live) setRows(data)
    })
    return () => {
      live = false
    }
  }, [])

  const ranked = rankLeaderboard(rows || [])
  const top = Math.max(1, ranked[0]?.points || 0)

  return (
    <section aria-labelledby="leaderboard-title" className="sheet min-w-0 p-5">
      <h2 id="leaderboard-title" className="title-section">
        {t('leaderboard_title')}
      </h2>
      {rows && !ranked.length && <p className="mt-3 small-print">{t('leaderboard_empty')}</p>}
      <ol className="mt-4 grid gap-3.5">
        {ranked.map((row, position) => (
          <li key={row.user_id || row.username} className="flex items-center gap-3">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-hand text-[20px] font-bold leading-none ${MEDALS[position] || ''} ${position === 0 || position === 2 ? 'text-graphite' : 'text-graphite dark:text-paper'}`}>
              {position + 1}
            </span>
            <Avatar name={row.username} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate font-print text-[17.5px] leading-6 text-graphite dark:text-paper">{row.username}</span>
                <span className="title-card tabular-nums">
                  {row.points}
                  <span className="sr-only"> {t('leaderboard_points')}</span>
                </span>
              </span>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-graphite/10 dark:bg-paper/15">
                <span
                  className="block h-full rounded-full bg-doodle-blue"
                  style={{ width: `${Math.max(0, (row.points / top) * 100)}%` }}
                />
              </span>
              <span className="mt-1 flex gap-3.5">
                <Count icon={HelpCircle} value={row.questions} label={t('leaderboard_questions')} />
                <Count icon={MessageSquare} value={row.explanations} label={t('leaderboard_explanations')} />
                <Count icon={ThumbsUp} value={row.likes} label={t('leaderboard_likes')} />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
