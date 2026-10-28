import { Link } from 'react-router-dom'
import { t } from '../lib/i18n'

export default function Footer() {
  return (
    <footer className="site-footer border-t border-white/10 bg-navy text-white print:hidden">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center border border-white/20 bg-paper font-serif text-lg leading-none text-graphite">
              S
            </span>
            <span className="font-serif text-[17px] font-semibold tracking-[-0.02em]">
              Save My SPM
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/50">
            {t('en', 'aboutBody')}
          </p>
          <div className="mt-5 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            <span className="h-px w-6 bg-school-light" aria-hidden="true" />
            KSSM · Form 4 &amp; 5
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
            {t('en', 'aboutTitle')}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-white/55">
            <li>
              <Link to="/home" className="transition-colors hover:text-white">
                {t('en', 'home')}
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah" className="transition-colors hover:text-white">
                Form 5 History
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah-t4" className="transition-colors hover:text-white">
                Form 4 History
              </Link>
            </li>
            <li>
              <Link to="/bookmarks" className="transition-colors hover:text-white">
                {t('en', 'bookmarksTitle')}
              </Link>
            </li>
            <li>
              <Link to="/trials" className="transition-colors hover:text-white">
                Trial papers
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
            {t('en', 'contributeTitle')}
          </div>
          <p className="mt-4 break-words text-sm leading-7 text-white/50">
            {t('en', 'contributeBody')}
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[10px] uppercase tracking-[0.14em] text-white/30 sm:flex-row sm:px-6 lg:px-8">
          <div>© {new Date().getFullYear()} Save My SPM</div>
          <div>For SPM students</div>
        </div>
      </div>
    </footer>
  )
}
