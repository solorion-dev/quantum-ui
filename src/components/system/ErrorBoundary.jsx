/* Error boundaries — contain render errors to one region of the UI.
   <ErrorBoundary resetKeys={[pathname]}> … </ErrorBoundary>
   <ErrorBoundary fallback={({ error, reset }) => …}> … </ErrorBoundary> */
import { Component } from 'react'
import { Link } from 'react-router-dom'
import { TriangleAlert, RotateCcw, ChevronRight } from 'lucide-react'
import { reportError } from '../../lib/errors'
import { useI18n } from '../../lib/i18n'
import { Button, Card } from '../ui/core'

export class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) {
    reportError(error, { source: this.props.name || 'render', componentStack: info?.componentStack, silent: this.props.silent })
  }
  componentDidUpdate(prev) {
    if (this.state.error && (this.props.resetKeys || []).some((k, i) => k !== prev.resetKeys?.[i])) this.reset()
  }
  reset = () => { this.setState({ error: null }); this.props.onReset?.() }
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const { fallback: F } = this.props
    if (typeof F === 'function') return <F error={error} reset={this.reset} />
    if (F) return F
    return <ErrorFallback error={error} reset={this.reset} compact={this.props.compact} />
  }
}

export function ErrorFallback({ error, reset, compact }) {
  const { t } = useI18n()
  return (
    <Card className={compact ? 'error-fallback compact' : 'error-fallback'} role="alert">
      <div className="error-fallback-body">
        <div className="feature-icon" style={{ color: 'var(--danger)' }}><TriangleAlert /></div>
        <h3 style={{ margin: 0 }}>{t('error.title')}</h3>
        <p className="muted" style={{ margin: 0, maxWidth: '52ch' }}>{t('error.desc', { app: document.title.split(' ·')[0] })}</p>
        <div className="row wrap" style={{ justifyContent: 'center' }}>
          <Button variant="primary" onClick={reset}><RotateCcw />{t('error.tryAgain')}</Button>
          {!compact && <Link className="btn ghost" to="/app">{t('common.goHome')}</Link>}
        </div>
        <details className="error-details">
          <summary><ChevronRight />{t('error.details')}</summary>
          <pre>{String(error?.stack || error?.message || error)}</pre>
        </details>
      </div>
    </Card>
  )
}
