/* ------------------------------------------------------------------ */
/*  Auto-updater (browser side)                                         */
/*                                                                     */
/*  Finds the newest release of this app's channel on GitHub and walks */
/*  the update popup through it:                                        */
/*                                                                     */
/*    current ─▶ available ─▶ installing ─▶ ready ─▶ (reload)            */
/*                    │                                                 */
/*                    └─ no server updater: "View release" on GitHub    */
/*                                                                     */
/*  Sources, newest wins:                                               */
/*   • GitHub Releases API   (version.config.json → updates.repo)       */
/*   • server updater        (updates.endpoint, scripts/updater.mjs)    */
/*   • /version.json + the service worker: a newer build is already     */
/*     deployed on this server → straight to "ready"                    */
/*                                                                     */
/*  UI: components/system/UpdatePopup.jsx and Settings → About.         */
/* ------------------------------------------------------------------ */
import { useEffect, useSyncExternalStore } from 'react'
import { BUILD, compareVersions, parseVersion, checkForNewVersion } from './version'
import { pwa, getPwaState, subscribePwa } from './pwa'

const CFG = { repo: null, api: 'https://api.github.com', endpoint: '/api/update', intervalMinutes: 30, ...(BUILD.updates || {}) }
const CHANNEL = BUILD.channel === 'dev' ? 'stable' : BUILD.channel
const CACHE_KEY = `${BUILD.id}.updates.github:${CFG.api}/${CFG.repo}:${CHANNEL}`
const SNOOZE_KEY = `${BUILD.id}.updates.snooze`
const SNOOZE_MS = 6 * 60 * 60 * 1000
const MIN_GITHUB_GAP = 5 * 60 * 1000 // automatic checks never hit the API more often than this

const state = {
  phase: 'idle', // idle | checking | current | available | installing | ready | error
  release: null, // { version, tag, name, notes, url, publishedAt, size }
  reason: null, // why an update is offered: github | server | deployment | sw
  server: null, // server updater status, or { available: false }
  step: null, // downloading | verifying | installing (while installing)
  progress: null, // 0..1 while downloading
  error: null, // install error
  githubError: null, // last GitHub check problem (not shown as a popup)
  checkedAt: null,
  snoozedUntil: 0,
  configured: !!CFG.repo
}
let snap = { ...state }
const subs = new Set()
const emit = () => { snap = { ...state }; subs.forEach((f) => f()) }
const set = (patch) => { Object.assign(state, patch); emit() }
let opts = { auto: true, token: '' }
let inflight = null
let polling = null

/* ---------------- helpers ---------------- */
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* quota */ } }
const newer = (v, than = BUILD.version) => !!v && compareVersions(v, than) > 0
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const authHeaders = () => (opts.token ? { Authorization: `Bearer ${opts.token}` } : {})
const snoozeFor = (version) => { const s = readJSON(SNOOZE_KEY); return s && s.version === version && s.until > Date.now() ? s.until : 0 }

/** Newest release for our channel (same rules as scripts/updater.mjs pickLatest). */
function pickLatest(list) {
  const ok = list.filter((r) => {
    if (r.draft) return false
    const ch = parseVersion(r.tag)?.channel
    if (CHANNEL === 'stable') return !r.prerelease && (!ch || ch === 'stable')
    return ch ? ch === CHANNEL : r.prerelease
  })
  return ok.sort((a, b) => compareVersions(b.tag, a.tag))[0] || null
}

/* ---------------- sources ---------------- */
async function fromGitHub({ force = false } = {}) {
  if (!CFG.repo) return null
  const cache = readJSON(CACHE_KEY)
  if (!force && cache && Date.now() - cache.at < MIN_GITHUB_GAP) return pickLatest(cache.list)
  const headers = { Accept: 'application/vnd.github+json', ...(cache?.etag ? { 'If-None-Match': cache.etag } : {}) }
  const r = await fetch(`${CFG.api.replace(/\/$/, '')}/repos/${CFG.repo}/releases?per_page=20`, { headers, cache: 'no-store' })
  if (r.status === 304 && cache) { writeJSON(CACHE_KEY, { ...cache, at: Date.now() }); return pickLatest(cache.list) }
  if (r.status === 404) throw new Error('No releases published yet')
  if (r.status === 403 || r.status === 429) throw new Error('GitHub rate limit reached, will retry later')
  if (!r.ok) throw new Error(`GitHub HTTP ${r.status}`)
  const list = (await r.json()).map((x) => ({
    tag: x.tag_name, version: x.tag_name, name: x.name || x.tag_name, draft: x.draft, prerelease: x.prerelease, url: x.html_url,
    publishedAt: x.published_at, notes: (x.body || '').slice(0, 20000), size: x.assets?.find((a) => a.name.endsWith('.tar.gz'))?.size || null
  }))
  writeJSON(CACHE_KEY, { at: Date.now(), etag: r.headers.get('etag'), list })
  return pickLatest(list)
}

