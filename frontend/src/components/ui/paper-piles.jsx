import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../../lib/i18n'
import { subjectId, subjectName } from '../../lib/subject-name'
import { subjectVars } from '../../lib/subject-looks'
import { SubjectArt } from './subject-art'

// The past papers as piles on a desk, one sheet for every paper there is. The
// numbers come from the paper list itself, which is fetched only when the desk
// comes near the screen, so it never weighs down the first page load.
async function countPapers() {
  const { TRIALS, trialSubjectName } = await import('../../content/trials')
  const counts = new Map()
  for (const trial of TRIALS) {
    const name = trialSubjectName(trial.subject)
    counts.set(name, (counts.get(name) || 0) + trial.papers.length)
  }
  const years = TRIALS.map((trial) => trial.year)
  return {
    piles: [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    total: [...counts.values()].reduce((sum, count) => sum + count, 0),
    from: Math.min(...years),
    to: Math.max(...years),
  }
}

// Sheets never land quite square on each other. Fixed, so nothing shifts between
// two draws.
const NUDGE = [0, 3, -2, 1, -3, 2, -1, 3, 0, -2]

function Pile({ name, count }) {
  const { t, lang } = useT()
  const id = subjectId(name)
  const title = subjectName(name, lang)
  return (
    <li className="desk-spot" style={subjectVars(id)}>
      <Link
        to={`/trials?subject=${encodeURIComponent(name)}`}
        className="group flex h-full flex-col justify-end rounded-lg"
      >
        <span aria-hidden="true" className="desk-pile">
          <span className="font-hand text-[2rem] font-bold leading-none tabular-nums">{count}</span>
          <span className="desk-top transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transition-none">
            <SubjectArt name={id} className="h-7 w-7" />
          </span>
          {Array.from({ length: count }, (_, index) => (
            <span key={index} className="desk-sheet" style={{ '--x': `${NUDGE[(index * 7 + count) % NUDGE.length]}px` }} />
          ))}
        </span>
        <span className="desk-name">
          {title}
          <span className="sr-only">, {t(count === 1 ? 'pp_paperCountOne' : 'pp_paperCount', { n: count })}</span>
        </span>
      </Link>
    </li>
  )
}

export default function PaperPiles() {
  const { t } = useT()
  const ref = useRef(null)
  const [papers, setPapers] = useState(null)

  useEffect(() => {
    let live = true
    const load = () =>
      countPapers()
        .then((result) => live && setPapers(result))
        .catch(() => {})
    if (!('IntersectionObserver' in window)) {
      load()
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        load()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(ref.current)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className="desk">
      <div className="desk-words">
        <h2 className="title-page">{t('landing_papersTitle')}</h2>
        <p className="mt-3 min-h-7 font-print text-[20px] leading-7 text-graphite-soft dark:text-paper/75">
          {papers ? t('landing_papersLead', { n: papers.total, from: papers.from, to: papers.to }) : t('landing_papersFree')}
        </p>
        <Link to="/trials" className="tap btn btn-quiet mt-5">
          {t('landing_papersOpen')}
        </Link>
      </div>
      <ul className="desk-row" data-ready={Boolean(papers)}>
        {papers?.piles.map((pile) => <Pile key={pile.name} {...pile} />)}
      </ul>
    </div>
  )
}
