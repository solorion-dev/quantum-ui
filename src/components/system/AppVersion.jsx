/* ------------------------------------------------------------------ */
/*  <AppVersion/>: the reusable automatic version display               */
/*  (Quantum Versioning & Build Standard).                              */
/*                                                                      */
/*  Data comes from __APP_BUILD__ (versionPlugin). The git commit hook  */
/*  stamps a new vYYYY.MM.DD.N on every commit; Build (HHMM-HASH) is    */
/*  added at build time. Depends only on React and lib/version.js, so   */
/*  it can be copied into any app: `node scripts/version.mjs init       */
/*  <app>`.                                                              */
/*                                                                      */
/*    <AppVersion />                     v2026.11.28.1 [stable]          */
/*    <AppVersion variant="badge" />     pill, for headers/status cards  */
/*    <AppVersion variant="tag" as={Link} to="/settings?tab=about" />    */
/*                                       sidebar line + Update pill      */
/*    <AppVersion variant="footer" />    Quantum v2026.11.28.1 · stable  */
/*    <AppVersion variant="details" />   Version, Channel, Build, Full,  */
/*                                       Docker tag, Commit, Built       */
/*    <AppVersion variant="full" />      v2026.11.28.1-stable+build.     */
/*                                       0436-a1b2c3d                    */
/*    <ChannelSwitcher />                stable / rc / exp / dev (when   */
/*                                       channel URLs are configured)    */
/* ------------------------------------------------------------------ */
import { BUILD, VERSION_CORE, versionLabel, useVersionCheck } from '../../lib/version'
import './AppVersion.css'

const cls = (...a) => a.filter(Boolean).join(' ')
const tooltip = (b) => [b.full, b.builtAt && `built ${new Date(b.builtAt).toLocaleString()}`, b.branch && `branch ${b.branch}`].filter(Boolean).join('\n')

/** Everything about the running build, plus live update status. */
export function useAppVersion() {
  const v = useVersionCheck()
  return { ...BUILD, core: VERSION_CORE, outdated: v.status === 'outdated', latest: v.latest, status: v.status, checkedAt: v.checkedAt, check: v.check }
}

/** Channel pill: stable / rc / exp / dev. */
export function ChannelPill({ channel = BUILD.channel, className }) {
  return <span className={cls('app-version__channel', `is-${channel}`, className)}>{channel}</span>
}

export function AppVersion({
  variant = 'text',
  as: As,
  showName = variant === 'tag' || variant === 'footer',
  showChannel = variant !== 'full',
  showBuild = false,
  showDev = variant === 'tag',
  checkUpdates = variant === 'tag',
  updateAvailable = false,
  name,
  className,
  ...rest
}) {
  if (variant === 'details') return <AppVersionDetails className={className} {...rest} />
  return <Inline {...{ variant, As, showName, showChannel, showBuild, showDev, checkUpdates, updateAvailable, name, className, rest }} />
}

function Inline({ variant, As, showName, showChannel, showBuild, showDev, checkUpdates, updateAvailable, name, className, rest }) {
  const v = useVersionCheck()
  const outdated = updateAvailable || (checkUpdates && v.status === 'outdated')
  const Tag = As || (rest.href ? 'a' : 'span')
  const label = variant === 'full' ? BUILD.full : versionLabel({ build: showBuild, dev: false })
  return (
    <Tag className={cls('app-version', `app-version--${variant}`, showBuild && 'app-version--build', outdated && 'is-outdated', className)} title={tooltip(BUILD)}
      data-version={BUILD.version} data-build={BUILD.build} {...rest}>
      {showName && <span className="app-version__name">{name || BUILD.app}</span>}
      <span className="app-version__text">
        {label}
        {showDev && BUILD.dev && <span className="app-version__muted"> · dev</span>}
      </span>
      {outdated
        ? <span className="app-version__update">Update</span>
        : showChannel && <ChannelPill />}
    </Tag>
  )
}

/** Definition list of the build (the "Settings → About drawer" of the standard). Add your own [label, value] pairs with `rows`. */
export function AppVersionDetails({ rows = [], formatDate = (d) => d.toLocaleString(), className, ...rest }) {
  const built = BUILD.builtAt ? new Date(BUILD.builtAt) : null
  const mono = (x) => <span className="app-version__mono">{x}</span>
  const items = [
    ['Version', <span className="app-version__row">{mono(VERSION_CORE)}<ChannelPill />{BUILD.provisional && <span className="app-version__muted">not committed yet</span>}</span>],
    ['Build', mono(BUILD.build)],
    ['Full', mono(BUILD.full)],
    BUILD.imageTag && ['Docker tag', mono(BUILD.imageTag)],
    ['Commit', BUILD.commit
      ? <span>{mono(BUILD.commit)}{BUILD.dirty && <span className="app-version__muted"> + uncommitted changes</span>}{BUILD.branch && <span className="app-version__muted"> on {BUILD.branch}</span>}</span>
      : <span className="app-version__muted">not a git checkout</span>],
    ['Built', built ? `${formatDate(built)} (${BUILD.builtAt})` : '—'],
    ['Mode', BUILD.dev ? `${BUILD.mode} · dev server` : BUILD.mode],
    ...rows
  ].filter(Boolean)
  return (
    <dl className={cls('app-version-details', className)} {...rest}>
      {items.map(([k, val]) => <div key={k} className="app-version-details__row"><dt>{k}</dt><dd>{val}</dd></div>)}
    </dl>
  )
}

/**
 * Switch between deployments of the same app. Configure version.config.json → channels.urls, e.g.
 *   { "stable": "https://quantum.solorion.dev", "exp": "https://exp.quantum.solorion.dev" }
 * Renders `fallback` (default nothing) until another channel has a URL.
 */
export function ChannelSwitcher({ fallback = null, className, onSwitch }) {
  const { order = [], urls = {} } = BUILD.channels || {}
  const available = order.filter((ch) => urls[ch] || ch === BUILD.channel)
  if (!available.some((ch) => ch !== BUILD.channel && urls[ch])) return fallback
  const go = (ch) => {
    if (ch === BUILD.channel || !urls[ch]) return
    if (onSwitch && onSwitch(ch, urls[ch]) === false) return
    location.href = urls[ch].replace(/\/$/, '') + location.pathname + location.search
  }
  return (
    <div className={cls('app-channel-switcher', className)} role="radiogroup" aria-label="Release channel">
      {available.map((ch) => (
        <button key={ch} type="button" role="radio" aria-checked={ch === BUILD.channel}
          className={cls('app-channel-switcher__item', ch === BUILD.channel && 'is-active')} onClick={() => go(ch)}>
          {ch}
        </button>
      ))}
    </div>
  )
}

export default AppVersion
