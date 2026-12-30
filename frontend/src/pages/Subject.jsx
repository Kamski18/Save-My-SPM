import { Link, useParams } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { CATALOG } from 'virtual:content-catalog'
import ChapterCard from '../components/ChapterCard'
import FormTabs from '../components/FormTabs'
import PageHeader, { BackLink, PageMessage } from '../components/ui/page-header'
import { percentOf } from '../components/ui/progress-bar'
import ProgressRing from '../components/ui/progress-ring'
import { SUBJECTS } from '../content/subjects'
import { TRIALS, trialSubjectName } from '../content/trials'
import { useT, localized } from '../lib/i18n'
import { chapterProgress, subjectNoteProgress, useNoteProgress } from '../lib/note-progress'
import { subjectId } from '../lib/subject-name'

// The same subject can exist for more than one form (Sejarah T4 / T5), so the
// form tabs link to the sibling entry when there is one.
function siblingFor(meta) {
  return (formId) => {
    const sibling = SUBJECTS.find(
      (subject) =>
        subject.active &&
        subject.form === formId &&
        subject.name.bm === meta.name.bm &&
        subject.slug !== meta.slug,
    )
    return sibling ? `/subject/${sibling.slug}` : null
  }
}

export default function Subject() {
  const { subjectSlug } = useParams()
  const { t, lang } = useT()
  const noteProgress = useNoteProgress()
  const data = CATALOG[subjectSlug]
  const meta = SUBJECTS.find((subject) => subject.slug === subjectSlug)

  if (!data || !meta) {
    return (
      <PageMessage
        title={t('subjectNotFound')}
        actions={
          <Link to="/home" className="tap btn btn-primary">
            {t('allSubjects')}
          </Link>
        }
      />
    )
  }

  const { chapters = [], chapterCount } = data
  const name = localized(meta.name, lang)
  const read = subjectNoteProgress(noteProgress, subjectSlug, chapters)
  const papers = TRIALS.find((trial) => subjectId(trialSubjectName(trial.subject)) === meta.name.en)

  return (
    <div className="page-in">
      <PageHeader
        subject={meta.name.en}
        title={name}
        back={
          <BackLink to="/home" testId="back-home">
            {t('allSubjects')}
          </BackLink>
        }
        aside={
          <ProgressRing className="max-sm:!h-[84px] max-sm:!w-[84px]" morph="ring" size={112} stroke={12} percent={percentOf(read.done, read.total)} label={t('chaptersOf', { done: read.chaptersDone, total: chapterCount })}>
            <span className="grid justify-items-center">
              <span className="text-[1.6rem] sm:text-[2.1rem]">
                {read.chaptersDone}/{chapterCount}
              </span>
              <span className="font-print text-[13px] font-normal sm:text-[15px]">{t('wordChapters')}</span>
            </span>
          </ProgressRing>
        }
      >
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <FormTabs active={meta.form} linkFor={siblingFor(meta)} />
          {papers && (
            <Link to={`/trials?subject=${encodeURIComponent(trialSubjectName(papers.subject))}`} className="tap btn btn-quiet">
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t('navPastPapers')}
            </Link>
          )}
        </div>
        {data.language === 'bm' && lang !== 'ms' && <p className="mt-3 small-print">{t('notesInMalay')}</p>}
      </PageHeader>

      <section aria-label={t('chaptersHeading')} className="page-container pb-14 pt-6 sm:pt-8">
        {chapterCount ? (
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {chapters.map((chapter) => (
              <li key={chapter.slug}>
                <ChapterCard
                  subjectSlug={subjectSlug}
                  subject={meta.name.en}
                  chapter={chapter}
                  progress={chapterProgress(noteProgress, subjectSlug, chapter)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="title-card">{t('noChaptersYet')}</p>
        )}
      </section>
    </div>
  )
}
