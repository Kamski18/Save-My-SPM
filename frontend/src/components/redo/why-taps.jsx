import { useId } from 'react'
import { BookOpen, Eye, Hourglass, Zap } from 'lucide-react'
import { useT } from '../../lib/i18n'
import { squish } from '../../lib/motion'
import { REASONS, useRedo, withReason } from '../../lib/redo'

export const REASON_LOOK = {
  careless: { icon: Zap, fill: 'bg-highlight-yellow' },
  unknown: { icon: BookOpen, fill: 'bg-highlight-pink' },
  misread: { icon: Eye, fill: 'bg-highlight-blue' },
  time: { icon: Hourglass, fill: 'bg-highlight-orange' },
}

// One tap under a missed question says why. The same tap again takes it back.
export default function WhyTaps({ id, className = '' }) {
  const { t } = useT()
  const label = useId()
  const [notes, change] = useRedo()
  const why = notes[id]?.why
  return (
    <div role="group" aria-labelledby={label} data-testid="why-taps" className={className}>
      <p id={label} className="small-print">
        {t('redo_whyAsk')}
      </p>
      <div className="mt-1.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {REASONS.map((reason) => {
          const { icon: Icon, fill } = REASON_LOOK[reason]
          const on = why === reason
          return (
            <button
              key={reason}
              type="button"
              data-why={reason}
              aria-pressed={on}
              onClick={(event) => {
                if (!on) squish(event.currentTarget)
                change((current) => withReason(current, id, reason))
              }}
              className={`tap btn btn-quiet !px-3 !text-[16px] ${on ? `!border-graphite !text-graphite ${fill} dark:!bg-highlight-yellow` : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t(`redo_${reason}`)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
