import { Github, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function Footer() {
  const { lang } = useLanguage()
  return (
    <footer className="print:hidden mt-24 border-t border-ink-200 dark:border-ink-800 bg-white dark:bg-bgapp-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary-700 grid place-items-center text-white font-serif font-bold">
              S
            </div>
            <div className="font-serif font-semibold text-lg text-ink-900 dark:text-ink-50">
              Save My SPM
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-600 dark:text-ink-400 max-w-md leading-relaxed">
            {t(lang, 'aboutBody')}
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-accent font-bold">
            {t(lang, 'aboutTitle')}
          </div>
          <ul className="mt-4 space-y-2 text-sm text-ink-700 dark:text-ink-300">
            <li>
              <Link to="/" className="hover:text-accent">
                Home
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah" className="hover:text-accent">
                Sejarah Form 5
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah-t4" className="hover:text-accent">
                Sejarah Form 4
              </Link>
            </li>
            <li>
              <Link to="/bookmarks" className="hover:text-accent">
                {t(lang, 'bookmarksTitle')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-accent font-bold">
            {t(lang, 'contributeTitle')}
          </div>
          <p className="mt-4 text-sm text-ink-600 dark:text-ink-400">{t(lang, 'contributeBody')}</p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary-700 dark:text-primary-200 hover:text-accent"
          >
            <Github className="w-4 h-4" /> GitHub
          </a>
        </div>
      </div>
      <div className="border-t border-ink-200 dark:border-ink-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-500">
          <div>© {new Date().getFullYear()} Save My SPM · MIT License</div>
          <div className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for SPM students
          </div>
        </div>
      </div>
    </footer>
  )
}
