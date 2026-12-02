import { useEffect, useState } from 'react'
import { ArrowBigDown, ArrowBigUp, Trophy } from 'lucide-react'
import { loadLeaderboard, mostLiked, rankLeaderboard } from '../../lib/explanations'

const COPY = {
  title: 'Leaderboard',
  lead: 'Readers who send questions and explain them well.',
  most: 'Most liked',
  likes: 'likes',
  points: 'Points',
  empty: 'Nobody has contributed yet. The first explanation puts you here.',
  note: '3 points per explanation, 1 per question, 2 per like, -1 per dislike.',
}

// One read of the aggregate view; ranking and points are computed here so the
// weights live beside the code that explains them.
export default function Leaderboard() {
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

  if (rows === null) return null

  if (!rows.length) {
    return (
      <section>
        <Heading />
        <p className="mt-2 text-[12px] leading-6 text-graphite-muted dark:text-paper/45">{COPY.empty}</p>
      </section>
    )
  }

  const ranked = rankLeaderboard(rows)
  const top = mostLiked(rows)

  return (
    <section>
      <Heading />

      {top && (
        <div className="mt-3 flex items-center gap-2 border border-school/25 bg-school-50/60 px-3 py-2 dark:border-school-light/25 dark:bg-school-light/[0.07]">
          <Trophy className="h-3.5 w-3.5 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
          <span className="min-w-0 truncate text-[12px] text-graphite dark:text-paper">
            <span className="font-print text-graphite-muted dark:text-paper/50">{COPY.most} · </span>
            <b className="font-semibold">{top.username}</b> · {top.likes} {COPY.likes}
          </span>
        </div>
      )}

      <table className="mt-3 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-rule text-[10px] uppercase tracking-wide text-graphite-muted dark:border-rule-dark dark:text-paper/40">
            <th scope="col" className="w-6 pb-1 font-print font-normal">
              #
            </th>
            <th scope="col" className="pb-1 font-print font-normal">
              Reader
            </th>
            <th scope="col" className="pb-1 text-right font-print font-normal" title="Questions in approved community papers">
              Q
            </th>
            <th scope="col" className="pb-1 text-right font-print font-normal" title="Explanations given">
              Expl
            </th>
            <th scope="col" className="pb-1 text-right font-print font-normal" title="Likes and dislikes received">
              Votes
            </th>
            <th scope="col" className="pb-1 text-right font-print font-normal">
              {COPY.points}
            </th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((row, position) => (
            <tr
              key={row.user_id || row.username}
              className="border-b border-rule/60 text-[12px] text-graphite-soft dark:border-rule-dark/60 dark:text-paper/65"
            >
              <td className="py-1.5 tabular-nums text-graphite-muted dark:text-paper/35">{position + 1}</td>
              <td className="max-w-[9rem] truncate py-1.5 font-print text-graphite dark:text-paper">
                {row.username}
              </td>
              <td className="py-1.5 text-right tabular-nums">{row.questions || '–'}</td>
              <td className="py-1.5 text-right tabular-nums">{row.explanations || '–'}</td>
              <td className="whitespace-nowrap py-1.5 text-right tabular-nums">
                <span className="inline-flex items-center justify-end gap-1 text-emerald-700 dark:text-emerald-300">
                  <ArrowBigUp className="h-3 w-3" aria-hidden="true" />
                  {row.likes}
                </span>
                <span className="ml-1.5 inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                  <ArrowBigDown className="h-3 w-3" aria-hidden="true" />
                  {row.dislikes}
                </span>
              </td>
              <td className="py-1.5 text-right font-semibold tabular-nums text-graphite dark:text-paper">
                {row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-2 text-[10px] leading-4 text-graphite-muted dark:text-paper/35">{COPY.note}</p>
    </section>
  )
}

function Heading() {
  return (
    <div className="flex items-center gap-2 border-b border-rule pb-2 dark:border-rule-dark">
      <Trophy className="h-3 w-3 text-school dark:text-school-light" aria-hidden="true" />
      <h2 className="text-[12px] font-print text-graphite dark:text-paper">{COPY.title}</h2>
      <span className="ml-auto hidden text-[10px] text-graphite-muted dark:text-paper/35 sm:inline">
        {COPY.lead}
      </span>
    </div>
  )
}
