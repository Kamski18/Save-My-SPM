import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarClock, CalendarPlus, Check, FileText, Heart, Target, X } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import ToolCard from './ToolCard'
import BookCover from '../ui/subject-art'
import { SUBJECTS } from '../../content/subjects'
import { TRIALS, getTrialPaper, trialPlace, trialSubjectName } from '../../content/trials'
import { latestRuns } from '../../lib/insights'
import { useStudyHistory } from '../../lib/attempt-rows'
import { chapterProgress, useNoteProgress } from '../../lib/note-progress'
import { planIt, usePlan } from '../../lib/plan'
import { useSaved } from '../../lib/saved'
import { useBookmarks } from '../../lib/hooks'
import { dismiss, readDismissed, suggestionsFor, useLastChapter } from '../../lib/study-loop'
import { paperPath, paperProgress } from '../../lib/trials'
import { useT } from '../../lib/i18n'
import { burst, gsap, popAway, reducedMotion } from '../../lib/motion'

const subjectOf = (slug) => SUBJECTS.find((subject) => subject.slug === slug)
const chapterOf = (subject, chapter) => CATALOG[subject]?.chapters.find((item) => item.slug === chapter)

// Trial papers a student started and left: the newest first.
function unfinishedPapers(records) {
  const out = []
  for (const trial of TRIALS) {
    for (const paper of trial.papers || []) {
      const record = records?.[trial.id]?.[paper.id]
      if (!record) continue
      const progress = paperProgress(record, getTrialPaper(trial.id, paper.id) || paper)
      if (progress.finished || !progress.started) continue
      out.push({
        to: paperPath(trial.id, paper.id),
        title: `${trialSubjectName(trial.subject)} · ${trialPlace(trial)}`,
        detail: paper.name || paper.title || paper.id,
        percent: progress.percent,
        at: record.updatedAt || '',
      })
    }
  }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

const KIND = {
  continue: { icon: BookOpen, tint: 'bg-highlight-blue', label: 'loop_continue' },
  weak: { icon: Target, tint: 'bg-highlight-pink', label: 'loop_weak' },
  paper: { icon: FileText, tint: 'bg-highlight-orange', label: 'loop_paper' },
  deadline: { icon: CalendarClock, tint: 'bg-highlight-green', label: 'loop_deadline' },
}

// The row above the board: what to do today, worked out from the chapter
// left open, the subtopics that went worst, a paper left halfway and the next
// deadline. One tap puts a suggestion on today's plan; the X hides it till
// tomorrow.
export function TodayStrip({ today, deadline }) {
  const { t } = useT()
  const { rows, records } = useStudyHistory()
  const last = useLastChapter()
  const notes = useNoteProgress()
  const [plan] = usePlan()
  const [, redraw] = useState(0)
  const stripRef = useRef(null)

  const lastChapter = last && chapterOf(last.subject, last.chapter)
  const lastProgress = lastChapter ? chapterProgress(notes, last.subject, lastChapter) : null
  const items = suggestionsFor({
    rows: latestRuns(rows),
    papers: unfinishedPapers(records),
    deadline,
    last: last && { ...last, title: lastChapter?.title || last.title },
    lastProgress: lastProgress && { done: lastProgress.done, total: lastProgress.total },
    plan,
    dismissed: readDismissed(today),
  })
  const shown = items.length > 0
  // The cards arrive once the history has loaded, so they bounce in on their own.
  useGSAP(
    () => {
      if (!shown || reducedMotion()) return
      gsap.from('li', { y: 26, scale: 0.9, rotation: () => gsap.utils.random(-3, 3), autoAlpha: 0, duration: 0.65, ease: 'back.out(1.8)', stagger: 0.07, clearProps: 'all' })
    },
    { scope: stripRef, dependencies: [shown] },
  )
  if (!shown) return null

  const describe = (item) => {
    if (item.kind === 'weak') {
      const [, subject, chapter] = item.to.split('?')[0].split('/').filter(Boolean)
      const chapterTitle = chapterOf(subject, chapter)?.title || ''
      const topic = item.title === chapter ? '' : item.title.replace(/^[\d.]+\s+/, '')
      return {
        subject,
        title: topic || chapterTitle,
        detail: topic ? chapterTitle : subjectOf(subject)?.name.en || '',
        meta: t('loop_score', { n: item.percent }),
      }
    }
    if (item.kind === 'continue') {
      return { subject: item.subject, title: item.title, detail: subjectOf(item.subject)?.name.en || '', meta: item.percent ? t('loop_read', { n: item.percent }) : null }
    }
    if (item.kind === 'paper') return { title: item.title, detail: item.detail, meta: t('loop_done', { n: item.percent }) }
    return { title: item.title, detail: t(item.days === 1 ? 'loop_dayLeft' : 'loop_daysLeft', { n: item.days }) }
  }

  return (
    <section ref={stripRef} aria-labelledby="today-strip" className="mt-6">
      <h2 id="today-strip" className="font-hand text-[1.6rem] font-bold leading-none text-graphite dark:text-paper">
        {t('loop_title')}
      </h2>
      <ul className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-4">
        {items.map((item) => {
          const kind = KIND[item.kind]
          const Icon = kind.icon
          const info = describe(item)
          const subject = info.subject && subjectOf(info.subject)
          return (
            <li
              key={item.id}
              data-suggestion={item.kind}
              className="sheet sheet-hover-lift relative flex w-[16.5rem] shrink-0 snap-start flex-col gap-2 p-3.5 sm:w-auto"
            >
              <div className="flex items-center gap-2 pr-7">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-graphite ${kind.tint} dark:border-paper/40`}>
                  <Icon className="h-4 w-4 text-graphite" aria-hidden="true" />
                </span>
                <span className="small-print !text-[14px]">{t(kind.label)}</span>
              </div>
              <div className="flex min-w-0 items-start gap-3">
                {subject && <BookCover name={subject.name.en} mini className="h-12 w-9 shrink-0" />}
                <div className="min-w-0">
                  <p className="line-clamp-2 font-print text-[17px] leading-5 text-graphite dark:text-paper">{info.title}</p>
                  {info.detail && <p className="mt-0.5 truncate font-print text-[14px] text-graphite-muted dark:text-paper/60">{info.detail}</p>}
                </div>
              </div>
              {info.meta && <p className="font-print text-[14px] text-graphite-soft dark:text-paper/70">{info.meta}</p>}
              <div className="mt-auto flex items-center gap-2 pt-1">
                <Link to={item.to} className="tap btn btn-sm btn-primary">
                  {t(item.kind === 'continue' ? 'loop_open' : item.kind === 'weak' ? 'loop_practise' : item.kind === 'paper' ? 'loop_finish' : 'loop_papers')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {item.kind !== 'deadline' && (
                  <button
                    type="button"
                    data-plan-suggestion
                    onClick={(event) => {
                      burst(event.currentTarget, { count: 14, spread: 54 })
                      const card = event.currentTarget.closest('li')
                      setTimeout(
                        () => popAway(card, () => planIt({ to: item.to, title: info.title, subject: subjectOf(info.subject)?.name.en || '', due: today })),
                        180,
                      )
                    }}
                    className="tap btn btn-sm btn-quiet"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    {t('loop_plan')}
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-label={t('loop_hide')}
                title={t('loop_hide')}
                onClick={(event) =>
                  popAway(event.currentTarget.closest('li'), () => {
                    dismiss(item.id, today)
                    redraw((value) => value + 1)
                  })
                }
                className="tap absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-graphite-muted hover:text-graphite dark:text-paper/50 dark:hover:text-paper"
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
  const { t } = useT()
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
                  <span className="min-w-0 flex-1 truncate font-print text-[16px] text-graphite dark:text-paper">{chapter.title}</span>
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
