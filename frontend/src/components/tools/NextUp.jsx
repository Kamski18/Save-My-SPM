import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, FileText, ListTodo, Timer } from 'lucide-react'
import BookCover from '../ui/subject-art'
import { isSubject, subjectId } from '../../lib/subject-name'
import { useT } from '../../lib/i18n'

// The one thing to do now, with the page's one yellow button. `next` comes from
// nextAction in lib/study-loop; a suggestion already carries its own words.
export default function NextUp({ next, today, allDone, onStart }) {
  const { t } = useT()
  const { source, item } = next
  const planned = source === 'plan' || source === 'ahead'
  const card = planned
    ? {
        label: t(source === 'ahead' ? 'flow_nextAhead' : item.due < today ? 'flow_nextLate' : 'flow_nextUp'),
        subject: item.subject,
        title: item.title,
        to: item.to,
        action: item.to ? t('trials_start') : t('flow_startTimer'),
      }
    : source === 'suggestion'
      ? item
      : { label: t('flow_tryPaper'), action: t('flow_try'), ...(item || { title: t('navPastPapers'), to: '/trials' }) }
  const label = !planned && allDone ? t('flow_nextDone') : card.label
  const Icon = card.to?.startsWith('/trials') ? FileText : card.to ? BookOpen : ListTodo
  const button = 'tap btn btn-primary mt-3 max-lg:col-span-full max-lg:mt-1 max-lg:h-12 max-lg:w-full lg:justify-self-start'

  return (
    <div data-testid="next-up" className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2.5 lg:gap-y-0">
      <span className="lg:row-span-2 lg:self-center">
        {isSubject(card.subject) ? (
          <BookCover mini name={subjectId(card.subject)} className="w-12 lg:w-[4.5rem]" />
        ) : (
          <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-graphite bg-highlight-yellow text-graphite dark:border-paper/30">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
      </span>
      <div className="min-w-0 lg:self-end">
        <h2 className="small-print !text-[16px]">{label}</h2>
        <p className="mt-0.5 line-clamp-2 break-words font-print pb-0.5 text-[19px] leading-7 text-graphite dark:text-paper lg:text-[21px]">{card.title}</p>
        {(card.meta || card.detail) && <p className="truncate small-print">{card.meta || card.detail}</p>}
      </div>
      {card.to ? (
        <Link to={card.to} data-testid="next-start" className={button}>
          {card.action}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <button type="button" onClick={() => onStart(item.id)} data-testid="next-start" className={button}>
          <Timer className="h-4 w-4" aria-hidden="true" />
          {card.action}
        </button>
      )}
    </div>
  )
}