async function fromServer() {
  try {
    const r = await fetch(`${CFG.endpoint}/status`, { cache: 'no-store', headers: authHeaders() })
    const ct = r.headers.get('content-type') || ''
    if (!r.ok || !ct.includes('json')) return { available: false }
    const s = await r.json()
    return s && s.ok ? { available: true, ...s } : { available: false }
  } catch { return { available: false } }
}

/* ---------------- check ---------------- */
/** Look for updates everywhere. manual = user pressed "Check for updates" (bypasses the GitHub cache gap). */
export function checkForUpdates({ manual = false } = {}) {
  if (inflight) return inflight
  if (state.phase === 'installing') return Promise.resolve(snap)
  const prevPhase = state.phase
  if (manual || prevPhase === 'idle') set({ phase: 'checking' })
  inflight = (async () => {
    const [gh, server, deployment, swWaiting] = await Promise.all([
      fromGitHub({ force: manual }).then((r) => ({ r }), (e) => ({ e })),
      fromServer(),
      checkForNewVersion().catch(() => null),
      manual ? pwa.checkSW().catch(() => false) : Promise.resolve(false)
    ])
    const release = gh.r || null
    const deployed = server.available ? server.deployed?.version : null
    const pwaState = getPwaState()
    // A newer build is already being served here: only a reload is needed.
    const deploymentVersion = !BUILD.dev && deployment?.status === 'outdated' ? deployment.latest?.version : null
    const readyReason = pwaState.needRefresh || swWaiting ? 'sw'
      : newer(deployed) ? 'server'
      : deploymentVersion ? 'deployment'
      : null
    const serverRelease = server.available && server.latest ? server.latest : null
    const best = [release, serverRelease].filter(Boolean).sort((a, b) => compareVersions(b.version, a.version))[0] || null

    let patch = { server, githubError: gh.e ? gh.e.message : null, checkedAt: Date.now() }
    if (state.phase === 'ready' || readyReason) {
      patch = { ...patch, phase: 'ready', reason: state.reason && state.phase === 'ready' ? state.reason : readyReason, release: state.release || (best && newer(best.version) ? best : deployedRelease(deployed || deploymentVersion)) }
    } else if (best && newer(best.version)) {
      patch = { ...patch, phase: state.phase === 'error' ? 'error' : 'available', reason: release && release.version === best.version ? 'github' : 'server', release: best, snoozedUntil: snoozeFor(best.version) }
    } else {
      patch = { ...patch, phase: 'current', release: best, reason: null }
    }
    set(patch)
    // Automatic updates: let the server updater install it, then offer a reload.
    if (opts.auto && state.phase === 'available' && server.available && !server.auto && state.release?.version) install({ silent: true })
    else if (state.phase === 'available' && server.available && ['downloading', 'verifying', 'installing', 'checking'].includes(server.phase)) followServer(state.release.version).catch((e) => set({ phase: 'error', error: e.message, step: null }))
    return snap
  })().finally(() => { inflight = null })
  return inflight
}

function deployedRelease(version) { return version ? { version, tag: version, name: version, notes: '', url: CFG.repo ? `https://github.com/${CFG.repo}/releases/tag/${version}` : null } : null }

/* ---------------- install ---------------- */
/**
 * Ask the server updater to install the release, follow its progress, then move to "ready".
 * Without a server updater this opens the release page instead.
 */
