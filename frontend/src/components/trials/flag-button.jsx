import { Flag } from 'lucide-react'
import { useT } from '../../lib/i18n'
import { squish } from '../../lib/motion'

// "Come back to this one", kept with the draft.
export default function FlagButton({ on, onToggle, n, compact = false }) {
  const { t } = useT()
  return (
    <button
      type="button"
      data-testid="flag-question"
      aria-pressed={on}
      aria-label={t('pp_flagLabel', { n })}
      title={t('pp_flagLabel', { n })}
      onClick={(event) => {
        if (!on) squish(event.currentTarget)
        onToggle()
      }}
      className={`tap btn btn-quiet ${compact ? 'max-sm:w-11 max-sm:!px-0' : ''} ${on ? '!border-graphite !bg-highlight-pink !text-graphite' : ''}`}
    >
      <Flag className={`h-[18px] w-[18px] ${on ? 'fill-doodle-red text-doodle-red' : ''}`} aria-hidden="true" />
      <span className={compact ? 'max-sm:hidden' : 'max-[359px]:hidden'}>{t(on ? 'pp_flagged' : 'pp_flag')}</span>
    </button>
  )
}
