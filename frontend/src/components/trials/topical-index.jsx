import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import {
  getCombinedTopicGroups,
  topicQuestionCount,
} from '../../content/trials/topics'

function questionLabel(count) {
  return `${count} ${count === 1 ? 'question' : 'questions'}`
}

function TopicRow({ topic }) {
  const count = topicQuestionCount(topic)

  return (
    <Link
      to={`/trials/topical/${topic.id}`}
      data-testid={`topical-topic-${topic.id}`}
      className="tap-row group flex items-start gap-3 border-b border-rule/80 py-3.5 transition-colors hover:bg-surface-light/70 dark:border-rule-dark/80 dark:hover:bg-white/[0.03]"
    >
      <span
        className="w-6 shrink-0 pt-0.5 text-right text-[13px] font-semibold leading-5 tabular-nums text-graphite-muted dark:text-paper/40"
        aria-hidden="true"
      >
        {topic.chapter}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold leading-5 text-graphite dark:text-paper/90">
          {topic.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-print text-graphite-muted dark:text-paper/45">
          {topic.paper1.length > 0 && <span>{topic.paper1.length} MCQs</span>}
          {topic.paper2.length > 0 && (
            <span>
              {topic.paper2.length} written
              {topic.paper1.length > 0 ? ' · ' : ''}
              {questionLabel(count)}
            </span>
          )}
        </span>
      </span>

      <ArrowUpRight
        className="mt-1 h-4 w-4 shrink-0 text-graphite-muted/60 transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-school dark:text-paper/35 dark:group-hover:text-school-light motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
        aria-hidden="true"
      />
    </Link>
  )
}

// The combined topic list for every trial. Rows are grouped by form so a
// student can scan the syllabus in the same order as the notes, while the paper
// counts show what every trial covers together.
export default function TopicalIndex({ className = '' }) {
  const groups = getCombinedTopicGroups()
  if (!groups.length) return null

  return (
    <div className={`space-y-7 ${className}`}>
      {groups.map((group) => {
        const total = group.topics.reduce(
          (sum, topic) => sum + topicQuestionCount(topic),
          0,
        )
        const id = `topical-${group.form.replace(/\s+/g, '-').toLowerCase()}`

        return (
          <section key={group.form} aria-labelledby={id}>
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-graphite/15 pb-2 dark:border-paper/15">
              <div className="flex items-baseline gap-2.5">
                <h3
                  id={id}
                  className="font-serif text-lg leading-none tracking-[-0.02em] text-graphite dark:text-paper"
                >
                  {group.form}
                </h3>
                <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                  {group.topics.length} topics
                </span>
              </div>
              <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
                {questionLabel(total)}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 sm:gap-x-10">
              {group.topics.map((topic) => (
                <TopicRow key={topic.id} topic={topic} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
