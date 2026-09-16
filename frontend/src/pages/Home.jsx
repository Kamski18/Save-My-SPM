import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Sparkles, BookOpen, Github } from 'lucide-react'
import FormTabs from '../components/FormTabs'
import SubjectCard from '../components/SubjectCard'
import { SUBJECTS, FORMS, formLabel } from '../content/subjects'
import { CONTENT, searchAll } from '../lib/content'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  // Which form's subjects the grid below shows. Defaults to the newest form
  // that actually has content, so the grid is never empty on first load.
  const [form, setForm] = useState(
    () => [...FORMS].reverse().find((f) => f.active)?.id || 'form-5',
  )
  const formSubjects = SUBJECTS.filter((s) => s.form === form)
  useEffect(() => setResults(searchAll(q).slice(0, 5)), [q])

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-dot-grid bg-dot-24 opacity-60 dark:opacity-40"></div>
          <div className="absolute -top-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-primary-500/10 blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-24 pb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200 text-xs font-bold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" />
              {t(lang, 'overlineFreeNotes')}
            </div>
            <h1 className="mt-5 font-serif font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.05] text-ink-900 dark:text-ink-50">
              {lang === 'bm' ? (
                <>
                  Lulus SPM <span className="text-accent italic">tanpa stress.</span>
                </>
              ) : (
                <>
                  Pass SPM <span className="text-accent italic">without stress.</span>
                </>
              )}
            </h1>
            <p className="mt-5 text-lg md:text-xl text-ink-600 dark:text-ink-300 leading-relaxed max-w-2xl">
              {t(lang, 'heroLead')}
            </p>

            {/* Search box */}
            <div className="mt-8 relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
              <input
                data-testid="hero-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t(lang, 'searchPlaceholder')}
                className="w-full h-14 pl-12 pr-32 rounded-full bg-white dark:bg-surface-dark border border-ink-200 dark:border-ink-800 shadow-soft focus:border-accent focus:shadow-lift outline-none text-base transition-all"
              />
              <Link
                to="/subject/sejarah"
                data-testid="hero-cta"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-primary-700 hover:bg-primary-hover text-white text-sm font-semibold shadow-soft"
              >
                {lang === 'bm' ? 'Mula' : 'Start'} <ArrowRight className="w-4 h-4" />
              </Link>
              {q && results.length > 0 && (
                <div className="absolute mt-2 left-0 right-0 z-50 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 shadow-lift overflow-hidden">
                  {results.map((r) => (
                    <button
                      key={r.subjectSlug + r.chapter.slug}
                      onClick={() => navigate(`/subject/${r.subjectSlug}/${r.chapter.slug}`)}
                      className="w-full text-left px-4 py-3 hover:bg-ink-50 dark:hover:bg-ink-800/60 flex items-center gap-3 border-b last:border-b-0 border-ink-100 dark:border-ink-800"
                    >
                      <span className="w-7 h-7 grid place-items-center rounded-md bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200 text-xs font-bold">
                        {r.chapter.id}
                      </span>
                      <span className="text-sm font-medium text-ink-800 dark:text-ink-100">
                        {r.chapter.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> KSSM aligned
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Github className="w-3.5 h-3.5" /> Free to use
              </span>
              <span>· {lang === 'bm' ? 'Tiada login' : 'No login'}</span>
              <span>· {lang === 'bm' ? 'Mobile-first' : 'Responsive'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Form selector */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
              {t(lang, 'chooseForm')}
            </div>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
              {lang === 'bm' ? 'Tingkatan' : 'Form'}
            </h2>
          </div>
          <FormTabs active={form} onSelect={setForm} />
        </div>
      </section>

      {/* Subjects grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="mb-6">
          <div className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
            {t(lang, 'chooseSubject')}
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
            {formLabel(form)} · {lang === 'bm' ? 'Subjek' : 'Subjects'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {formSubjects.map((s) => {
            const ch = (CONTENT[s.slug]?.chapters || []).length
            return <SubjectCard key={s.slug} subject={s} chapterCount={ch} />
          })}
        </div>
      </section>
    </div>
  )
}
