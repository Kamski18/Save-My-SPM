import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarClock, CalendarPlus, Check, FileText, Heart, Target, X } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import ToolCard from './ToolCard'
import BookCover from '../ui/subject-art'
import { SUBJECTS } from '../../content/subjects'
import { TRIALS, getTrialPaper, trialPlace } from '../../content/trials'
import { daysUntil } from '../../lib/assignments'
import { latestRuns } from '../../lib/insights'
import { useStudyHistory } from '../../lib/attempt-rows'
import { chapterProgress, useNoteProgress } from '../../lib/note-progress'
import { planIt, usePlan } from '../../lib/plan'
import { useSaved } from '../../lib/saved'
import { useBookmarks } from '../../lib/hooks'
import { dismiss, readDismissed, suggestionsFor, useLastChapter } from '../../lib/study-loop'
import { useSetup } from '../../lib/setup'
import { chaptersOf, slugsOf, untouchedPapers } from '../../lib/shelf'
import { subjectId, subjectName } from '../../lib/subject-name'
import { paperPath, paperProgress } from '../../lib/trials'
import { usePaperName } from '../trials/paper-tile'
import { useT } from '../../lib/i18n'
import { burst, gsap, popAway, reducedMotion } from '../../lib/motion'

const subjectOf = (slug) => SUBJECTS.find((subject) => subject.slug === slug)
const chapterOf = (subject, chapter) => CATALOG[subject]?.chapters.find((item) => item.slug === chapter)

