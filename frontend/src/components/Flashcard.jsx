import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { useT } from '../lib/i18n'

// Card text containing $...$ leaves the build as KaTeX HTML (see `quizMath` in
// vite.config.js), so it has to be injected; rendering it as a text node showed
// the raw markup and stretched the card to thousands of pixels. Plain text, which
// can contain symbols like "a < 0", stays a text node.
const HTML_TAG = /<\/?[a-z][^>]*>/i
const cardText = (value) =>
  typeof value === 'string' && HTML_TAG.test(value)
    ? { dangerouslySetInnerHTML: { __html: value } }
    : { children: value }

export default function Flashcard({ front, back, index }) {
  const [flipped, setFlipped] = useState(false)
  const { t } = useT()
  const flipLabel = t('flip')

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
            <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
              {t('cardNumber', { n: String(index + 1).padStart(2, '0') })}
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div
            className="font-sans text-lg font-medium leading-snug tracking-[-0.01em] text-graphite dark:text-paper sm:text-xl"
            {...cardText(front)}
          />
          <div className="inline-flex items-center gap-2 text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
            <span className="h-px w-4 bg-school dark:bg-school-light" aria-hidden="true" />
            {flipLabel}
          </div>
        </div>

        {/* Back face: same colours as the front, in both themes */}
        <div className="flip-face flip-back flex flex-col justify-between border border-rule bg-surface-light card-inset-lg text-graphite shadow-soft transition-colors hover:border-school/35 dark:border-rule-dark dark:bg-surface-dark dark:text-paper dark:hover:border-school-light/30">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12.5px] font-print text-graphite-muted dark:text-paper/45">
              {t('answer')}
            </span>
            <span className="grid h-7 w-7 place-items-center border border-rule text-graphite-muted dark:border-rule-dark dark:text-paper/45">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div
            className="text-[16.5px] font-medium leading-relaxed text-graphite dark:text-paper sm:text-base"
            {...cardText(back)}
          />
          <div className="inline-flex items-center gap-2 text-[12.5px] font-print text-graphite-muted dark:text-paper/40">
            <span className="h-px w-4 bg-school dark:bg-school-light" aria-hidden="true" />
            {flipLabel}
          </div>
        </div>
      </div>
    </button>
  )
}