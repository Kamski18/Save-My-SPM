import { Component } from 'react'
import { Link } from 'react-router-dom'
import { isChunkError, isReloading } from '../lib/chunk-recovery'
import { useT } from '../lib/i18n'
import { retryFailedPages } from '../lib/route-preload'
import { CoverFan, PageMessage } from './ui/page-header'

function Broken({ missing, onRetry }) {
  const { t } = useT()
  return (
    <div role="alert">
      <PageMessage
        art={<CoverFan names={['Physics', 'Mathematics', 'Biology']} />}
        title={t(missing ? 'pageMissing' : 'pageBroken')}
        actions={
          <>
            <button type="button" onClick={onRetry} className="tap btn btn-primary">
              {t('tryAgain')}
            </button>
            <Link to="/dashboard" className="tap btn btn-quiet">
              {t('navDashboard')}
            </Link>
          </>
        }
      >
        {missing && t('chunkError')}
      </PageMessage>
    </div>
  )
}

// A page that cannot load or draw says so in its own place, under the menu.
// Without this React takes down the whole site and leaves a blank screen.
export default class PageBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidMount() {
    window.addEventListener('online', this.backOnline)
  }

  componentWillUnmount() {
    window.removeEventListener('online', this.backOnline)
  }

  backOnline = () => {
    if (this.state.error && isChunkError(this.state.error)) this.retry()
  }

  // Only a fresh copy of the site knows the new file names, but offline a
  // reload would lose the site altogether.
  retry = () => {
    if (navigator.onLine !== false) {
      window.location.reload()
      return
    }
    retryFailedPages()
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    if (isReloading()) return this.props.loading
    return <Broken missing={isChunkError(error)} onRetry={this.retry} />
  }
}
