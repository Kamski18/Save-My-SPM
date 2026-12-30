import { CATALOG } from 'virtual:content-catalog'
import { SUBJECTS } from '../content/subjects'
import { TRIALS, trialPlace, trialSubjectName } from '../content/trials'
import { chapterPath, practicePath } from './study-loop'
import { subjectId } from './subject-name'
import { paperPath } from './trials'

// What there is to study for one subject, by its English name: its chapters from
// both forms, and its past papers. The dashboard plans and suggests from this.

const NOTES = SUBJECTS.filter((subject) => subject.active && CATALOG[subject.slug])

// Core subjects first, the way a timetable lists them.
const ORDER = [
  'Malay Language', 'English', 'History', 'Mathematics', 'Additional Mathematics',
  'Science', 'Physics', 'Chemistry', 'Biology', 'Islamic Studies', 'Moral Education',
  'Economics', 'Accounting', 'Business', 'Geography',
]
const place = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length)

export const SHELF = [...new Set([...NOTES.map((subject) => subject.name.en), ...TRIALS.map((trial) => subjectId(trial.subject))])].sort(
  (a, b) => place(a) - place(b),
)

export const slugsOf = (name) => NOTES.filter((subject) => subject.name.en === name).map((subject) => subject.slug)

export const formsOf = (name) => NOTES.filter((subject) => subject.name.en === name).map((subject) => subject.form).sort()

// In syllabus order, Form 4 before Form 5. `form` keeps to one form when the
// subject has notes for it.
export function chaptersOf(name, { form = '', lang = 'en' } = {}) {
  const only = formsOf(name).includes(form) ? form : ''
  return NOTES.filter((subject) => subject.name.en === name && (!only || subject.form === only))
    .sort((a, b) => a.form.localeCompare(b.form))
    .flatMap((subject) =>
      CATALOG[subject.slug].chapters.map((chapter) => ({
        subject: subject.slug,
        slug: chapter.slug,
        chapter,
        title: (lang === 'ms' && chapter.titleBm) || chapter.title,
        to: chapterPath(subject.slug, chapter.slug),
        practice: chapter.questionCount + chapter.topicQuizCount > 0 ? practicePath(subject.slug, chapter.slug) : null,
      })),
    )
}

// Papers never opened before, the newest year first and Paper 1 before Paper 2.
// Without a name, every subject's.
export function untouchedPapers(name, records, paperName = (paper) => paper.name) {
  return TRIALS.filter((trial) => !name || subjectId(trial.subject) === name)
    .flatMap((trial) =>
      trial.papers
        .filter((paper) => {
          const record = records?.[trial.id]?.[paper.id]
          return !record || (record.best == null && !record.draft?.finished && !record.progress?.done)
        })
        .map((paper) => ({
          to: paperPath(trial.id, paper.id),
          title: `${trialPlace(trial)} ${trial.year}, ${paperName(paper)}`,
          subject: subjectId(trial.subject),
          year: trial.year,
          id: paper.id,
        })),
    )
    .sort((a, b) => b.year - a.year || a.id.localeCompare(b.id))
}

// The past papers page opened on one subject, or null when it has no papers.
export function papersPath(name) {
  const trial = TRIALS.find((item) => subjectId(item.subject) === name)
  return trial ? `/trials?subject=${encodeURIComponent(trialSubjectName(trial.subject))}` : null
}
