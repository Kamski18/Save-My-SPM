import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, HelpCircle, Layers } from 'lucide-react'
import ChapterCard from '../components/ChapterCard'
import FormTabs from '../components/FormTabs'
import SectionLabel from '../components/ui/section-label'
import { Doodle } from '../components/ui/doodles'
import StatChip from '../components/ui/stat-chip'
import ContentLanguageBadge from '../components/ui/content-language-badge'
import { CATALOG } from 'virtual:content-catalog'
import { SUBJECTS, formLabel } from '../content/subjects'
import { useT, localized } from '../lib/i18n'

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
  const data = CATALOG[subjectSlug]
  const meta = SUBJECTS.find((subject) => subject.slug === subjectSlug)

  if (!data || !meta) {
    return (
      <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
        <div className="page-container-narrow page-pad">
          <SectionLabel>404</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl leading-tight tracking-[-0.03em] text-graphite dark:text-paper">
            {t('subjectNotFound')}
          </h1>
          <Link
            to="/home"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-school dark:text-school-light"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToNotes')}
          </Link>
        </div>
      </div>
    )
  }

  const { chapters = [], chapterCount, questionCount, topicQuizCount, flashcardCount } = data
  const practiceCount = questionCount || topicQuizCount || 0
  const chapterWord = t(chapterCount === 1 ? 'wordChapter' : 'wordChapters')
  const questionWord = t(practiceCount === 1 ? 'wordQuestion' : 'wordQuestions')
  const flashcardWord = t(flashcardCount === 1 ? 'wordFlashcard' : 'wordFlashcards')

  return (
    <div className="page-in">
      <header className="relative overflow-hidden border-b border-rule bg-surface-light text-graphite dark:border-navy-line dark:bg-navy dark:text-paper">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 top-10 hidden select-none font-serif text-[9rem] leading-none tracking-[-0.06em] text-graphite/[0.05] dark:text-white/[0.035] sm:block sm:text-[13rem]"
        >
          {meta.code}
        </span>

        <div className="page-container page-pad-hero relative">
          <Doodle
            shape="star"
            animation="twinkle"
            className="right-[3%] top-8 hidden h-6 w-6 text-doodle-orange lg:block"
          />
          <Doodle
            shape="squiggle"
            animation="sway"
            delay={0.8}
            className="bottom-8 left-[24%] hidden h-4 w-20 text-doodle-red lg:block"
          />
          <Link
            to="/home"
            data-testid="back-home"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-print text-graphite-muted transition-colors hover:text-graphite dark:text-white/45 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t('allSubjects')}
          </Link>

          <div className="mt-8 grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end lg:gap-14">
            <div className="min-w-0">
              <SectionLabel light>
                {meta.code} · {formLabel(meta.form, lang)} · KSSM
              </SectionLabel>
              <h1 className="mt-3 max-w-3xl text-balance font-serif text-[3.2rem] leading-[0.94] tracking-[-0.04em] text-graphite dark:text-white sm:text-6xl lg:text-[4.5rem]">
                {localized(meta.name, lang)}
              </h1>
              <p className="mt-4 max-w-2xl text-[16.5px] leading-7 text-graphite-soft dark:text-white/60">
                {localized(meta.blurb, lang) || data.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-rule pt-4 dark:border-white/10">
                <StatChip tone="dark" icon={BookOpen} value={chapterCount} label={chapterWord} />
                <StatChip tone="dark" icon={HelpCircle} value={practiceCount} label={questionWord} />
                <StatChip tone="dark" icon={Layers} value={flashcardCount} label={flashcardWord} />
              </div>
            </div>

            <div className="w-full border-t border-rule pt-4 dark:border-white/15 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12.5px] font-print text-graphite-muted dark:text-white/40">
                  {t('form')}
                </span>
                <span className="text-[12.5px] font-print text-school dark:text-school-light">
                  {meta.code} · KSSM
                </span>
              </div>
              <div className="mt-2 min-w-0">
                <FormTabs tone="dark" active={meta.form} linkFor={siblingFor(meta)} />
              </div>
              <div className="mt-4">
                {data.language === 'bm' ? (
                  <ContentLanguageBadge tone="dark" showLabel={false} />
                ) : meta.dlp ? (
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-print text-graphite-muted dark:text-white/45">
                    <span className="h-px w-5 bg-graphite/25 dark:bg-white/25" aria-hidden="true" />
                    {t('englishDlp')}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="page-container page-pad">
        <div className="flex items-end justify-between gap-4">
          <div>
            <SectionLabel>{t('chaptersHeading')}</SectionLabel>
            <h2 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-4xl">
              {t('chooseChapter')}
            </h2>
          </div>
          <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/45">
            {chapterCount} {chapterWord}
          </span>
        </div>

        <div className="mt-5 border-b border-rule dark:border-rule-dark">
          {chapters.map((chapter) => (
            <ChapterCard key={chapter.slug} subjectSlug={subjectSlug} chapter={chapter} />
          ))}
        </div>

        {!chapterCount && (
          <div className="mt-5 border-t border-rule py-10 text-sm text-graphite-muted dark:border-rule-dark dark:text-paper/50">
            {t('noChaptersYet')}
          </div>
        )}
      </section>
    </div>
  )
}
