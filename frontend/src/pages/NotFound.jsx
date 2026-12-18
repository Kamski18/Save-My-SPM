import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import SectionLabel from '../components/ui/section-label'
import { useT } from '../lib/i18n'

export default function NotFound() {
  const { t } = useT()
  return (
    <div className="page-in flex min-h-[65vh] items-center bg-paper dark:bg-paper-dark">
      <div className="page-container-narrow page-pad">
        <SectionLabel>404</SectionLabel>
        <div className="relative mt-3">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 right-0 hidden select-none font-serif text-[9rem] leading-none tracking-[-0.08em] text-graphite/[0.035] dark:text-paper/[0.035] sm:block"
          >
            404
          </span>
          <h1 className="relative max-w-2xl text-balance font-serif text-5xl leading-[0.98] tracking-[-0.035em] text-graphite dark:text-paper sm:text-6xl">
            {t('pageNotFound')}
          </h1>
        </div>
        <p className="mt-4 max-w-md text-sm leading-7 text-graphite-soft dark:text-paper/60">
          {t('pageNotFoundBody')}
        </p>
        <Link
          to="/home"
          className="tap mt-7 inline-flex h-10 w-fit items-center gap-2 border border-graphite bg-graphite px-4 text-[13.5px] font-semibold text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t('backToNotes')}
        </Link>
      </div>
    </div>
  )
}
