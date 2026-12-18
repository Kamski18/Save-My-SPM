import { Link } from 'react-router-dom'
import { FORMS } from '../content/subjects'
import { useT } from '../lib/i18n'
import { formLabel } from '../content/subjects'

// `active` marks the form being viewed. Two ways to make the others usable:
//   linkFor(formId) -> href   navigates (used on a subject page)
//   onSelect(formId)          switches local state (used on the home grid)
// With neither, the tabs render as plain buttons.
export default function FormTabs({
  active = 'form-5',
  linkFor = null,
  onSelect = null,
  tone = 'light',
}) {
  const dark = tone === 'dark'
  const { t, lang } = useT()

  return (
    <div
      data-testid="form-tabs"
      className="w-full min-w-0 overflow-x-auto scrollbar-thin sm:w-auto sm:overflow-visible"
    >
      <div className="inline-flex items-end gap-1 sm:gap-2">
        {FORMS.map((form) => {
          const isActive = form.id === active
          const href = !isActive && linkFor && form.active ? linkFor(form.id) : null
          const disabled = !form.active

          const shell = `tap inline-flex h-9 shrink-0 items-center border-b-2 px-1.5 text-[12.5px] font-semibold transition-colors sm:px-2 ${
            isActive
              ? dark
                ? 'border-school text-graphite dark:border-school-light dark:text-white'
                : 'border-school text-graphite dark:border-school-light dark:text-paper'
              : disabled
                ? 'cursor-not-allowed border-transparent opacity-35'
                : dark
                  ? 'border-transparent text-graphite-muted hover:border-school/40 hover:text-graphite dark:text-white/50 dark:hover:border-white/30 dark:hover:text-white'
                  : 'border-transparent text-graphite-muted hover:border-school/40 hover:text-graphite dark:text-paper/55 dark:hover:border-school-light/40 dark:hover:text-paper'
          }`

          // The coming-soon note is intentionally kept out of the tab label:
          // five full labels plus the note cannot fit the subject header column.
          const label = formLabel(form.id, lang)
          const inner = (
            <>
              {lang === 'ms' ? form.bmTabLabel || label : label}
              {disabled && <span className="sr-only">, {t('comingSoon')}</span>}
            </>
          )

          if (href) {
            return (
              <Link
                key={form.id}
                to={href}
                data-testid={`form-tab-${form.id}`}
                aria-label={label}
                className={shell}
              >
                {inner}
              </Link>
            )
          }

          return (
            <button
              key={form.id}
              type="button"
              disabled={disabled}
              title={
                disabled ? `${label} (${t('comingSoon')})` : label
              }
              onClick={!disabled && onSelect && !isActive ? () => onSelect(form.id) : undefined}
              data-testid={`form-tab-${form.id}`}
              aria-label={
                disabled ? `${label} (${t('comingSoon')})` : label
              }
              aria-pressed={isActive}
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
