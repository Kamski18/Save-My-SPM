import { Link } from 'react-router-dom'
import { ArrowBigUp } from 'lucide-react'
import { useT } from '../../lib/i18n'

// What students do in the community, as three notes pinned up on one string.
// They are drawings, not posts: nothing here may look like something a real
// student wrote.

const ink = 'block h-2.5 rounded-full bg-graphite/25'

function AskArt() {
  return (
    <span className="flex items-end gap-3">
      <span className="font-hand text-[5.5rem] font-bold leading-[0.7]">?</span>
      <span className="grid flex-1 gap-2 pb-1">
        <span className={`${ink} w-full`} />
        <span className={`${ink} w-3/5`} />
      </span>
    </span>
  )
}

function AnswerArt() {
  return (
    <span className="flex items-center gap-3">
      <ArrowBigUp className="h-11 w-11 shrink-0 fill-doodle-green" strokeWidth={1.75} />
      <span className="grid flex-1 gap-2">
        <span className={`${ink} w-4/5`} />
        <span className={`${ink} w-full`} />
        <span className={`${ink} w-1/2`} />
      </span>
    </span>
  )
}

function ChallengeArt() {
  const player = (color) => (
    <svg viewBox="0 0 48 48" className="h-14 w-14" stroke="#2B3A55" strokeWidth="2.5">
      <path d="M6 46c1-12 8-17 18-17s17 5 18 17z" fill={color} />
      <circle cx="24" cy="17" r="11" fill="#FFFEF7" />
      <path d="M20 16v1M28 16v1M20 21c2 2 6 2 8 0" fill="none" strokeLinecap="round" />
    </svg>
  )
  return (
    <span className="flex items-end justify-center gap-2">
      {player('#3A7BD5')}
      <span className="pb-3 font-hand text-[2rem] font-bold leading-none">vs</span>
      {player('#E8554E')}
    </span>
  )
}

const NOTES = [
  { to: '/community', label: 'landing_ask', Art: AskArt, tint: 'bg-highlight-blue', tilt: '-rotate-2' },
  { to: '/community', label: 'landing_answer', Art: AnswerArt, tint: 'bg-highlight-green', tilt: 'rotate-[1.5deg] sm:mt-14' },
  { to: '/challenges', label: 'landing_challenge', Art: ChallengeArt, tint: 'bg-highlight-orange', tilt: '-rotate-1 sm:mt-4' },
]

export default function NoticeBoard() {
  const { t } = useT()
  return (
    <div className="relative">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] hidden h-28 w-full overflow-visible sm:block"
      >
        <path
          d="M16.5 4C27 24 40 26 50 24M50 24C62 30 74 22 83.5 9"
          fill="none"
          stroke="#E8554E"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <ul className="grid gap-5 sm:grid-cols-3 sm:items-start sm:gap-6">
        {NOTES.map(({ to, label, Art, tint, tilt }) => (
          <li key={label} className={`reveal ${tilt} max-sm:odd:mr-10 max-sm:even:ml-10`}>
            <Link
              to={to}
              className={`tap-card relative flex h-full flex-col justify-between gap-7 rounded-[4px] border-2 border-graphite p-5 pt-8 text-graphite shadow-note hover:shadow-lift sm:min-h-56 ${tint}`}
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-2 z-[2] h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-graphite bg-doodle-red"
              />
              <span aria-hidden="true">
                <Art />
              </span>
              <span className="font-hand text-[1.75rem] font-bold leading-[0.95]">{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