// Trial papers a student started and left: the newest first.
function unfinishedPapers(records, paperName) {
  const out = []
  for (const trial of TRIALS) {
    for (const paper of trial.papers || []) {
      const record = records?.[trial.id]?.[paper.id]
      if (!record) continue
      const progress = paperProgress(record, getTrialPaper(trial.id, paper.id) || paper)
      if (progress.finished || !progress.started) continue
      out.push({
        to: paperPath(trial.id, paper.id),
        subject: subjectId(trial.subject),
        title: `${trialPlace(trial)} ${trial.year}, ${paperName(paper)}`,
        percent: progress.percent,
        at: record.updatedAt || '',
      })
    }
  }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

const KIND = {
  continue: { icon: BookOpen, tint: 'bg-highlight-blue', label: 'loop_continue', action: 'loop_open' },
  weak: { icon: Target, tint: 'bg-highlight-pink', label: 'loop_weak', action: 'loop_practise' },
  paper: { icon: FileText, tint: 'bg-highlight-orange', label: 'loop_paper', action: 'loop_finish' },
  deadline: { icon: CalendarClock, tint: 'bg-highlight-green', label: 'loop_deadline', action: 'loop_papers' },
  start: { icon: BookOpen, tint: 'bg-highlight-green', label: 'flow_startChapter', action: 'trials_start' },
  try: { icon: FileText, tint: 'bg-highlight-yellow', label: 'flow_tryPaper', action: 'flow_try' },
}

// A different one of the student's subjects each day.
const turn = (list, day) => list.map((_, index) => list[(day + index) % list.length])

// What to do next, worked out from the chapter left open, the subtopics that
// went worst, a paper left halfway, the next deadline and the subjects picked in
// the setup. Each item carries the words to show. `paper` is one to fall back on
// when there is nothing else at all.
export function useSuggestions(today, deadline) {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const { rows, records, loading } = useStudyHistory()
  const last = useLastChapter()
  const notes = useNoteProgress()
  const setup = useSetup()
  const [plan] = usePlan()
  const [, redraw] = useState(0)

  const day = Math.max(0, daysUntil(today, '2026-01-01'))
  const mine = setup.subjects
  const lastChapter = last && chapterOf(last.subject, last.chapter)
  const lastProgress = lastChapter ? chapterProgress(notes, last.subject, lastChapter) : null

  // Something new comes from a subject the plan has nothing for yet.
  const waiting = mine.filter((name) => !plan.some((item) => !item.done && item.subject === name))
  const start = turn(waiting, day)
    .map((name) => chaptersOf(name, { form: setup.form, lang }).find((item) => !chapterProgress(notes, item.subject, item.chapter).done))
    .find(Boolean)
  const tryPaper = turn(waiting, day + 1).map((name) => untouchedPapers(name, records, paperName)[0]).find(Boolean)
  const fresh = [
    start && { id: `start:${start.to}`, kind: 'start', subject: start.subject, title: start.title, to: start.to },
    tryPaper && { id: `try:${tryPaper.to}`, kind: 'try', ...tryPaper },
  ].filter(Boolean)

  const isMine = (item) => (!mine.length || mine.includes(item.subject) ? 0 : 1)
  const papers = unfinishedPapers(records, paperName).sort((a, b) => isMine(a) - isMine(b))

  const describe = (item) => {
    const words = { ...item, icon: KIND[item.kind].icon, tint: KIND[item.kind].tint, label: t(KIND[item.kind].label), action: t(KIND[item.kind].action) }
    if (item.kind === 'deadline') return { ...words, meta: t(item.days === 1 ? 'loop_dayLeft' : 'loop_daysLeft', { n: item.days }) }
    if (item.kind === 'paper') return { ...words, meta: t('loop_done', { n: item.percent }) }
    if (item.kind === 'try') return words
    const [, slug, chapter] = item.to.split('?')[0].split('/').filter(Boolean)
    const subject = subjectOf(slug)?.name.en || ''
    if (item.kind === 'weak') {
      const found = chapterOf(slug, chapter)
      const chapterTitle = (lang === 'ms' && found?.titleBm) || found?.title || ''
      const [id, ...label] = item.title.split(' ')
      const topic = item.title === chapter ? '' : (lang === 'ms' && found?.quizTopicsBm?.[id]) || label.join(' ')
      return { ...words, subject, title: topic || chapterTitle, meta: t('loop_score', { n: item.percent }) }
    }
    return { ...words, subject, meta: item.percent ? t('loop_read', { n: item.percent }) : null }
  }

  const items = suggestionsFor({
    rows: latestRuns(rows),
    papers,
    deadline,
    last: last && { ...last, title: (lang === 'ms' && lastChapter?.titleBm) || lastChapter?.title || last.title },
    lastProgress: lastProgress && { done: lastProgress.done, total: lastProgress.total },
    plan,
    dismissed: readDismissed(today),
    mine: mine.flatMap(slugsOf),
    fresh,
  }).map(describe)

  // The subject of the paper opened last, or any, a different one each day.
  const recent = Object.entries(records || {})
    .flatMap(([id, trial]) => Object.values(trial || {}).map((record) => ({ id, at: record?.updatedAt || '' })))
    .sort((a, b) => b.at.localeCompare(a.at))[0]
  const like = TRIALS.find((trial) => trial.id === recent?.id)
  const pool = [like && untouchedPapers(subjectId(like.subject), records, paperName), untouchedPapers('', records, paperName)].find((list) => list?.length)
  const paper = pool ? pool[like ? 0 : day % pool.length] : null

  return {
    items,
    paper: paper && { ...paper, meta: subjectName(paper.subject, lang) },
    history: { rows, loading },
    hide: (id) => {
      dismiss(id, today)
      redraw((value) => value + 1)
    },
  }
}

// The other suggestions, under the one thing to do now. Click one to open it;
// "Plan today" puts it on the plan instead, and the X hides it till tomorrow.
export function TodayStrip({ items, today, onHide }) {
  const { t } = useT()
  const stripRef = useRef(null)
  const shown = items.length > 0
  // The cards arrive once the history has loaded, so they bounce in on their own.
  useGSAP(
    () => {
      if (!shown || reducedMotion()) return
      gsap.from('li', { y: 26, scale: 0.9, rotation: () => gsap.utils.random(-3, 3), autoAlpha: 0, duration: 0.45, ease: 'back.out(1.8)', stagger: 0.06, clearProps: 'all' })
    },
    { scope: stripRef, dependencies: [shown] },
  )
  if (!shown) return null

  return (
    <section ref={stripRef} aria-labelledby="today-strip" className="mt-6">
      <h2 id="today-strip" className="font-hand text-[1.6rem] font-bold leading-none text-graphite dark:text-paper">
        {t('flow_more')}
      </h2>
      <ul className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li
              key={item.id}
              data-suggestion={item.kind}
              className="sheet sheet-link relative flex w-[16.5rem] shrink-0 snap-start flex-col gap-2 p-3.5 sm:w-auto"
            >
              <div className="flex items-center gap-2 pr-9">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-graphite ${item.tint} dark:border-paper/40`}>
                  <Icon className="h-4 w-4 text-graphite" aria-hidden="true" />
                </span>
                <span className="small-print">{item.label}</span>
              </div>
              <div className="flex min-w-0 items-start gap-3">
                {item.subject && <BookCover name={item.subject} mini className="h-12 w-9 shrink-0" />}
                <div className="min-w-0">
                  <Link
                    to={item.to}
                    className="line-clamp-2 break-words font-print text-[17.5px] leading-[1.35rem] text-graphite after:absolute after:inset-0 after:rounded-[16px] after:content-[''] dark:text-paper"
                  >
                    {item.title}
                  </Link>
                  {item.meta && <p className="mt-0.5 small-print">{item.meta}</p>}
                </div>
              </div>
              {item.kind !== 'deadline' && (
                <button
                  type="button"
                  data-plan-suggestion
                  onClick={(event) => {
                    burst(event.currentTarget, { count: 14, spread: 54 })
                    const card = event.currentTarget.closest('li')
                    setTimeout(() => popAway(card, () => planIt({ to: item.to, title: item.title, subject: item.subject || '', due: today })), 180)
                  }}
                  className="tap btn btn-sm btn-quiet relative z-[1] mt-auto self-start"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  {t('loop_plan')}
                </button>
              )}
              <button
                type="button"
                aria-label={`${t('loop_hide')}: ${item.title}`}
                title={t('loop_hide')}
                onClick={(event) => popAway(event.currentTarget.closest('li'), () => onHide(item.id))}
                className="tap absolute right-1 top-1 z-[1] grid h-11 w-11 place-items-center rounded-lg text-graphite-muted hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Saved chapters and questions, as a small dashboard tile: the menu no longer
// has its own Saved page link, so this is how students get back to them.
export function SavedTile() {
  const { t, lang } = useT()
  const { list: chapters } = useBookmarks()
  const { list: saved } = useSaved()
  const notes = useNoteProgress()
  const recent = chapters
    .slice(-3)
    .reverse()
    .map((id) => {
      const [subject, slug] = id.split('/')
      const chapter = chapterOf(subject, slug)
      return chapter ? { id, subject, chapter, progress: chapterProgress(notes, subject, chapter) } : null
    })
    .filter(Boolean)
  const questions = saved.filter((item) => item.kind === 'question').length
  const explanations = saved.filter((item) => item.kind === 'explanation').length

  return (
    <ToolCard id="saved" icon={Heart} tint="bg-highlight-pink" title={t('navSaved')} summary={chapters.length + saved.length || null}>
      {recent.length || saved.length ? (
        <>
          <ul className="mt-3 grid gap-1.5">
            {recent.map(({ id, subject, chapter, progress }) => (
              <li key={id}>
                <Link to={`/subject/${id}`} className="tap-row flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 hover:bg-graphite/5 dark:hover:bg-white/5">
                  <BookCover name={subjectOf(subject)?.name.en || ''} mini className="h-9 w-7 shrink-0" />
                  <span className="min-w-0 flex-1 break-words font-print text-[16px] text-graphite dark:text-paper">{(lang === 'ms' && chapter.titleBm) || chapter.title}</span>
                  {progress.complete ? (
                    <Check className="h-4 w-4 shrink-0 text-doodle-green" aria-label={t('loop_finished')} />
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex flex-wrap items-center justify-between gap-2 font-print text-[14px] text-graphite-muted dark:text-paper/60">
            <span>{t('loop_savedCount', { q: questions, e: explanations })}</span>
            <Link to="/bookmarks" className="tap-row inline-flex min-h-9 items-center gap-1 text-graphite underline underline-offset-4 dark:text-paper">
              {t('loop_seeAll')}
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-3 font-print text-[15.5px] leading-6 text-graphite-soft dark:text-paper/65">{t('loop_savedEmpty')}</p>
      )}
    </ToolCard>
  )
}
