import { FORMS } from '../content/subjects'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function FormTabs({ active = 'form-5' }) {
  const { lang } = useLanguage()
  return (
    <div data-testid="form-tabs" className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-white dark:bg-surface-dark border border-ink-200 dark:border-ink-800 shadow-soft">
      {FORMS.map((f) => {
        const isActive = f.id === active
        const disabled = !f.active
        return (
          <button
            key={f.id}
            disabled={disabled}
            data-testid={`form-tab-${f.id}`}
            className={`relative px-4 h-9 text-sm font-semibold rounded-full transition-all ${
              isActive
                ? 'bg-primary-700 text-white shadow-soft'
                : disabled
                ? 'text-ink-400 dark:text-ink-600 cursor-not-allowed'
                : 'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800'
            }`}
          >
            {f.label}
            {disabled && (
              <span className="ml-1.5 text-[9px] uppercase tracking-wider font-bold opacity-70">
                {t(lang, 'comingSoon')}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
