/* Settings → About: automatic version/build info (Quantum Versioning & Build Standard), update checks,
   channel switcher, diagnostics, licenses. */
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Copy, Check, ArrowUpCircle, ExternalLink } from 'lucide-react'
import { Card, CardHeader, CardBody, Button, Badge, Alert } from '../../components/ui'
import { BrandMark } from '../../components/brand/Logo'
import { useSettings } from '../../lib/settings'
import { useI18n } from '../../lib/i18n'
import { BUILD, diagnostics, useVersionCheck } from '../../lib/version'
import { AppVersion, AppVersionDetails, ChannelSwitcher } from '../../components/system/AppVersion'
import { usePwa } from '../../lib/pwa'
import { LIBS } from '../../kit/meta'

const DL = ({ items }) => (
  <dl className="dl" style={{ margin: '8px 0 14px' }}>
    {items.filter(Boolean).map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}
  </dl>
)
const CHANNEL_INFO = {
  stable: 'Verified production build (main / master).',
  rc: 'Release candidate under final verification (staging, rc/*).',
  exp: 'Experimental features and live testing before promotion (exp/*, feat/*).',
  dev: 'Local or feature-branch build with active, unmerged work.'
}

function useRuntime() {
  const [storage, setStorage] = useState(null)
  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => setStorage(e)).catch(() => {})
  }, [])
  const standalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone)
  return { storage, standalone }
}

