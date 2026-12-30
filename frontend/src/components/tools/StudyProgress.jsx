import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileText } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import ToolCard from './ToolCard'
import { percentOf } from '../ui/progress-bar'
import ProgressRing from '../ui/progress-ring'
import BookCover from '../ui/subject-art'
import { usePaperName } from '../trials/paper-tile'
import { FORMS, SUBJECTS, formLabel } from '../../content/subjects'
import { TRIALS, trialPlace, trialSubjectName } from '../../content/trials'
import { chapterProgress, subjectNoteProgress, useNoteProgress } from '../../lib/note-progress'
import { paperPath, paperProgress, useTrialRecords } from '../../lib/trials'
import { subjectId, subjectName } from '../../lib/subject-name'
import { useSetup } from '../../lib/setup'
import { useT } from '../../lib/i18n'

const NOTE_SUBJECTS = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug])
const NOTE_FORMS = FORMS.filter((form) => NOTE_SUBJECTS.some((subject) => subject.form === form.id))
const PAPERS = TRIALS.flatMap((trial) => trial.papers.map((paper) => ({ trial, paper })))
const PAPER_SUBJECTS = [...new Set(TRIALS.map((trial) => trialSubjectName(trial.subject)))]
const CONTINUE = 2

// A started chapter or paper: one tap back to it, with how far it has got.
function ContinueRow({ to, subject, title, note, percent }) {
  return (
    <li>
      <Link to={to} className="tap-row sheet-quiet sheet-link flex items-center gap-3 p-2.5">
        <BookCover mini name={subject} className="w-9" />
        <span className="min-w-0 flex-1">
          <span className="block break-words font-print text-[17.5px] leading-6 text-graphite dark:text-paper">{title}</span>
          <span className="block truncate small-print">{note}</span>
        </span>
        <ProgressRing percent={percent} label={title} size={46}>
          <span className="text-[17px]">{percent}</span>
        </ProgressRing>
      </Link>
    </li>
  )
}

// Every subject as its book, with how much of it is done written under it.
function Shelf({ rows }) {
  return (
    <ul className="mt-4 grid grid-cols-4 gap-x-2.5 gap-y-3.5 [@container(min-width:400px)]:grid-cols-5 [@container(min-width:460px)]:grid-cols-6 [@container(min-width:640px)]:grid-cols-8 [@container(min-width:840px)]:grid-cols-10">
      {rows.map(({ to, subject, name, done, total }) => (
        <li key={to} className="min-w-0">
          <Link to={to} title={name} className="tap group flex h-full flex-col rounded-lg">
            <BookCover
              mini
              name={subject}
              className="w-full transition-transform group-hover:-translate-y-1 motion-reduce:transition-none"
            />
            <span className="mb-0.5 mt-1 block flex-1 break-words font-print text-[13.5px] leading-4 text-graphite-soft dark:text-paper/70">{name}</span>
            <span className="relative block h-1.5 shrink-0 overflow-hidden rounded-full bg-graphite/15 dark:bg-paper/15">
              <span
                className={`block h-full rounded-full ${done === total ? 'bg-doodle-green' : 'bg-doodle-blue'}`}
                style={{ width: `${percentOf(done, total)}%` }}
              />
            </span>
            <span className="mt-0.5 block font-print text-[13.5px] leading-5 tabular-nums text-graphite-muted dark:text-paper/55">
              {done}/{total}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function NotesProgress() {
  const { t, lang } = useT()
  const all = useNoteProgress()

  const chapters = NOTE_SUBJECTS.flatMap((subject) =>
    CATALOG[subject.slug].chapters.map((chapter) => ({
      subject,
      chapter,
      ...chapterProgress(all, subject.slug, chapter),
    })),
  )
  const started = chapters.filter((item) => item.done > 0).sort((a, b) => b.at - a.at)
  const unfinished = started.filter((item) => !item.complete).slice(0, CONTINUE)
  const finished = chapters.filter((item) => item.complete).length

  const [picked, setForm] = useState('')
  const { form: mine } = useSetup()
  const [first] = useState(() => started[0]?.subject.form)
  const form = picked || first || mine || NOTE_FORMS[NOTE_FORMS.length - 1]?.id
  const rows = NOTE_SUBJECTS.filter((subject) => subject.form === form).map((subject) => ({
    to: `/subject/${subject.slug}`,
    subject: subject.name.en,
    name: subjectName(subject.name.en, lang),
    ...subjectNoteProgress(all, subject.slug, CATALOG[subject.slug].chapters),
  }))

  return (
    <ToolCard
      id="notes"
      icon={BookOpen}
      tint="bg-highlight-blue"
      title={t('dash_notesTitle')}
      summary={`${finished}/${chapters.length}`}
      action={
        <Link to="/home" data-testid="dash-open-notes" className="tap btn btn-sm btn-quiet">
          {t('dash_openNotes')}
        </Link>
      }
    >
      {unfinished.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {unfinished.map(({ subject, chapter, done, total }) => (
            <ContinueRow
              key={`${subject.slug}/${chapter.slug}`}
              to={`/subject/${subject.slug}/${chapter.slug}`}
              subject={subject.name.en}
              title={lang === 'ms' && chapter.titleBm ? chapter.titleBm : chapter.title}
              note={t('progress_topics', { done, total })}
              percent={percentOf(done, total)}
            />
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="small-print">{t('dash_chaptersDone', { done: finished, total: chapters.length })}</p>
        <div className="seg" role="group" aria-label={t('form')}>
          {NOTE_FORMS.map((item) => (
            <button key={item.id} type="button" className="tap" onClick={() => setForm(item.id)} aria-pressed={form === item.id}>
              {formLabel(item.id, lang)}
            </button>
          ))}
        </div>
      </div>
      <Shelf rows={rows} />
    </ToolCard>
  )
}

export function PapersProgress() {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const records = useTrialRecords()

  const papers = PAPERS.map(({ trial, paper }) => {
    const record = records?.[trial.id]?.[paper.id]
    return { trial, paper, at: record?.updatedAt || '', ...paperProgress(record, paper) }
  })
  const finished = papers.filter((item) => item.finished).length
  const unfinished = papers
    .filter((item) => item.started && !item.finished)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, CONTINUE)
  const rows = PAPER_SUBJECTS.map((name) => {
    const own = papers.filter((item) => trialSubjectName(item.trial.subject) === name)
    return {
      to: `/trials?subject=${encodeURIComponent(name)}`,
      subject: subjectId(name),
      name: subjectName(name, lang),
      done: own.filter((item) => item.finished).length,
      total: own.length,
    }
  }).sort((a, b) => b.total - a.total)

  return (
    <ToolCard
      id="papers"
      icon={FileText}
      tint="bg-highlight-pink"
      title={t('navPastPapers')}
      summary={`${finished}/${papers.length}`}
      action={
        <Link to="/trials" data-testid="dash-open-papers" className="tap btn btn-sm btn-quiet">
          {t('dash_openPapers')}
        </Link>
      }
    >
      {unfinished.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {unfinished.map(({ trial, paper, percent }) => (
            <ContinueRow
              key={`${trial.id}/${paper.id}`}
              to={paperPath(trial.id, paper.id)}
              subject={subjectId(trialSubjectName(trial.subject))}
              title={`${trialPlace(trial)} ${trial.year}`}
              note={`${subjectName(trialSubjectName(trial.subject), lang)}, ${paperName(paper)}`}
              percent={percent}
            />
          ))}
        </ul>
      )}
      <p className="mt-4 small-print">{t('dash_papersDone', { done: finished, total: papers.length })}</p>
      <Shelf rows={rows} />
    </ToolCard>
  )
}
