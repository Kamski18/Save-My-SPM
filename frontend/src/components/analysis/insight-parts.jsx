import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import PlanButton from '../PlanButton'
import BookCover from '../ui/subject-art'
import { usePaperName } from '../trials/paper-tile'
import { bandOf } from '../ui/analysis-charts'
import { SUBJECTS } from '../../content/subjects'
import { TRIALS, trialPlace, trialSubjectName } from '../../content/trials/index.js'
import { dateLocale, useT } from '../../lib/i18n'
import { subjectId } from '../../lib/subject-name'
import { mergeSubjects } from '../../lib/insights'
import { paperPath, paperProgress } from '../../lib/trials'

const FILL = {
  good: 'bg-doodle-green',
  mid: 'bg-doodle-blue',
  bad: 'bg-doodle-red',
  thin: 'bg-graphite/30 dark:bg-paper/30',
}

// A score as a short filled bar, coloured by how it is going.
export function ScoreBar({ percent, answered = 99, className = '' }) {
  return (
    <span aria-hidden="true" className={`block h-2.5 overflow-hidden rounded-full bg-graphite/10 dark:bg-white/10 ${className}`}>
      <span
        className={`block h-full rounded-full ${FILL[bandOf(percent, answered)]}`}
        style={{ width: `${Math.max(3, percent)}%` }}
      />
    </span>
  )
}

function Score({ percent, answered }) {
  const band = bandOf(percent, answered)
  return (
    <span className={`w-12 shrink-0 text-right font-hand text-[1.55rem] font-bold leading-none tabular-nums ${band === 'bad' ? 'bad' : band === 'good' ? 'good' : 'text-graphite dark:text-paper'}`}>
      {percent}%
    </span>
  )
}

