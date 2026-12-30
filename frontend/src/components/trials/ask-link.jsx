import { Link } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import { askPath } from '../../lib/paper-results'
import { subjectId } from '../../lib/subject-name'
import { useT } from '../../lib/i18n'

// Quiet on purpose: it sits under every reviewed question. It opens the
// community with the paper and question number filled in.
export default function AskLink({ trial, paper, n, className = '' }) {
  const { t } = useT()
  return (
    <Link
      to={askPath({ trial, paper, n, subject: subjectId(trial.subject) })}
      data-testid={`ask-${n}`}
      className={`tap-row inline-flex min-h-11 items-center gap-2 rounded-lg font-print text-[16px] text-graphite-soft underline decoration-graphite/30 underline-offset-4 hover:text-graphite hover:decoration-graphite dark:text-paper/70 dark:decoration-paper/30 dark:hover:text-paper ${className}`}
    >
      <MessagesSquare className="h-[18px] w-[18px]" aria-hidden="true" />
      {t('pp_ask')}
    </Link>
  )
}
