import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import Markdown from './Markdown'

export default function QuizQuestion({ q, a, index }) {
  const [show, setShow] = useState(false)
  const { lang } = useLanguage()
  return (
    <div
      data-testid={`quiz-question-${index}`}
      className="rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark p-5 md:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 inline-grid place-items-center w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200 text-sm font-bold">
          {index + 1}
        </span>
        <div className="font-serif text-lg text-ink-900 dark:text-ink-50 leading-snug min-w-0 flex-1">
          <Markdown>{q}</Markdown>
        </div>
      </div>
      <button
        onClick={() => setShow((v) => !v)}
        data-testid={`quiz-toggle-${index}`}
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-primary-hover"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        {show ? t(lang, 'hideAnswer') : t(lang, 'showAnswer')}
      </button>
      {show && (
        <div className="mt-3 rounded-xl border-l-4 border-accent bg-accent/5 dark:bg-accent/10 p-4 text-sm text-ink-700 dark:text-ink-200 leading-relaxed animate-fade-in">
          <Markdown>{a}</Markdown>
        </div>
      )}
    </div>
  )
}
