import { X } from 'lucide-react'
import { filterChoices, isFiltered, NO_FILTERS } from '../../lib/trial-browse'
import { useT } from '../../lib/i18n'

// Year, state and paper as the phone's own pickers, and one switch. A choice
// that is set is highlighted, and a filter with nothing to choose is left out.
export default function PaperFilters({ trials, filters, onChange, children }) {
  const { t } = useT()
  const { years, states, papers } = filterChoices(trials)
  const pickers = [
    { key: 'year', all: t('pp_allYears'), label: t('pp_year'), options: years.map((value) => [value, value]) },
    { key: 'state', all: t('pp_allStates'), label: t('pp_state'), options: states.map((value) => [value, value]) },
    { key: 'paper', all: t('pp_allTypes'), label: t('paperWord'), options: papers.map((value) => [value, `${t('paperWord')} ${value}`]) },
  ].filter((picker) => picker.options.length > 1)

  return (
    <div role="group" aria-label={t('pp_filters')} className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0">
      {pickers.length > 0 && (
        <div className="flex shrink-0 gap-2 sm:gap-2.5">
          {pickers.map(({ key, all, label, options }) => (
            <select
              key={key}
              value={filters[key]}
              onChange={(event) => onChange({ ...filters, [key]: event.target.value })}
              aria-label={label}
              data-testid={`filter-${key}`}
              className={`field !w-auto cursor-pointer text-ellipsis !px-2 max-sm:max-w-[6.6rem] sm:!px-3 ${
                filters[key] ? '!border-graphite !bg-highlight-yellow !text-graphite dark:[color-scheme:light]' : ''
              }`}
            >
              <option value="">{all}</option>
              {options.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}
      <button
        type="button"
        aria-pressed={filters.todo}
        data-testid="filter-todo"
        onClick={() => onChange({ ...filters, todo: !filters.todo })}
        className={`tap btn btn-quiet shrink-0 max-sm:!px-3 ${filters.todo ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
      >
        {t('pp_notDone')}
      </button>
      {isFiltered(filters) && (
        <button type="button" onClick={() => onChange(NO_FILTERS)} data-testid="filter-clear" className="tap btn btn-quiet shrink-0">
          <X className="h-4 w-4" aria-hidden="true" />
          {t('pp_clear')}
        </button>
      )}
      {children}
    </div>
  )
}
