import { Check } from 'lucide-react'
import { parseDay } from '../../lib/assignments'
import { dateLocale, useT } from '../../lib/i18n'

// Monday to Sunday, with the days that had some studying in them filled in.
export default function WeekDots({ week, className = '' }) {
  const { t, lang } = useT()
  const locale = dateLocale(lang)
  return (
    <ol className={`grid grid-cols-7 gap-1.5 ${className}`}>
      {week.map(({ day, studied, today, future }) => {
        const date = parseDay(day)
        return (
          <li key={day} className="grid justify-items-center gap-1">
            <span
              className={`grid h-8 w-8 place-items-center rounded-full border-2 ${
                studied
                  ? 'border-graphite bg-highlight-orange text-graphite dark:border-paper/30'
                  : today
                    ? 'border-graphite dark:border-paper/70'
                    : 'border-graphite/20 dark:border-paper/20'
              } ${future ? 'opacity-50' : ''}`}
            >
              {studied && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
              <span className="sr-only">
                {date.toLocaleDateString(locale, { weekday: 'long' })}
                {studied ? `, ${t('streak_studied')}` : ''}
              </span>
            </span>
            <span aria-hidden="true" className={`font-print text-[14px] leading-4 ${today ? 'text-graphite dark:text-paper' : 'text-graphite-muted dark:text-paper/50'}`}>
              {date.toLocaleDateString(locale, { weekday: 'narrow' })}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
