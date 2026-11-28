/* ------------------------------------------------------------------ */
/*  Update popup: the banner under the top bar that walks through an   */
/*  update from GitHub Releases (state lives in lib/updater.js).       */
/*                                                                     */
/*    available   "Quantum v2026.12.01.1 is available"  What's new · Later · Update
/*    installing  progress from the server updater (download → verify → install)
/*    ready       "… is installed. Reload to start using it."  Later · Reload
/*    error       "Update failed: …"  Retry                             */
/*                                                                     */
/*  <UpdateBannerView/> is the presentational part (used by the kit).  */
/* ------------------------------------------------------------------ */
import { Suspense, lazy, useEffect, useState } from 'react'
import { ArrowUpCircle, ExternalLink, Sparkles } from 'lucide-react'
import { Button, Dialog } from '../ui'
import { Presence, Swap, Loader, StatusIcon } from '../../motion'
import { useSettings } from '../../lib/settings'
import { useI18n } from '../../lib/i18n'
import { parseVersion } from '../../lib/version'
import { useUpdater, configureUpdater } from '../../lib/updater'

const ReleaseNotes = lazy(() => import('./ReleaseNotes'))
const short = (v) => parseVersion(v)?.core || v || ''

export function ReleaseNotesDialog({ open, onOpenChange, release, footer }) {
  const { format } = useI18n()
  if (!release) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="lg"
      title={<span className="row" style={{ gap: 8 }}><Sparkles style={{ width: 18 }} />{release.name || release.version}</span>}
      description={[release.publishedAt && `Published ${format.dateTime(release.publishedAt)}`, release.size && `${(release.size / 1048576).toFixed(1)} MB download`].filter(Boolean).join(' · ') || undefined}
      footer={footer}>
      <Suspense fallback={<div className="center" style={{ minHeight: 120 }}><Loader variant="dots" label="Loading release notes" /></div>}>
        <ReleaseNotes>{release.notes}</ReleaseNotes>
      </Suspense>
      {release.url && <a className="release-link" href={release.url} target="_blank" rel="noreferrer"><ExternalLink />View on GitHub</a>}
    </Dialog>
  )
}

/** Presentational banner. phase: available | installing | ready | error */
export function UpdateBannerView({ phase, app, release, step, progress, error, canInstall = true, onInstall, onLater, onReload, onRetry, onNotes, className }) {
  const { t } = useI18n()
  const version = short(release?.version)
  const pct = progress != null ? Math.round(progress * 100) : null
  const text = phase === 'installing'
    ? (step === 'downloading' && pct != null ? t('update.downloading', { pct }) : t('update.installing'))
    : phase === 'ready' ? (version ? t('update.ready', { app, version }) : t('update.available', { app }))
    : phase === 'error' ? t('update.failed', { error })
    : version ? t('update.availableVersion', { app, version }) : t('update.available', { app })
  return (
    <div className={`update-banner is-${phase}${className ? ` ${className}` : ''}`} role="status" aria-live="polite">
      <span className="update-banner-icon">
        <Swap swapKey={phase} enter="pop-in" exit="fade-out" mode="wait" duration={220}>
          {phase === 'installing' ? <Loader variant="ring" size="sm" label="" />
            : phase === 'ready' ? <StatusIcon status="success" size={18} label="Installed" />
            : phase === 'error' ? <StatusIcon status="error" size={18} label="Failed" />
            : <ArrowUpCircle />}
        </Swap>
      </span>
      <span className="update-banner-text grow">
        <Swap swapKey={text} enter="fade-up" exit="fade-out-up" mode="sync" duration={200} distance={6}>{text}</Swap>
      </span>
      {phase === 'installing' && (
        <span className="update-banner-progress" aria-hidden="true"><span style={{ transform: `scaleX(${pct != null ? Math.max(0.04, progress) : 0.35})` }} className={pct == null ? 'indeterminate' : undefined} /></span>
      )}
      <span className="update-banner-actions">
        {release?.notes != null && phase !== 'installing' && onNotes && (
          <Button size="sm" variant="ghost" onClick={onNotes} className="update-notes-btn">{t('update.whatsNew')}</Button>
        )}
        {(phase === 'available' || phase === 'ready') && onLater && <Button size="sm" variant="ghost" onClick={onLater}>{t('update.later')}</Button>}
        {phase === 'available' && (canInstall
          ? <Button size="sm" variant="primary" onClick={onInstall}>{t('update.install')}</Button>
          : <Button size="sm" variant="primary" onClick={onInstall}><ExternalLink />{t('update.viewRelease')}</Button>)}
        {phase === 'ready' && <Button size="sm" variant="primary" onClick={onReload}>{t('update.reload')}</Button>}
        {phase === 'error' && <Button size="sm" variant="primary" onClick={onRetry}>{t('update.retry')}</Button>}
      </span>
    </div>
  )
}

/** Live popup for the app shell. */
export function UpdatePopup() {
  const u = useUpdater()
  const { settings } = useSettings()
  const [notes, setNotes] = useState(false)
  useEffect(() => { configureUpdater({ auto: settings.updates?.auto !== false, token: settings.updates?.token || '' }) }, [settings.updates?.auto, settings.updates?.token])

  // installing / errors always show; "available" and "ready" respect Later
  const visible = u.phase === 'installing' || u.phase === 'error' || ((u.phase === 'available' || u.phase === 'ready') && !u.snoozed)
  const canInstall = u.phase !== 'available' || !!u.server?.available
  return (
    <>
      <Presence show={visible} enter="fade-down" exit="collapse-y" className="update-banner-wrap">
        <UpdateBannerView phase={u.phase} app={settings.brand.app} release={u.release} step={u.step} progress={u.progress} error={u.error}
          canInstall={canInstall} onInstall={u.install} onLater={u.snooze} onReload={u.reload} onRetry={u.retry}
          onNotes={u.release?.notes ? () => setNotes(true) : undefined} />
      </Presence>
      <ReleaseNotesDialog open={notes} onOpenChange={setNotes} release={u.release}
        footer={<>
          <Button variant="ghost" onClick={() => setNotes(false)}>Close</Button>
          {u.phase === 'available' && <Button variant="primary" onClick={() => { setNotes(false); u.install() }}>{canInstall ? 'Update now' : <><ExternalLink />View release</>}</Button>}
          {u.phase === 'ready' && <Button variant="primary" onClick={u.reload}>Reload now</Button>}
        </>} />
    </>
  )
}

