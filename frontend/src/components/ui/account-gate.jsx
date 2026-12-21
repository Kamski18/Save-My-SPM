import { Link } from 'react-router-dom'
import { hasSupabase } from '../../lib/supabase'
import { useT } from '../../lib/i18n'
import { PageMessage } from './page-header'

// Stands in for a page that needs an account: sign in, or, on a copy of the site
// built without accounts, a line saying so.
export default function AccountGate({ title, art }) {
  const { t } = useT()
  return (
    <PageMessage
      art={art}
      title={hasSupabase ? title : t('account_notConfigured')}
      actions={
        <Link to={hasSupabase ? '/account' : '/dashboard'} className="tap btn btn-primary">
          {t(hasSupabase ? 'signIn' : 'navDashboard')}
        </Link>
      }
    />
  )
}
