import { useId } from 'react'
import { useSettings } from '../../lib/settings'

/**
 * Solorion "Horizon Disc" mark — a disc bisected by a horizon band with a
 * four-point star cut out as negative space. Rendered in currentColor so it
 * follows the monochrome theme. Rebuilt from the brand notes in Drive; swap
 * in the official asset via Settings → Brand → Upload logo.
 */
export function HorizonMark({ size = 28, title = 'Solorion', className, style }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={style} role="img" aria-label={title}>
      <defs>
        <mask id={`hz-${id}`}>
          <rect width="100" height="100" fill="#fff" />
          <rect x="0" y="53" width="100" height="7" fill="#000" />
          <path d="M50 36 Q52.2 54.3 66 56.5 Q52.2 58.7 50 77 Q47.8 58.7 34 56.5 Q47.8 54.3 50 36Z" fill="#000" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="46" fill="currentColor" mask={`url(#hz-${id})`} />
    </svg>
  )
}

/** Uses an uploaded logo if present, otherwise the Horizon Disc mark. */
export function BrandMark({ size = 28, className, style }) {
  const { settings } = useSettings()
  if (settings.brand.logo) {
    return <img src={settings.brand.logo} alt={settings.brand.org} width={size} height={size} className={className} style={{ objectFit: 'contain', width: size, height: size, ...style }} />
  }
  return <HorizonMark size={size} className={className} style={style} title={settings.brand.org} />
}

export function Wordmark({ size = 16, spacing = '0.32em', children = 'SOLORION', style }) {
  return (
    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, letterSpacing: spacing, fontSize: size, lineHeight: 1, ...style }}>
      {children}
    </span>
  )
}

export function Lockup({ size = 26, stacked, sub }) {
  const { settings } = useSettings()
  if (stacked) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.5 }}>
        <BrandMark size={size * 2.4} />
        <Wordmark size={size * 0.7}>{settings.brand.org.toUpperCase()}</Wordmark>
        {sub && <span className="eyebrow">{sub}</span>}
      </div>
    )
  }
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.45 }}>
      <BrandMark size={size} />
      <Wordmark size={size * 0.55}>{settings.brand.org.toUpperCase()}</Wordmark>
    </div>
  )
}
