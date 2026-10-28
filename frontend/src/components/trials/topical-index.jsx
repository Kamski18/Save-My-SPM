import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import {
  getTrialTopicGroups,
  topicQuestionCount,
} from '../../content/trials/topics'

function questionLabel(count) {
  return `${count} ${count === 1 ? 'question' : 'questions'}`
}

function TopicRow({ trial, topic }) {
  const count = topicQuestionCount(topic)

  return (
    <Link
      to={`/trials/${trial.id}/topical/${topic.id}`}
      data-testid={`topical-topic-${topic.id}`}
      className="tap-row group flex items-start gap-3 border-b border-rule/80 py-3.5 transition-colors hover:bg-surface-light/70 dark:border-rule-dark/80 dark:hover:bg-white/[0.025]"
    >
      <span
        className="w-7 shrink-0 pt-0.5 font-serif text-lg leading-none tabular-nums text-graphite-muted/45 dark:text-paper/25"
        aria-hidden="true"
      >
        {String(topic.chapter).padStart(2, '0')}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold leading-5 text-graphite dark:text-paper/85">
          {topic.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-graphite-muted dark:text-paper/40">
          {topic.paper1.length > 0 && (
            <span>Paper 1 · {topic.paper1.length}</span>
          )}
          {topic.paper2.length > 0 && (
            <span>Paper 2 · {topic.paper2.length}</span>
          )}
          <span className="text-graphite-muted/65 dark:text-paper/25">
            {questionLabel(count)}
          </span>
        </span>
      </span>

      <ArrowUpRight
        className="mt-1 h-3.5 w-3.5 shrink-0 text-graphite-muted/50 transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-school dark:text-paper/30 dark:group-hover:text-school-light motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
        aria-hidden="true"
      />
    </Link>
  )
}

// The topic list shared by the trial index and the trial overview. Rows are
// grouped by form so a student can scan the syllabus in the same order as the
// notes, while the paper counts show what the trial actually covers.
export default function TopicalIndex({ trial, className = '' }) {
  const groups = getTrialTopicGroups(trial.id)
  if (!groups.length) return null

  return (
    <div className={`space-y-7 ${className}`}>
      {groups.map((group) => {
        const total = group.topics.reduce(
          (sum, topic) => sum + topicQuestionCount(topic),
          0,
        )

        return (
          <section
            key={group.form}
            aria-labelledby={`topical-${trial.id}-${group.form.replace(/\s+/g, '-').toLowerCase()}`}
          >
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-graphite/15 pb-2 dark:border-paper/15">
              <div className="flex items-baseline gap-2.5">
                <h3
                  id={`topical-${trial.id}-${group.form.replace(/\s+/g, '-').toLowerCase()}`}
                  className="font-serif text-lg leading-none tracking-[-0.02em] text-graphite dark:text-paper"
                >
                  {group.form}
                </h3>
                <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/35">
                  {group.topics.length} topics
                </span>
              </div>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/40">
                {questionLabel(total)}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 sm:gap-x-10">
              {group.topics.map((topic) => (
                <TopicRow key={topic.id} trial={trial} topic={topic} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
