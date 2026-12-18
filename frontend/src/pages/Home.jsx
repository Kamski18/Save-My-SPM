import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import { PageDoodles } from '../components/ui/doodles'
import FormTabs from '../components/FormTabs'
import SubjectCard from '../components/SubjectCard'
import Reveal from '../components/ui/reveal'
import { SUBJECTS, FORMS, formLabel } from '../content/subjects'
import { TRIALS } from '../content/trials'
import { CATALOG } from 'virtual:content-catalog'

const COPY = {
  overline: 'Subject index',
  title: 'Subjects by form.',
  lead: 'Every chapter comes with questions and flashcards attached. Pick a form to start.',
  chooseForm: 'Form',
  subject: 'subject',
  subjects: 'subjects',
  chapter: 'chapter',
  chapters: 'chapters',
  available: 'Available now',
  comingSoon: 'Coming soon',
  empty: 'No subjects for this form yet.',
}

export default function Home() {
  const [form, setForm] = useState(
    () => [...FORMS].reverse().find((item) => item.active)?.id || 'form-5',
  )

  const formSubjects = SUBJECTS.filter(
    (subject) => subject.form === form && CATALOG[subject.slug],
  )
  const comingSoon = SUBJECTS.filter(
    (subject) => subject.form === form && !CATALOG[subject.slug],
  )
  const chapterCount = formSubjects.reduce(
    (total, subject) => total + (CATALOG[subject.slug]?.chapterCount || 0),
    0,
  )
  const subjectWord = formSubjects.length === 1 ? COPY.subject : COPY.subjects
  const chapterWord = chapterCount === 1 ? COPY.chapter : COPY.chapters
  const comingSoonNames = comingSoon
    .map((subject) => subject.name.en || subject.name.bm)
    .join(', ')
  const trialPaperCount = TRIALS.reduce((total, trial) => total + trial.papers.length, 0)

  return (
    <div className="page-in">
      <section
        aria-labelledby="subjects-heading"
        className="border-b border-rule bg-paper dark:border-rule-dark dark:bg-paper-dark"
      >
        <div className="page-container page-pad-hero relative">
          <PageDoodles />
          <SectionLabel>{COPY.overline}</SectionLabel>
          <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-12">
            <h1
              id="subjects-heading"
              className="max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl lg:text-[3.8rem]"
            >
              {COPY.title}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-graphite-soft dark:text-paper/60 lg:pb-1">
              {COPY.lead}
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-5 border-t border-rule pt-5 dark:border-rule-dark sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
              <span>
                {formSubjects.length} {subjectWord}
              </span>
              <span aria-hidden className="h-3 w-px bg-rule dark:bg-rule-dark" />
              <span>
                {chapterCount} {chapterWord}
              </span>
              <span aria-hidden className="h-3 w-px bg-rule dark:bg-rule-dark" />
              <span className="text-school dark:text-school-light">
                {formLabel(form, 'en')}
              </span>
            </div>

            <div className="flex shrink-0 flex-col gap-2">
              <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/60">
                {COPY.chooseForm}
              </span>
              <FormTabs active={form} onSelect={setForm} />
            </div>
          </div>
        </div>
      </section>

      <section className="page-container page-pad">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>{COPY.available}</SectionLabel>
            <h2 className="mt-2 font-serif text-3xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper">
              {formLabel(form, 'en')}
            </h2>
          </div>
          <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
            {formSubjects.length} {subjectWord}
          </span>
        </div>

        {formSubjects.length ? (
          <div className="mt-5 grid gap-x-10 border-b border-rule dark:border-rule-dark sm:grid-cols-2">
            {formSubjects.map((subject, index) => (
              <Reveal key={subject.slug} className="h-full" delay={index * 45}>
                <SubjectCard
                  subject={subject}
                  index={index}
                  chapterCount={CATALOG[subject.slug]?.chapterCount || 0}
                  language={CATALOG[subject.slug]?.language}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-5 border-t border-rule py-8 text-sm text-graphite-muted dark:border-rule-dark dark:text-paper/50">
            {COPY.empty}
          </div>
        )}

        {comingSoon.length > 0 && (
          <div className="mt-8 border-t border-rule pt-4 dark:border-rule-dark">
            <div className="text-[13.5px] font-print text-graphite-muted dark:text-paper/60">
              {COPY.comingSoon}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] font-medium text-graphite-muted dark:text-paper/60">
              {comingSoonNames}
            </div>
          </div>
        )}
      </section>

      <section className="page-container page-pad-tail">
        <Link
          to="/trials"
          className="tap-card group grid gap-5 border border-rule bg-surface-light p-5 shadow-soft transition-[border-color,box-shadow] hover:border-graphite/35 hover:shadow-lift dark:border-rule-dark dark:bg-surface-dark dark:hover:border-paper/25 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-6"
        >
          <div className="min-w-0">
            <SectionLabel>Trial papers</SectionLabel>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-graphite dark:text-paper sm:text-3xl">
              Sit a real trial paper.
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] leading-6 text-graphite-soft dark:text-paper/55">
              Trial papers from states across Malaysia, with Paper 1 multiple choice and structured
              papers built around the official marking scheme.
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-rule pt-3 dark:border-rule-dark sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
            <span className="text-[13.5px] font-print text-graphite-muted dark:text-paper/60">
              {TRIALS.length} sets · {trialPaperCount} papers
            </span>
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-graphite transition-colors group-hover:text-school dark:text-paper/75 dark:group-hover:text-school-light">
              Open trials
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </section>
    </div>
  )
}
