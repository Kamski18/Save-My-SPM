import { useState } from 'react'
import { X } from 'lucide-react'
import { useT } from '../lib/i18n'

const SEEN_KEY = 'sms-beta-seen'

function wasClosed() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

// A strip above the menu that scrolls away with the page. Once closed it stays
// closed on this device; the Beta tag beside the logo is always there.
export default function BetaNotice() {
  const { t } = useT()
  const [closed, setClosed] = useState(wasClosed)
  if (closed) return null

  const close = () => {
    setClosed(true)
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      // Storage blocked: it stays closed until the next visit.
    }
  }

  return (
    <aside
      aria-label={t('betaTag')}
      data-testid="beta-notice"
      className="border-b-2 border-graphite/15 bg-highlight-yellow text-graphite dark:border-rule-dark dark:bg-highlight-yellow/20 dark:text-paper print:hidden"
    >
      <div className="page-container flex items-center gap-3 py-1">
        <p className="flex-1 py-1.5 font-print text-[17px] leading-snug sm:text-center">{t('betaNotice')}</p>
        <button
          type="button"
          onClick={close}
          aria-label={t('betaClose')}
          className="tap -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors hover:bg-graphite/10 dark:hover:bg-white/10"
        >
          <X className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