export async function install({ silent = false } = {}) {
  if (state.phase === 'ready') return reload()
  if (state.phase === 'installing') return
  let target = state.release?.version
  if (!state.server?.available) {
    if (!silent && state.release?.url) window.open(state.release.url, '_blank', 'noopener')
    return
  }
  set({ phase: 'installing', step: 'checking', progress: null, error: null })
  try {
    const post = (version) => fetch(`${CFG.endpoint}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ version }) })
    let r = await post(target)
    let body = await r.json().catch(() => ({}))
    if (r.status === 409 && body.latest?.version && body.latest.version !== target && newer(body.latest.version)) {
      // an even newer release was published since we last looked: install that one instead
      target = body.latest.version
      set({ release: { ...body.latest } })
      r = await post(target); body = await r.json().catch(() => ({}))
    }
    if (r.status === 401) throw new Error('the server updater needs a token (Settings → About)')
    if (!r.ok && r.status !== 202) throw new Error(body.error || `server updater HTTP ${r.status}`)
    await followServer(target)
  } catch (e) {
    set({ phase: 'error', error: e.message, step: null, progress: null })
  }
}

async function followServer(target) {
  if (state.phase !== 'installing') set({ phase: 'installing', step: 'checking', error: null })
  const started = Date.now()
  for (;;) {
    await sleep(900)
    const s = await fromServer()
    if (!s.available) { if (Date.now() - started > 20000) throw new Error('lost contact with the server updater'); continue }
    set({ server: s, step: ['downloading', 'verifying', 'installing'].includes(s.phase) ? s.phase : state.step, progress: s.progress ?? null })
    if (s.deployed?.version && !newer(target, s.deployed.version)) break // installed (or something newer)
    if (s.phase === 'error') { set({ phase: 'error', error: s.error || 'update failed', step: null, progress: null }); return }
    if (s.phase === 'done' || (s.phase === 'idle' && !s.updateAvailable && Date.now() - started > 3000)) break
    if (Date.now() - started > 10 * 60 * 1000) throw new Error('timed out waiting for the server updater')
  }
  set({ phase: 'ready', reason: 'server', step: null, progress: 1, snoozedUntil: 0 })
  // pre-fetch the new service worker so the reload is instant
  pwa.checkSW().catch(() => {})
}

/** Switch this tab to the new build (service worker activation, or a plain reload). */
export function reload() { return pwa.activateUpdate() }

/** "Later": hide the popup for this version for a few hours (Settings → About still shows it). */
export function snooze() {
  const version = state.release?.version || 'build'
  const until = Date.now() + SNOOZE_MS
  writeJSON(SNOOZE_KEY, { version, until })
  if (getPwaState().needRefresh) pwa.dismiss()
  set({ snoozedUntil: until })
}
export function retry() { set({ phase: 'available', error: null }); return install() }

/** Settings that live in React context (auto-install, updater token). */
export function configureUpdater(next) {
  const autoTurnedOn = next.auto && !opts.auto
  opts = { ...opts, ...next }
  if (autoTurnedOn && state.phase === 'available' && state.server?.available) install({ silent: true })
}

/* ---------------- polling ---------------- */
function startPolling() {
  if (polling || typeof window === 'undefined') return
  const every = Math.max(5, Number(CFG.intervalMinutes) || 30) * 60 * 1000
  setTimeout(() => checkForUpdates(), 2500) // after first paint
  polling = setInterval(() => { if (document.visibilityState === 'visible') checkForUpdates() }, every)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - (state.checkedAt || 0) > every) checkForUpdates()
  })
  // the service worker found a new build on its own → ready
  subscribePwa(() => { if (getPwaState().needRefresh && state.phase !== 'ready' && state.phase !== 'installing') set({ phase: 'ready', reason: 'sw', snoozedUntil: 0 }) })
}

/**
 * { phase, release, reason, server, step, progress, error, githubError, checkedAt, snoozed, configured,
 *   check, install, reload, snooze, retry }
 */
export function useUpdater() {
  useEffect(startPolling, [])
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => snap, () => snap)
  return { ...s, snoozed: s.snoozedUntil > Date.now(), channel: CHANNEL, repo: CFG.repo, check: checkForUpdates, install, reload, snooze, retry }
}

export const UPDATES_CONFIG = CFG
