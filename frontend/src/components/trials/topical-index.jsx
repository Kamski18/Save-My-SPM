import { Link } from 'react-router-dom'
import { topicQuestionCount } from '../../content/trials/topics'
import { formLabelOf, topicName } from './topic-form'
import { useT } from '../../lib/i18n'

// Every chapter with its questions pulled out of all the papers, in the order
// the notes are in.
export default function TopicalIndex({ forms }) {
  const { t, lang } = useT()
  return forms.map(({ form, topics }) => (
    <section key={form} aria-label={formLabelOf(form, lang)} className="mt-8 first:mt-0">
      <h2 className="mb-3 title-section">{formLabelOf(form, lang)}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => {
          const count = topicQuestionCount(topic)
          return (
            <li key={topic.id}>
              <Link
                to={`/trials/topical/${topic.id}`}
                data-testid={`topical-topic-${topic.id}`}
                className="tap-card sheet sheet-link flex h-full items-center gap-3.5 p-3.5"
              >
                {topic.chapter != null && <span className="num num-lg">{topic.chapter}</span>}
                <span className="min-w-0">
                  <span className="block font-print text-[18px] leading-6 text-graphite dark:text-paper">{topicName(topic, lang)}</span>
                  <span className="block small-print">
                    {t(count === 1 ? 'questionCountOne' : 'trials_questionsCount', { n: count })}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  ))
}
