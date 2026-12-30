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

  return (
    <button
      type="button"
      onClick={() => setFlipped((value) => !value)}
      data-testid={`flashcard-${index}`}
      className={`flip-card tap-card ${flipped ? 'flipped' : ''} block min-h-[14rem] w-full text-left sm:min-h-[15rem]`}
      aria-pressed={flipped}
    >
      <span className="sr-only">{t('flip')}: </span>
      <div className="flip-card-inner h-full">
        {/* Only the side that is up is read out. */}
        <div aria-hidden={flipped} className="sheet flip-face relative grid place-items-center p-6 text-center text-graphite dark:text-paper">
          <span className="num absolute left-4 top-4" aria-hidden="true">
            {index + 1}
          </span>
          <RotateCw className="absolute bottom-4 right-4 h-5 w-5 opacity-40" aria-hidden="true" />
          <div className="max-w-full text-lg font-medium leading-snug sm:text-xl" {...cardText(front)} />
        </div>
        <div aria-hidden={!flipped} className="sheet flip-face flip-back relative grid place-items-center !bg-highlight-green p-6 text-center !text-graphite">
          <RotateCw className="absolute bottom-4 right-4 h-5 w-5 opacity-40" aria-hidden="true" />
          <div className="max-w-full text-[17px] font-medium leading-relaxed" {...cardText(back)} />
        </div>
      </div>
    </button>
  )
}
