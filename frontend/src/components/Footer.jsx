import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useT } from '../lib/i18n'
import BrandMark from './BrandMark'

// The official group invite. The footer has no other Telegram URL.
const TELEGRAM_INVITE = 'https://t.me/+gNiqcFtfTxAxMmQ1'

const LINKS = [
  { to: '/dashboard', label: 'navDashboard' },
  { to: '/home', label: 'navSubjects' },
  { to: '/trials', label: 'navPastPapers' },
  { to: '/community', label: 'navCommunity' },
]

export default function Footer() {
  const { t } = useT()
  return (
    <footer className="site-footer border-t-2 border-graphite/15 bg-paper text-graphite dark:border-rule-dark dark:bg-paper-dark dark:text-paper print:hidden">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-7">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2.5">
          <BrandMark className="h-8 w-8" />
          <span className="title-card">Save My SPM</span>
        </Link>
        <nav aria-label={t('footerLinks')} className="flex flex-wrap gap-x-5">
          {LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-11 items-center font-print text-[17px] text-graphite-soft hover:underline dark:text-paper/70"
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <a href={TELEGRAM_INVITE} target="_blank" rel="noreferrer" className="tap btn btn-quiet">
          <Send className="h-4 w-4" aria-hidden="true" />
          {t('joinGroup')}
        </a>
      </div>
      <p className="page-container pb-6 small-print">© {new Date().getFullYear()} Save My SPM, {t('footerSyllabus')}</p>
    </footer>
  )
}
