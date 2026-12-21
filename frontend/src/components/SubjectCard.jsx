import { Link } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { subjectName } from '../lib/subject-name'
import BookCover from './ui/subject-art'
import ProgressBar, { percentOf } from './ui/progress-bar'

// A subject as its cover, with how much of it is done underneath. The notes and
// the past papers both open with a shelf of these. `name` is the English name.
function SubjectCard({ to, name, done, total, line, testId }) {
  const { lang } = useT()
  const title = subjectName(name, lang)
  return (
    <Link to={to} data-testid={testId} aria-label={`${title}, ${line}`} className="tap-card group block rounded-xl">
      <BookCover
        name={name}
        title={title}
        className="transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transition-none"
      />
      <ProgressBar className="mt-3" size="sm" percent={percentOf(done, total)} label={title} />
      <span className="mt-1 block small-print">{line}</span>
    </Link>
  )
}

export default function SubjectShelf({ subjects }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-8">
      {subjects.map((subject) => (
        <li key={subject.to}>
          <SubjectCard {...subject} />
        </li>
      ))}
    </ul>
  )
}
