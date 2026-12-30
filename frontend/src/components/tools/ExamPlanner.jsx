import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, CalendarPlus, FileText, Target } from 'lucide-react'
import BookCover from '../ui/subject-art'
import { usePaperName } from '../trials/paper-tile'
import { formLabel } from '../../content/subjects'
import { parseDay } from '../../lib/assignments'
import { useStudyHistory } from '../../lib/attempt-rows'
import { planUntil } from '../../lib/exam-plan'
import { breakdownOf } from '../../lib/insights'
import { chapterProgress, useNoteProgress } from '../../lib/note-progress'
import { januaryPaper } from '../../lib/january'
import { MIN_ATTEMPTS } from '../../lib/scoring'
import { useSetup } from '../../lib/setup'
import { SHELF, chaptersOf, formsOf, untouchedPapers } from '../../lib/shelf'
import { subjectName } from '../../lib/subject-name'
import { dateLocale, useT } from '../../lib/i18n'

const SHOWN = 5
const ICONS = { weak: Target, unread: BookOpen, paper: FileText }

// "Plan until exam", inside the countdown: pick a subject, see how its weak and
// unread chapters would fall on the days before the date, and add them in one go.
export default function ExamPlanner({ deadline, today, plan, onAdd, onBack }) {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const setup = useSetup()
  const notes = useNoteProgress()
  const { rows, records } = useStudyHistory()
  // The subject of a January paper leads the shelf, then the student's own.
  const sitting = januaryPaper(deadline.id)?.subject
  const lead = [...new Set([...(sitting ? [sitting] : []), ...setup.subjects])].filter((name) => SHELF.includes(name))
  const shelf = [...lead, ...SHELF.filter((name) => !lead.includes(name))]
  const [name, setName] = useState(sitting || (setup.subjects.length === 1 ? setup.subjects[0] : ''))
  // Form 5 sits papers on both years; Form 4 has only covered its own.
  const [form, setForm] = useState(setup.form === 'form-4' ? 'form-4' : '')
  const forms = name ? formsOf(name) : []

  const scores = useMemo(() => {
    const map = new Map()
    for (const subject of breakdownOf(rows))
      for (const chapter of subject.chapters) if (chapter.answered >= MIN_ATTEMPTS) map.set(`${subject.key}/${chapter.key}`, chapter.percentage)
    return map
  }, [rows])

  const { items, left } = name
    ? planUntil({
        today,
        date: deadline.date,
        plan,
        papers: untouchedPapers(name, records, paperName),
        chapters: chaptersOf(name, { form, lang }).map((item) => ({
          ...item,
          read: chapterProgress(notes, item.subject, item.chapter).complete,
          score: scores.get(`${item.subject}/${item.slug}`) ?? null,
        })),
      })
    : { items: [], left: 0 }
  const papers = items.filter((item) => item.kind === 'paper').length
  // The first few and the last one, so the past papers at the end are seen too.
  const shown = items.length > SHOWN + 1 ? [...items.slice(0, SHOWN), null, items.at(-1)] : items
  const day = (due) => parseDay(due).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })

  return (
    <div data-testid="exam-planner" className="mt-4">
      <p className="small-print">{t('flow_examPick')}</p>
      <ul className="-mx-4 mt-2 flex gap-2.5 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:thin] sm:-mx-5 sm:px-5">
        {shelf.map((item) => (
          <li key={item} className="w-16 shrink-0">
            <button
              type="button"
              aria-pressed={name === item}
              data-subject={item}
              onClick={() => setName(item)}
              className="tap block w-full rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school"
            >
              <BookCover mini name={item} className={`w-full ${name === item ? 'ring-4 ring-highlight-yellow dark:ring-highlight-yellow/60' : name ? 'opacity-55' : ''}`} />
              <span className="mt-1 line-clamp-2 break-words pb-0.5 font-print text-[14px] leading-4 text-graphite-soft dark:text-paper/75">{subjectName(item, lang)}</span>
            </button>
          </li>
        ))}
      </ul>

      {forms.length > 1 && (
        <div className="seg mt-3" role="group" aria-label={t('flow_examForms')}>
          {[...forms, ''].map((id) => (
            <button key={id || 'both'} type="button" className="tap" aria-pressed={form === id} onClick={() => setForm(id)}>
              {id ? formLabel(id, lang) : t('flow_examBoth')}
            </button>
          ))}
        </div>
      )}

      {name && !items.length && <p className="mt-4 font-print text-[16.5px] leading-6 text-graphite-soft dark:text-paper/70">{t(deadline.date <= today ? 'flow_examTooSoon' : 'flow_examNone')}</p>}

      {items.length > 0 && (
        <>
          <dl className="mt-4 flex gap-6">
            {[
              [t('flow_examChapters'), items.length - papers],
              [t('flow_examPapers'), papers],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-1.5">
                <dd className="font-hand text-[2.2rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{value}</dd>
                <dt className="small-print">{label}</dt>
              </div>
            ))}
          </dl>
          <ul data-testid="exam-preview" className="mt-2 border-t-2 border-graphite/10 dark:border-paper/10">
            {shown.map((item) => {
              if (!item) {
                return (
                  <li key="more" className="py-1.5 pl-[4.25rem] small-print">
                    {t('flow_examMore', { n: items.length - SHOWN - 1 })}
                  </li>
                )
              }
              const Icon = ICONS[item.kind]
              return (
                <li key={item.to} className="flex min-h-10 items-center gap-3 border-b border-dashed border-graphite/15 py-1.5 last:border-0 dark:border-paper/15">
                  <span className="w-14 shrink-0 text-right font-print text-[15px] tabular-nums text-graphite-soft dark:text-paper/70">{day(item.due)}</span>
                  <Icon className={`h-4 w-4 shrink-0 ${item.kind === 'weak' ? 'text-doodle-red' : 'text-graphite-muted dark:text-paper/55'}`} aria-hidden="true" />
                  <span className="line-clamp-2 min-w-0 flex-1 break-words pb-0.5 font-print text-[16.5px] text-graphite dark:text-paper">{item.title}</span>
                </li>
              )
            })}
          </ul>
          {left > 0 && <p className="mt-1 small-print">{t('flow_examLeft', { n: left })}</p>}
        </>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={onBack} className="tap btn btn-quiet">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('flow_setupBack')}
        </button>
        {items.length > 0 && (
          <button
            type="button"
            data-testid="exam-add"
            onClick={() =>
              onAdd(
                items.map(({ to, title, due }) => ({
                  to,
                  title: to.endsWith('?tab=quiz') ? t('flow_practise', { chapter: title }) : title,
                  due,
                  subject: name,
                })),
              )
            }
            className="tap btn btn-primary flex-1"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            {t('flow_examAdd', { n: items.length })}
          </button>
        )}
      </div>
    </div>
  )
}