export default function AboutTab() {
  const { settings } = useSettings()
  const { format } = useI18n()
  const v = useVersionCheck()
  const pwa = usePwa()
  const rt = useRuntime()
  const [copied, setCopied] = useState(false)

  const checkNow = async () => {
    await v.check()
    const swWaiting = await pwa.checkSW()
    if (swWaiting) toast('Update ready', { description: 'Reload to switch to the new version.', action: { label: 'Reload', onClick: pwa.update } })
  }
  const copyDiag = async () => {
    const text = diagnostics({
      'Display mode': rt.standalone ? 'installed (standalone)' : 'browser tab',
      'Service worker': pwa.swActive ? 'active' : 'not registered',
      Locale: navigator.language,
      Server: settings.server.demoMode ? 'demo mode' : settings.server.baseUrl
    })
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); toast.success('Diagnostics copied') }
    catch { toast.error('Clipboard unavailable') }
  }

  const status = pwa.needRefresh || v.status === 'outdated'
    ? { tone: 'warning', text: v.latest && v.latest.version !== BUILD.version ? `${v.latest.version} is available` : 'A newer build is available' }
    : v.status === 'current' ? { tone: 'success', text: 'You’re on the latest version' }
    : v.status === 'checking' ? { tone: 'info', text: 'Checking for updates…' }
    : v.status === 'error' ? { tone: 'info', text: `Update check unavailable (${v.error})` }
    : null

  return (
    <div className="stack lg">
      <Card>
        <CardBody>
          <div className="about-hero">
            <BrandMark size={56} />
            <div className="grow">
              <div className="about-name">{settings.brand.app}</div>
              <div className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                <AppVersion variant="badge" />
                <Badge mono variant="outline">build {BUILD.build}</Badge>
                {BUILD.dev && <Badge variant="outline" dot="live">dev server</Badge>}
              </div>
              <div className="subtle" style={{ fontSize: 'var(--fs-sm)', marginTop: 8 }}>
                {settings.brand.org} · runs on {settings.brand.host}
              </div>
            </div>
          </div>
          {status && (
            <div className={`about-status tone-${status.tone}`}>
              <span className="row" style={{ gap: 8 }}>
                {status.tone === 'warning' ? <ArrowUpCircle /> : status.tone === 'success' ? <Check /> : <RefreshCw className={v.status === 'checking' ? 'spin' : undefined} />}
                {status.text}
              </span>
              {v.checkedAt && <span className="subtle">checked {format.relative(v.checkedAt)}</span>}
            </div>
          )}
          <div className="row wrap" style={{ marginTop: 14 }}>
            {(pwa.needRefresh || v.status === 'outdated')
              ? <Button variant="primary" onClick={() => (pwa.needRefresh ? pwa.update() : location.reload())}><ArrowUpCircle />Update now</Button>
              : <Button variant="outline" onClick={checkNow} loading={v.status === 'checking'}><RefreshCw />Check for updates</Button>}
            <Button variant="ghost" onClick={copyDiag}>{copied ? <Check /> : <Copy />}Copy diagnostics</Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Build" description="Generated automatically: the version is stamped on every git commit, and the build string is added when the app is built." />
        <CardBody style={{ paddingTop: 0 }}>
          <AppVersionDetails
            formatDate={(d) => `${format.dateTime(d)} · ${format.relative(d)}`}
            rows={[
              ['Framework', <span className="mono">React {BUILD.react} · Vite {BUILD.vite}</span>],
              !BUILD.dev && v.latest && v.latest.build !== BUILD.build && ['Deployed', <span className="mono">{v.latest.version} · build {v.latest.build}</span>]
            ].filter(Boolean)}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Release channel" description={CHANNEL_INFO[BUILD.channel] || 'Release channel of this build.'} />
        <CardBody style={{ paddingTop: 0 }}>
          <ChannelSwitcher fallback={
            <div className="row wrap" style={{ gap: 10 }}>
              <div className="app-channel-switcher" aria-label="Release channels">
                {(BUILD.channels?.order || []).map((ch) => (
                  <span key={ch} className={`app-channel-switcher__item${ch === BUILD.channel ? ' is-active' : ''}`} aria-current={ch === BUILD.channel || undefined}>{ch}</span>
                ))}
              </div>
              <span className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>
                {BUILD.dev ? <>To switch between deployments, add their URLs to <code className="mono">channels.urls</code> in <code className="mono">version.config.json</code>.</> : 'Only this channel is deployed.'}
              </span>
            </div>
          } />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="This device" />
        <CardBody style={{ paddingTop: 0, paddingBottom: 0 }}>
          <DL items={[
            ['Display', rt.standalone ? 'Installed app (standalone)' : 'Browser tab'],
            ['Offline support', pwa.swActive ? (pwa.offlineReady ? 'Ready — works offline' : 'Service worker active') : BUILD.dev ? 'Disabled in dev (enabled in builds)' : 'Not registered'],
            ['Connection', pwa.offline ? 'Offline' : 'Online'],
            rt.storage && ['Storage used', `${format.bytes(rt.storage.usage || 0)} of ${format.bytes(rt.storage.quota || 0)}`],
            ['Data namespace', <span className="mono">{BUILD.id}.*</span>]
          ]} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Open-source software" description="Built entirely on free and open-source libraries." />
        <CardBody style={{ paddingTop: 0 }}>
          <div className="about-libs">
            {Object.values(LIBS).filter((l) => l.url).map((l) => (
              <a key={l.name} href={l.url} target="_blank" rel="noreferrer" className="about-lib">
                <span>{l.name}</span><span className="row" style={{ gap: 6 }}><Badge mono variant="outline">{l.license}</Badge><ExternalLink /></span>
              </a>
            ))}
          </div>
        </CardBody>
      </Card>

      {BUILD.dev && (
        <Alert tone="info" title="How versions are generated">
          Every <code className="mono">git commit</code> stamps the next <code className="mono">vYYYY.MM.DD.N</code> (the counter restarts each UTC day) and takes the channel from the branch: main is stable, staging and rc/* are rc, exp/* and feat/* are exp, everything else is dev. The build string <code className="mono">HHMM-hash</code> is added when the app is built. Run <code className="mono">npm run version:info</code> to see it, or <code className="mono">npm run version:env</code> to export it for Docker.
        </Alert>
      )}
    </div>
  )
}
