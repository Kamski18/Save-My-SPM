import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { t } from '../lib/i18n'

export default function Flashcard({ front, back, index }) {
  const [flipped, setFlipped] = useState(false)
  const flipLabel = t('en', 'flip')

  return (
    <button
      type="button"
      onClick={() => setFlipped((value) => !value)}
      data-testid={`flashcard-${index}`}
      className={`flip-card tap-card ${flipped ? 'flipped' : ''} block min-h-[14rem] w-full text-left sm:min-h-[15rem]`}
      aria-pressed={flipped}
      aria-label={flipped ? flipLabel : `${flipLabel}: ${front}`}
    >
      <div className="flip-card-inner h-full">
        <div className="flip-face flex flex-col justify-between border border-rule bg-surface-light card-inset-lg text-graphite shadow-soft transition-colors hover:border-school/35 dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:hover:border-school-light/30">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/45">
              Card {String(index + 1).padStart(2, '0')}
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="font-serif text-xl leading-snug tracking-[-0.01em] text-graphite dark:text-paper sm:text-[1.35rem]">
            {front}
          </div>
          <div className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            <span className="h-px w-4 bg-school dark:bg-school-light" aria-hidden="true" />
            {flipLabel}
          </div>
        </div>

        {/* Back face: same colours as the front, in both themes */}
        <div className="flip-face flip-back flex flex-col justify-between border border-rule bg-surface-light card-inset-lg text-graphite shadow-soft transition-colors hover:border-school/35 dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:hover:border-school-light/30">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-graphite-muted dark:text-paper/45">
              Answer
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="text-[15px] font-medium leading-relaxed text-graphite dark:text-paper sm:text-base">
            {back}
          </div>
          <div className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-graphite-muted dark:text-paper/40">
            <span className="h-px w-4 bg-school dark:bg-school-light" aria-hidden="true" />
            {flipLabel}
          </div>
        </div>
      </div>
    </button>
  )
}