function Fold({ open }) {
  return (
    <ChevronDown
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 text-graphite-muted transition-transform duration-200 dark:text-paper/55 ${open ? 'rotate-180' : ''}`}
    />
  )
}

function subjectMeta(slug, lang) {
  const meta = SUBJECTS.find((subject) => subject.slug === slug)
  const english = meta?.name?.en || CATALOG[slug]?.title || slug
  return { cover: english, name: lang === 'ms' ? meta?.name?.bm || english : english }
}

function chapterMeta(subject, slug, lang) {
  const chapters = CATALOG[subject]?.chapters || []
  const index = chapters.findIndex((chapter) => chapter.slug === slug)
  const chapter = chapters[index]
  return {
    number: index + 1,
    title: (lang === 'ms' && chapter?.titleBm) || chapter?.title || slug,
    topicTitle: (topic) => (lang === 'ms' && chapter?.quizTopicsBm?.[topic.key]) || topic.label,
  }
}

// Where the student struggles: every subject they practised, weakest first,
// opening into its chapters and then the subtopics inside each chapter.
export function StruggleMap({ subjects: bySlug }) {
  const { t, lang } = useT()
  const subjects = mergeSubjects(bySlug, (slug) => subjectMeta(slug, 'en').cover)
  const [open, setOpen] = useState(() => new Set(subjects[0] ? [subjects[0].key] : []))
  const toggle = (key) =>
    setOpen((current) => {
      const next = new Set(current)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })

  if (!subjects.length) return null

  return (
    <div className="min-w-0" data-testid="struggle-map">
      <p className="mt-1 small-print">{t('insight_struggleHint')}</p>

      <ul className="mt-4 grid grid-cols-1 gap-2.5">
        {subjects.map((subject) => {
          const meta = subjectMeta(subject.slugs[0], lang)
          const forms = subject.slugs.length > 1
          const isOpen = open.has(subject.key)
          const weak = subject.chapters.filter((chapter) => bandOf(chapter.percentage, chapter.answered) === 'bad').length
          return (
            <li key={subject.key} className="sheet-quiet overflow-hidden">
              <button
                type="button"
                onClick={() => toggle(subject.key)}
                aria-expanded={isOpen}
                className="tap flex w-full items-center gap-3 p-2.5 text-left hover:bg-graphite/[0.03] dark:hover:bg-white/[0.04]"
              >
                <BookCover mini name={meta.cover} className="w-9" />
                <span className="grid min-w-0 flex-1 gap-1.5">
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="line-clamp-2 break-words pb-0.5 font-print text-[18px] leading-6 text-graphite dark:text-paper">{meta.name}</span>
                    {weak > 0 && (
                      <span className="shrink-0 max-sm:hidden rounded-full bg-doodle-red/15 px-2 font-print text-[13px] leading-5 text-[#B3362B] dark:text-[#F2A29A]">
                        {t(weak === 1 ? 'insight_weakChapter' : 'insight_weakChapters', { n: weak })}
                      </span>
                    )}
                  </span>
                  <ScoreBar percent={subject.percentage} answered={subject.answered} />
                </span>
                <Score percent={subject.percentage} answered={subject.answered} />
                <Fold open={isOpen} />
              </button>

              {isOpen && (
                <ul className="grid gap-1 border-t-2 border-graphite/10 px-2.5 pb-2.5 pt-2 dark:border-white/10">
                  {subject.chapters.map((chapter) => (
                    <ChapterRow key={`${chapter.subject}/${chapter.key}`} cover={meta.cover} chapter={chapter} showForm={forms} />
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function formOf(slug, lang) {
  const form = SUBJECTS.find((subject) => subject.slug === slug)?.form
  const number = String(form || '').replace('form-', '')
  return number ? (lang === 'ms' ? `T${number}` : `F${number}`) : ''
}

function ChapterRow({ cover, chapter, showForm }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false)
  const subject = chapter.subject
  const meta = chapterMeta(subject, chapter.key, lang)
  const to = `/subject/${subject}/${chapter.key}`
  const hasTopics = chapter.topics.length > 0

  return (
    <li className="rounded-xl">
      <div className="flex items-center gap-2.5 rounded-xl px-1.5 py-2 hover:bg-graphite/[0.03] dark:hover:bg-white/[0.04]">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={hasTopics ? open : undefined}
          disabled={!hasTopics}
          className="tap flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-default"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-graphite/[0.07] font-print text-[14px] text-graphite-soft dark:bg-white/10 dark:text-paper/70">
            {meta.number || '·'}
          </span>
          <span className="grid min-w-0 flex-1 gap-1">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className="line-clamp-2 break-words pb-0.5 font-print text-[16.5px] leading-5 text-graphite dark:text-paper">{meta.title}</span>
              {showForm && <span className="shrink-0 font-print text-[13px] text-graphite-muted dark:text-paper/55">{formOf(subject, lang)}</span>}
            </span>
            <ScoreBar percent={chapter.percentage} answered={chapter.answered} className="h-2" />
          </span>
          <span className="w-10 shrink-0 text-right font-print text-[15px] tabular-nums text-graphite-soft dark:text-paper/70">
            {chapter.percentage}%
          </span>
          {hasTopics ? <Fold open={open} /> : <span className="w-5" />}
        </button>
      </div>

      {open && (
        <ul className="mb-1 ml-3 grid sm:ml-[2.6rem] gap-1.5 border-l-2 border-dashed border-graphite/15 py-1 pl-3 dark:border-white/15">
          {chapter.topics.map((topic) => (
            <li key={topic.key} className="flex items-center gap-2.5">
              <span className="w-8 shrink-0 font-print text-[14px] tabular-nums text-graphite-muted dark:text-paper/55">{topic.key}</span>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="line-clamp-3 break-words pb-0.5 font-print text-[15.5px] leading-5 text-graphite dark:text-paper">{meta.topicTitle(topic)}</span>
                <ScoreBar percent={topic.percentage} answered={topic.answered} className="h-1.5" />
              </span>
              <span className="shrink-0 font-print text-[14px] tabular-nums text-graphite-soft dark:text-paper/65">
                {topic.earned}/{topic.total}
              </span>
              <PlanButton compact iconOnPhone to={to} title={`${topic.key} ${meta.topicTitle(topic)}`} subject={cover} />
            </li>
          ))}
          <li>
            <Link to={to} className="tap inline-flex items-center gap-1.5 py-1 font-print text-[15px] text-graphite underline decoration-highlight-orange decoration-2 underline-offset-4 dark:text-paper">
              {t('insight_openChapter')}
            </Link>
          </li>
        </ul>
      )}
    </li>
  )
}

function dayOf(iso, lang) {
  return iso ? new Date(iso).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' }) : ''
}

// Past papers, one tile per subject. A subject's tile shows how many of its
// papers are done; clicked, it opens across the row to list every paper with
// its status and every score so far.
export function PaperTracker({ papers }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(null)
  const touched = new Map(papers.map((paper) => [paper.key, paper]))

  const subjects = new Map()
  for (const trial of TRIALS) {
    const english = trialSubjectName(trial.subject)
    if (!subjects.has(english)) {
      subjects.set(english, { key: english, name: lang === 'ms' ? trial.subject : english, rows: [] })
    }
    for (const info of trial.papers) {
      const paper = touched.get(`${trial.id}/${info.id}`) || null
      subjects.get(english).rows.push({ trial, info, paper, progress: paperProgress(paper?.record, info) })
    }
  }
  const list = [...subjects.values()]
    .map((subject) => {
      const done = subject.rows.filter((row) => row.paper?.best != null)
      return {
        ...subject,
        done: done.length,
        going: subject.rows.filter((row) => row.paper && row.paper.best == null && row.progress.started).length,
        average: done.length ? Math.round(done.reduce((sum, row) => sum + row.paper.best, 0) / done.length) : null,
        last: subject.rows.map((row) => row.paper?.updated || '').sort().at(-1) || '',
      }
    })
    .sort((a, b) => b.last.localeCompare(a.last) || a.name.localeCompare(b.name))

  const totalDone = list.reduce((sum, subject) => sum + subject.done, 0)
  const totalGoing = list.reduce((sum, subject) => sum + subject.going, 0)

  return (
    <div data-testid="paper-tracker">
      <dl className="mt-1 flex gap-6">
        {[
          [t('insight_papersDone'), totalDone],
          [t('insight_papersGoing'), totalGoing],
        ].map(([label, value]) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dd className="font-hand text-[1.7rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{value}</dd>
            <dt className="small-print">{label}</dt>
          </div>
        ))}
      </dl>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,13.5rem),1fr))] gap-2.5">
        {list.map((subject) => (
          <SubjectPapers
            key={subject.key}
            subject={subject}
            open={open === subject.key}
            onToggle={() => setOpen((current) => (current === subject.key ? null : subject.key))}
          />
        ))}
      </ul>
    </div>
  )
}

function SubjectPapers({ subject, open, onToggle }) {
  const { t } = useT()
  const total = subject.rows.length
  const percent = total ? (subject.done / total) * 100 : 0

  return (
    <li className={open ? 'col-span-full' : ''}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        data-subject-tile={subject.key}
        className={`tap sheet-quiet flex w-full items-center gap-3 p-2.5 text-left transition-colors hover:bg-highlight-yellow/20 dark:hover:bg-white/[0.05] ${
          open ? 'rounded-b-none bg-highlight-yellow/25 dark:bg-white/[0.06]' : ''
        }`}
      >
        <BookCover mini name={subjectId(subject.key)} className="w-10" />
        <span className="grid min-w-0 flex-1 gap-1">
          <span className="line-clamp-2 break-words pb-0.5 font-print text-[17px] leading-5 text-graphite dark:text-paper">{subject.name}</span>
          <span className="font-print text-[14px] leading-4 tabular-nums text-graphite-muted dark:text-paper/60">
            {t('insight_papersOf', { done: subject.done, total })}
          </span>
          <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-graphite/10 dark:bg-white/10">
            <span className="block h-full rounded-full bg-doodle-green" style={{ width: `${percent}%` }} />
          </span>
        </span>
        {subject.average != null && <Score percent={subject.average} />}
      </button>

      {open && (
        <div className="sheet-quiet -mt-0.5 rounded-t-none border-t-0 p-3 sm:p-4">
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1 md:grid-cols-2">
            {subject.rows.map((row) => (
              <PaperLine key={`${row.trial.id}/${row.info.id}`} row={row} />
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}

function PaperLine({ row }) {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const { trial, info, paper, progress } = row
  const finished = paper?.best != null
  const started = !finished && progress.started
  const runs = paper?.runs || []

  return (
    <li className="flex min-h-11 items-center gap-2.5 border-b border-dashed border-graphite/10 py-1.5 last:border-0 dark:border-white/10">
      <span
        aria-hidden="true"
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
          finished
            ? 'border-doodle-green bg-doodle-green text-paper'
            : started
              ? 'border-doodle-blue text-doodle-blue'
              : 'border-graphite/20 dark:border-white/20'
        }`}
      >
        {finished && (
          <svg viewBox="0 0 12 12" className="h-3 w-3">
            <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {started && <span className="h-2 w-2 rounded-full bg-doodle-blue" />}
      </span>
      <Link to={paperPath(trial.id, info.id)} className="min-w-0 flex-1 hover:underline">
        <span className="line-clamp-2 break-words pb-0.5 font-print text-[16px] leading-5 text-graphite dark:text-paper">
          {trialPlace(trial)} {trial.year} · {paperName(info)}
        </span>
        <span className="line-clamp-2 break-words pb-0.5 font-print text-[13.5px] leading-4 text-graphite-muted dark:text-paper/55">
          {finished
            ? `${t(paper.tries === 1 ? 'insight_try' : 'insight_tries', { n: paper.tries })} · ${dayOf(paper.updated, lang)}`
            : started
              ? t('insight_paperProgress', { n: progress.percent })
              : t('insight_notStarted')}
        </span>
      </Link>
      {runs.length > 0 && (
        <span className="flex shrink-0 items-center gap-1" aria-label={t('insight_scores', { list: runs.map((run) => `${run.percentage}%`).join(', ') })}>
          {runs.slice(-4).map((run, index, shown) => (
            <span
              key={run.at}
              className={`rounded-md px-1.5 font-print text-[13px] leading-5 tabular-nums ${
                index === shown.length - 1
                  ? 'bg-graphite text-paper dark:bg-paper dark:text-graphite'
                  : 'bg-graphite/[0.07] text-graphite-soft dark:bg-white/10 dark:text-paper/70'
              }`}
            >
              {run.percentage}
            </span>
          ))}
        </span>
      )}
      {finished && !runs.length && <Score percent={paper.best} />}
    </li>
  )
}
