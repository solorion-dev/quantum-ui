import { Link, useLocation } from 'react-router-dom'
import { HorizonMark } from '../components/brand/Logo'

export default function NotFound() {
  const { pathname } = useLocation()
  return (
    <div className="center" style={{ minHeight: '62vh', textAlign: 'center' }}>
      <div className="stack" style={{ alignItems: 'center', gap: 18 }}>
        <div style={{ position: 'relative' }}>
          <HorizonMark size={88} style={{ opacity: 0.18 }} />
        </div>
        <div className="mono subtle">404</div>
        <h1 style={{ margin: 0, fontSize: 'var(--fs-3xl)' }}>Beyond the horizon</h1>
        <p className="muted" style={{ margin: 0, maxWidth: '42ch' }}>Nothing lives at <span className="mono">{pathname}</span>. It may have moved during the solorion.dev migration.</p>
        <div className="row" style={{ marginTop: 6 }}>
          <Link to="/app" className="btn primary">Back to Overview</Link>
          <Link to="/kit" className="btn outline">Browse components</Link>
        </div>
      </div>
    </div>
  )
}
