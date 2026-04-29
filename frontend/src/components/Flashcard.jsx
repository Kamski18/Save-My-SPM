import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function Flashcard({ front, back, index }) {
  const [flipped, setFlipped] = useState(false)
  const { lang } = useLanguage()
  return (
    <button
      type="button"
      onClick={() => setFlipped((v) => !v)}
      data-testid={`flashcard-${index}`}
      className={`flip-card ${flipped ? 'flipped' : ''} block w-full text-left h-56 sm:h-60`}
      aria-pressed={flipped}
    >
      <div className="flip-card-inner h-full">
        <div className="flip-face rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-6 flex flex-col justify-between shadow-soft hover:border-accent/60 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
              Card {String(index + 1).padStart(2, '0')}
            </span>
            <RotateCw className="w-4 h-4 text-ink-400" />
          </div>
          <div className="font-serif text-xl sm:text-2xl text-ink-900 dark:text-ink-50 leading-snug">
            {front}
          </div>
          <div className="text-xs text-ink-500">{t(lang, 'flip')}</div>
        </div>
        <div className="flip-face flip-back rounded-2xl border border-accent/40 bg-primary-700 text-white p-6 flex flex-col justify-between shadow-lift">
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-bold">
            Answer
          </span>
          <div className="font-serif text-lg sm:text-xl leading-snug">{back}</div>
          <div className="text-xs text-white/70">{t(lang, 'flip')}</div>
        </div>
      </div>
    </button>
  )
}
