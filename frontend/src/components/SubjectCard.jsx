import { Link } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { formLabel } from '../content/subjects'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function SubjectCard({ subject, chapterCount = 0 }) {
  const { lang } = useLanguage()
  const Icon = Icons[subject.icon] || Icons.BookOpen
  const isActive = subject.active

  const content = (
    <div
      data-testid={`subject-card-${subject.slug}`}
      className={`group relative h-full rounded-2xl border p-6 md:p-7 transition-all duration-300 ease-out flex flex-col ${
        isActive
          ? 'bg-white dark:bg-surface-dark border-ink-200 dark:border-ink-800 hover:-translate-y-1 hover:shadow-lift hover:border-accent/60 cursor-pointer'
          : 'bg-ink-50/50 dark:bg-ink-900/40 border-ink-200/70 dark:border-ink-800/70 opacity-70 cursor-not-allowed'
      }`}
    >
      {isActive && (
        <span className="absolute top-0 left-6 -translate-y-1/2 inline-flex items-center px-2.5 py-1 rounded-full bg-accent text-white text-[10px] font-bold uppercase tracking-wider shadow-soft">
          Available
        </span>
      )}
      {!isActive && (
        <span className="absolute top-0 left-6 -translate-y-1/2 inline-flex items-center px-2.5 py-1 rounded-full bg-ink-300 dark:bg-ink-700 text-ink-700 dark:text-ink-200 text-[10px] font-bold uppercase tracking-wider">
          {t(lang, 'comingSoon')}
        </span>
      )}
      <div
        className={`w-12 h-12 rounded-xl grid place-items-center mb-5 ${
          isActive
            ? 'bg-primary-700 text-white group-hover:scale-110'
            : 'bg-ink-200 dark:bg-ink-800 text-ink-500'
        } transition-transform`}
      >
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">
          {subject.code} · {formLabel(subject.form)}
        </span>
        {subject.dlp && (
          <span className="text-[10px] uppercase tracking-[0.15em] font-semibold text-ink-500">
            DLP
          </span>
        )}
      </div>
      <h3 className="font-serif text-2xl font-semibold tracking-tight text-ink-900 dark:text-ink-50 leading-tight">
        {subject.name[lang] || subject.name.bm}
      </h3>
      {isActive && subject.blurb ? (
        <p className="mt-3 text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
          {subject.blurb[lang] || subject.blurb.bm}
        </p>
      ) : (
        <p className="mt-3 text-sm text-ink-500">
          {lang === 'bm'
            ? 'Nota untuk subjek ini akan dimuat naik tidak lama lagi.'
            : 'Notes for this subject will be added soon.'}
        </p>
      )}
      <div className="mt-auto pt-5 flex items-center justify-between text-xs">
        <span className="text-ink-500">
          {isActive ? `${chapterCount} ${t(lang, 'chapters')}` : '—'}
        </span>
        {isActive && (
          <span className="font-semibold text-primary-700 dark:text-primary-200 group-hover:text-accent inline-flex items-center gap-1 transition-colors">
            {lang === 'bm' ? 'Mula belajar' : 'Start learning'}
            <Icons.ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </span>
        )}
      </div>
    </div>
  )

  if (!isActive) return content
  return (
    <Link to={`/subject/${subject.slug}`} className="block h-full">
      {content}
    </Link>
  )
}
