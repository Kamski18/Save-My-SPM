import { parseDay } from '../../lib/assignments'
import { dateLocale, useT } from '../../lib/i18n'
import { januaryPapers, januaryTitle } from '../../lib/january'

// The papers moved to January, to tick the ones being sat.
export default function JanuaryPapers({ today, value, onChange }) {
  const { t, lang } = useT()
  return (
    <fieldset data-testid="january-papers">
      <legend className="small-print !text-[16px]">{t('jan_pick')}</legend>
      <ul className="mt-2 grid gap-1">
        {januaryPapers(today).map((row) => {
          const on = value.includes(row.id)
          return (
            <li key={row.id}>
              <label className="tap-row flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-graphite/5 dark:hover:bg-white/10">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onChange(on ? value.filter((id) => id !== row.id) : [...value, row.id])}
                  className="h-5 w-5 shrink-0 accent-doodle-green"
                />
                <span className="min-w-0 flex-1 font-print text-[17px] leading-5 text-graphite dark:text-paper">{januaryTitle(row, t, lang)}</span>
                <span className="small-print shrink-0">
                  {parseDay(row.date).toLocaleDateString(dateLocale(lang), { weekday: 'short', day: 'numeric', month: 'short' })}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 small-print">{t('jan_slip')}</p>
    </fieldset>
  )
}
