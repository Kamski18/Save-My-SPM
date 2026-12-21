import { Link } from 'react-router-dom'
import { CoverFan, PageMessage } from '../components/ui/page-header'
import { useT } from '../lib/i18n'

export default function NotFound() {
  const { t } = useT()
  return (
    <PageMessage
      art={<CoverFan names={['Geography', 'History', 'English']} />}
      title={t('pageNotFound')}
      actions={
        <>
          <Link to="/dashboard" className="tap btn btn-primary">
            {t('navDashboard')}
          </Link>
          <Link to="/home" className="tap btn btn-quiet">
            {t('navSubjects')}
          </Link>
        </>
      }
    />
  )
}
