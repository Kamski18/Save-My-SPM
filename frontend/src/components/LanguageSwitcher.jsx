import { Languages } from 'lucide-react'
import { LANGUAGES, useLanguage, useT } from '../lib/i18n'

// With a handful of languages every option fits on one pill, so switching is a
// single tap. Past three the pill would crowd the header, so it turns into a
// dropdown instead; nothing else needs to change when a language is added.
const PILL_LIMIT = 3

export default function LanguageSwitcher({ compact = false, className = '' }) {
  const [lang, setLang] = useLanguage()
  const { t } = useT()

  if (LANGUAGES.length > PILL_LIMIT) {
    return (
      <label className={`relative inline-flex items-center ${className}`}>
        <span className="sr-only">{t('language')}</span>
        <Languages
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 h-4 w-4 text-graphite/55 dark:text-paper/50"
        />
        <select
          value={lang}
          onChange={(event) => setLang(event.target.value)}
          data-testid="language-select"
          className="tap h-10 appearance-none rounded-xl border-2 border-graphite/15 bg-paper pl-8 pr-3 font-print text-[16px] text-graphite outline-none focus:border-doodle-blue dark:border-rule-dark dark:bg-surface-dark dark:text-paper"
        >
          {LANGUAGES.map((language) => (
            <option key={language.code} value={language.code}>
              {compact ? language.short : language.label}
            </option>
          ))}
        </select>
      </label>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label={t('language')}
      data-testid="language-switcher"
      className={`inline-flex h-11 items-center rounded-full md:h-10 border-2 border-graphite/15 bg-paper p-0.5 dark:border-rule-dark dark:bg-surface-dark ${className}`}
    >
      {LANGUAGES.map((language) => {
        const active = language.code === lang
        return (
          <button
            key={language.code}
            type="button"
            role="radio"
            aria-checked={active}
            lang={language.htmlLang}
            title={language.label}
            data-testid={`language-${language.code}`}
            onClick={() => setLang(language.code)}
            className={`tap h-full rounded-full px-3 font-print text-[15px] leading-none transition-colors ${
              active
                ? 'bg-highlight-yellow text-graphite dark:bg-highlight-yellow/25 dark:text-paper'
                : 'text-graphite-soft hover:text-graphite dark:text-paper/70 dark:hover:text-paper'
            }`}
          >
            {compact ? language.short : language.label}
          </button>
        )
      })}
    </div>
  )
}
