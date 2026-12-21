import { Link } from 'react-router-dom'
import { FORMS, formLabel } from '../content/subjects'
import { useT } from '../lib/i18n'

// The form switch, for the forms that have notes. `active` marks the one being
// viewed. On a subject page each form is a link (`linkFor`); on the subjects
// page it changes what is listed (`onSelect`).
export default function FormTabs({ active, linkFor = null, onSelect = null }) {
  const { t, lang } = useT()
  return (
    <div data-testid="form-tabs" className="seg" role="group" aria-label={t('form')}>
      {FORMS.filter((form) => form.active).map((form) => {
        const label = formLabel(form.id, lang)
        const href = form.id !== active && linkFor ? linkFor(form.id) : null
        if (linkFor && form.id !== active && !href) return null
        return href ? (
          <Link key={form.id} to={href} data-testid={`form-tab-${form.id}`} className="tap">
            {label}
          </Link>
        ) : (
          <button
            key={form.id}
            type="button"
            onClick={() => onSelect?.(form.id)}
            data-testid={`form-tab-${form.id}`}
            aria-pressed={form.id === active}
            className="tap"
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
