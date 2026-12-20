import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useT } from '../lib/i18n'
import BrandMark from './BrandMark'

// The official group invite. The footer has no other Telegram URL.
const TELEGRAM_INVITE = 'https://t.me/+gNiqcFtfTxAxMmQ1'

export default function Footer() {
  const { t } = useT()
  return (
    <footer className="site-footer border-t border-rule bg-surface-light text-graphite dark:border-white/10 dark:bg-navy dark:text-paper print:hidden">
      <div className="page-container grid grid-cols-1 gap-10 page-pad md:grid-cols-12">
        <div className="md:col-span-5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="font-serif text-[18px] font-semibold tracking-[-0.02em]">
              Save My SPM
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-graphite/70 dark:text-white/50">
            {t('aboutBody')}
          </p>
          <div className="mt-5 flex items-center gap-2.5 font-print text-[14.5px] text-graphite/60 dark:text-white/40">
            <span className="h-[2px] w-6 rounded-full bg-school dark:bg-school-light" aria-hidden="true" />
            {t('footerSyllabus')}
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="font-print text-[14.5px] text-graphite/50 dark:text-white/35">
            {t('aboutTitle')}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-graphite/70 dark:text-white/55">
            <li>
              <Link to="/home" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('home')}
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('footerHistory5')}
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah-t4" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('footerHistory4')}
              </Link>
            </li>
            <li>
              <Link to="/bookmarks" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('bookmarksTitle')}
              </Link>
            </li>
            <li>
              <Link to="/trials" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('trialPapers')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="font-print text-[14.5px] text-graphite/50 dark:text-white/35">
            {t('contributeTitle')}
          </div>
          <p className="mt-4 break-words text-sm leading-7 text-graphite/70 dark:text-white/50">
            {t('contributeBody')}
          </p>
          <a
            href={TELEGRAM_INVITE}
            target="_blank"
            rel="noreferrer"
            className="tap mt-4 inline-flex h-10 items-center gap-2 rounded-lg border-2 border-graphite bg-highlight-blue px-4 font-print text-[16.5px] leading-none text-graphite transition-transform hover:-translate-y-0.5"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('joinGroup')}
          </a>
        </div>
      </div>

      <div className="border-t border-rule dark:border-white/10">
        <div className="page-container flex flex-col items-center justify-between gap-2 py-4 text-[13.5px] font-print text-graphite/50 dark:text-white/30 sm:flex-row">
          <div>© {new Date().getFullYear()} Save My SPM</div>
          <div>{t('forSpmStudents')}</div>
        </div>
      </div>
    </footer>
  )
}
