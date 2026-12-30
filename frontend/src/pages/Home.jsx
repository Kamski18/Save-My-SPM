import { useState } from 'react'
import { flushSync } from 'react-dom'
import { CATALOG } from 'virtual:content-catalog'
import FormTabs from '../components/FormTabs'
import SubjectShelf from '../components/SubjectCard'
import PageHeader from '../components/ui/page-header'
import { SUBJECTS, FORMS } from '../content/subjects'
import { useT, localized } from '../lib/i18n'
import { crossFade } from '../lib/page-turn'
import { readSetup } from '../lib/setup'
import { subjectNoteProgress, useNoteProgress } from '../lib/note-progress'

// Every subject as its book. A subject the student has started keeps its
// progress under the cover, so this page is also the index of what is left.
export default function Home() {
  const { t, lang } = useT()
  const progress = useNoteProgress()
  const [form, setForm] = useState(() => {
    const last = Object.entries(progress).sort(([, a], [, b]) => b.at - a.at)[0]?.[0].split('/')[0]
    return SUBJECTS.find((subject) => subject.slug === last)?.form || readSetup().form || [...FORMS].reverse().find((item) => item.active)?.id
  })

  const all = SUBJECTS.filter((subject) => subject.form === form)
  const subjects = all.filter((subject) => CATALOG[subject.slug])
  const comingSoon = all.filter((subject) => !CATALOG[subject.slug])

  return (
    <div className="page-in">
      <PageHeader title={t('navSubjects')} id="subjects-heading" aside={<FormTabs active={form} onSelect={(next) => crossFade(() => flushSync(() => setForm(next)))} />} />

      <section aria-labelledby="subjects-heading" className="page-container pb-14 pt-6 sm:pt-8">
        <SubjectShelf
          subjects={subjects.map((subject) => {
            const { chapters, chapterCount } = CATALOG[subject.slug]
            const { done, total, chaptersDone } = subjectNoteProgress(progress, subject.slug, chapters)
            return {
              to: `/subject/${subject.slug}`,
              testId: `subject-card-${subject.slug}`,
              name: subject.name.en,
              done,
              total,
              line: t('chaptersOf', { done: chaptersDone, total: chapterCount }),
            }
          })}
        />

        {comingSoon.length > 0 && (
          <p className="mt-10 small-print">
            {t('home_comingSoon')}: {comingSoon.map((subject) => localized(subject.name, lang)).join(', ')}
          </p>
        )}
      </section>
    </div>
  )
}
