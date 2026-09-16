import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Info } from 'lucide-react'
import ChapterCard from '../components/ChapterCard'
import FormTabs from '../components/FormTabs'
import { getSubjectContent } from '../lib/content'
import { SUBJECTS, formLabel } from '../content/subjects'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

// The same subject can exist for more than one form (Sejarah T4 / T5), so the
// form tabs link to the sibling entry when there is one.
function siblingFor(meta) {
  return (formId) => {
    const sib = SUBJECTS.find(
      (s) => s.active && s.form === formId && s.name.bm === meta.name.bm && s.slug !== meta.slug,
    )
    return sib ? `/subject/${sib.slug}` : null
  }
}

export default function Subject() {
  const { subjectSlug } = useParams()
  const data = getSubjectContent(subjectSlug)
  const meta = SUBJECTS.find((s) => s.slug === subjectSlug)
  const { lang } = useLanguage()

  if (!data || !meta) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">Subject not found</h1>
        <Link to="/" className="mt-4 inline-flex text-accent">
          ← Home
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Subject hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-700 to-primary-500"></div>
        <div className="absolute inset-0 bg-dot-grid bg-dot-24 opacity-15"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20 pb-14 text-white">
          <Link
            to="/"
            data-testid="back-home"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <div className="mt-5 flex items-end justify-between flex-wrap gap-6">
            <div className="max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] font-bold text-white/80">
                {meta.code} · {formLabel(meta.form)} · KSSM
              </div>
              <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
                {meta.name[lang] || meta.name.bm}
              </h1>
              <p className="mt-4 text-base md:text-lg text-white/85 leading-relaxed">
                {data.description}
              </p>
              <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-semibold">
                <Info className="w-3.5 h-3.5" />
                {meta.dlp ? 'BM / EN (DLP)' : t(lang, 'onlyBM')} · {data.chapters.length}{' '}
                {t(lang, 'chapters')}
              </div>
            </div>
            <div className="hidden md:block">
              <FormTabs active={meta.form} linkFor={siblingFor(meta)} />
            </div>
          </div>
        </div>
      </section>

      {/* Chapters list */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="rounded-2xl bg-white dark:bg-surface-dark border border-ink-200 dark:border-ink-800 p-4 md:p-6 shadow-lift">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                {lang === 'bm' ? 'Bab' : 'Chapters'}
              </div>
              <h2 className="mt-0.5 font-serif text-2xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
                {lang === 'bm' ? 'Pilih bab untuk mula' : 'Pick a chapter to begin'}
              </h2>
            </div>
            <span className="text-sm text-ink-500">
              {data.chapters.length} {t(lang, 'chapters')}
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
            {data.chapters.map((ch, i) => (
              <ChapterCard
                key={ch.slug}
                subjectSlug={subjectSlug}
                chapter={ch}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
