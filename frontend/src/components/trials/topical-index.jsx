import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import {
  getCombinedTopicSubjects,
  topicQuestionCount,
} from '../../content/trials/topics'
import { useT } from '../../lib/i18n'

function questionLabel(t, count) {
  return t(count === 1 ? 'questionCountOne' : 'trials_questionsCount', { n: count })
}

function TopicRow({ topic }) {
  const { t } = useT()
  const count = topicQuestionCount(topic)

  return (
    <Link
      to={`/trials/topical/${topic.id}`}
      data-testid={`topical-topic-${topic.id}`}
      className="tap-row group flex items-start gap-3 border-b border-rule/80 py-3.5 transition-colors hover:bg-surface-light/70 dark:border-rule-dark/80 dark:hover:bg-white/[0.03]"
    >
      {topic.chapter != null && (
        <span
          className="w-6 shrink-0 pt-0.5 text-right text-[15.5px] font-semibold leading-5 tabular-nums text-graphite-muted dark:text-paper/40"
          aria-hidden="true"
        >
          {topic.chapter}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-[16.5px] font-semibold leading-5 text-graphite dark:text-paper/90">
          {topic.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
          {topic.paper1.length > 0 && <span>{t('index_mcqs', { n: topic.paper1.length })}</span>}
          {topic.paper2.length > 0 && (
            <span>
              {t('index_written', { n: topic.paper2.length })}
              {topic.paper1.length > 0 ? ' · ' : ''}
              {questionLabel(t, count)}
            </span>
          )}
        </span>
      </span>

      <ArrowUpRight
        className="mt-1 h-4 w-4 shrink-0 text-graphite-muted/60 transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-school dark:text-paper/60 dark:group-hover:text-school-light motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
        aria-hidden="true"
      />
    </Link>
  )
}

// One form's chapters. Topics are merged across every trial of the subject, so
// the paper counts show what all its trials cover together.
function FormGroup({ form, topics }) {
  const { t } = useT()
  const total = topics.reduce((sum, topic) => sum + topicQuestionCount(topic), 0)
  const id = `topical-${form.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-graphite/15 pb-2 dark:border-paper/15">
        <div className="flex items-baseline gap-2.5">
          <h4
            id={id}
            className="font-serif text-lg leading-none tracking-[-0.02em] text-graphite dark:text-paper"
          >
            {form}
          </h4>
          <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
            {t('topicsCount', { n: topics.length })}
          </span>
        </div>
        <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
          {questionLabel(t, total)}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 sm:gap-x-10">
        {topics.map((topic) => (
          <TopicRow key={topic.id} topic={topic} />
        ))}
      </div>
    </section>
  )
}

// Subjects fold away like the archive's state folders, so the topical section
// stays short until a student picks the subject they want.
function SubjectFolder({ subject, forms }) {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const topics = forms.flatMap((group) => group.topics)
  const total = topics.reduce((sum, topic) => sum + topicQuestionCount(topic), 0)
  const id = `topical-${subject.toLowerCase()}`

  return (
    <section aria-labelledby={id}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center justify-between gap-2 border-b border-graphite/15 pb-1.5 text-left transition-colors hover:border-school/40 dark:border-paper/15 dark:hover:border-school-light/40"
      >
        <span className="inline-flex items-center gap-2 font-serif text-lg leading-none tracking-[-0.015em] text-graphite dark:text-paper/85">
          <ChevronDown
            className={`h-4 w-4 text-graphite-muted transition-transform dark:text-paper/60 ${
              open ? '' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
          <span id={id}>{subject}</span>
        </span>
        <span className="text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
          {t('topicsCount', { n: topics.length })} · {questionLabel(t, total)}
        </span>
      </button>

      {open && (
        <div className="mt-4 space-y-6 border-l border-rule pl-4 dark:border-rule-dark">
          {forms.map((group) => (
            <FormGroup key={group.form} form={group.form} topics={group.topics} />
          ))}
        </div>
      )}
    </section>
  )
}

// The combined topic list for every trial, folded by subject and grouped by form
// so a student can scan the syllabus in the same order as the notes.
export default function TopicalIndex({ className = '' }) {
  const subjects = getCombinedTopicSubjects()
  if (!subjects.length) return null

  return (
    <div className={`space-y-4 ${className}`}>
      {subjects.map(({ subject, forms }) => (
        <SubjectFolder key={subject} subject={subject} forms={forms} />
      ))}
    </div>
  )
}
