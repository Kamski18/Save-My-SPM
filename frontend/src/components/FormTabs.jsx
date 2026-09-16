import { Link } from 'react-router-dom'
import { FORMS } from '../content/subjects'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

// `active` marks the form being viewed. Two ways to make the others usable:
//   linkFor(formId) -> href   navigates (used on a subject page)
//   onSelect(formId)          switches local state (used on the home grid)
// With neither, the tabs render as plain buttons.
export default function FormTabs({ active = 'form-5', linkFor = null, onSelect = null }) {
  const { lang } = useLanguage()
  return (
    <div
      data-testid="form-tabs"
      className="w-full sm:w-auto overflow-x-auto sm:overflow-visible -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-thin"
    >
      <div className="inline-flex gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-surface-dark border border-ink-200 dark:border-ink-800 shadow-soft whitespace-nowrap">
        {FORMS.map((f) => {
          const isActive = f.id === active
          const href = !isActive && linkFor && f.active ? linkFor(f.id) : null
          const disabled = !f.active

          const shell = `shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-4 h-9 text-sm font-semibold rounded-xl transition-all ${
            isActive
              ? 'bg-primary-700 text-white shadow-soft'
              : disabled
              ? 'text-ink-400 dark:text-ink-600 cursor-not-allowed'
              : 'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800'
          }`

          const inner = (
            <>
              {f.label}
              {disabled && (
                <span className="text-[9px] uppercase tracking-wider font-bold opacity-70">
                  {t(lang, 'comingSoon')}
                </span>
              )}
            </>
          )

          if (href) {
            return (
              <Link key={f.id} to={href} data-testid={`form-tab-${f.id}`} className={shell}>
                {inner}
              </Link>
            )
          }

          return (
            <button
              key={f.id}
              disabled={disabled}
              onClick={!disabled && onSelect && !isActive ? () => onSelect(f.id) : undefined}
              data-testid={`form-tab-${f.id}`}
              className={shell}
            >
              {inner}
            </button>
          )
        })}
      </div>
    </div>
  )
}
