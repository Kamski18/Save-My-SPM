import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { t } from '../lib/i18n'

// The official group invite. The footer has no other Telegram URL.
const TELEGRAM_INVITE = 'https://t.me/+gNiqcFtfTxAxMmQ1'

export default function Footer() {
  return (
    <footer className="site-footer border-t border-rule bg-surface-light text-graphite dark:border-white/10 dark:bg-navy dark:text-paper print:hidden">
      <div className="page-container grid grid-cols-1 gap-10 page-pad md:grid-cols-12">
        <div className="md:col-span-5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg border-2 border-graphite bg-highlight-yellow font-serif text-lg leading-none text-graphite dark:border-white/25 dark:bg-highlight-yellow dark:text-graphite">
              S
            </span>
            <span className="font-serif text-[17px] font-semibold tracking-[-0.02em]">
              Save My SPM
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-graphite/70 dark:text-white/50">
            {t('en', 'aboutBody')}
          </p>
          <div className="mt-5 flex items-center gap-2.5 font-print text-[13px] text-graphite/60 dark:text-white/40">
            <span className="h-[2px] w-6 rounded-full bg-school dark:bg-school-light" aria-hidden="true" />
            KSSM · Form 4 &amp; 5
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="font-print text-[13px] text-graphite/50 dark:text-white/35">
            {t('en', 'aboutTitle')}
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-graphite/70 dark:text-white/55">
            <li>
              <Link to="/home" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('en', 'home')}
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                Form 5 History
              </Link>
            </li>
            <li>
              <Link to="/subject/sejarah-t4" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                Form 4 History
              </Link>
            </li>
            <li>
              <Link to="/bookmarks" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                {t('en', 'bookmarksTitle')}
              </Link>
            </li>
            <li>
              <Link to="/trials" className="inline-block py-1 transition-colors hover:text-graphite dark:hover:text-white">
                Trial papers
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="font-print text-[13px] text-graphite/50 dark:text-white/35">
            {t('en', 'contributeTitle')}
          </div>
          <p className="mt-4 break-words text-sm leading-7 text-graphite/70 dark:text-white/50">
            {t('en', 'contributeBody')}
          </p>
          <a
            href={TELEGRAM_INVITE}
            target="_blank"
            rel="noreferrer"
            className="tap mt-4 inline-flex h-10 items-center gap-2 rounded-lg border-2 border-graphite bg-highlight-blue px-4 font-print text-[15px] leading-none text-graphite transition-transform hover:-translate-y-0.5 dark:border-paper/25"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Join the group
          </a>
        </div>
      </div>

      <div className="border-t border-rule dark:border-white/10">
        <div className="page-container flex flex-col items-center justify-between gap-2 py-4 text-[12px] font-print text-graphite/50 dark:text-white/30 sm:flex-row">
          <div>© {new Date().getFullYear()} Save My SPM</div>
          <div>For SPM students</div>
        </div>
      </div>
    </footer>
  )
}
