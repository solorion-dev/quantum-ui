/* ------------------------------------------------------------------ */
/*  Automatic version info (runtime side)                                */
/*  Quantum Versioning & Build Standard:                                 */
/*    Version  vYYYY.MM.DD.N-CHANNEL   v2026.11.28.1-stable              */
/*             (N stamped on every commit by the git hook)               */
/*    Build    HHMM-HASH[-dirty]       0436-a1b2c3d (set at build time)  */
/*    Full     {version}+build.{build}                                    */
/*                                                                     */
/*  __APP_BUILD__ is injected by versionPlugin() (scripts/versioning.mjs).*/
/*  The running app also polls /version.json, which is emitted with      */
/*  every build, to detect newer deployments.                            */
/*  UI: <AppVersion/> in components/system/AppVersion.jsx.               */
/* ------------------------------------------------------------------ */
/* global __APP_BUILD__ */
import { useEffect, useSyncExternalStore } from 'react'

const FALLBACK = {
  version: 'v0000.00.00.0-dev', channel: 'dev', build: '0000-nogit', commit: null, builtAt: null, dirty: false,
  full: 'v0000.00.00.0-dev+build.0000-nogit', imageTag: '0000.00.00.0-dev-0000-nogit', release: 'App-v0000.00.00.0-dev',
  scheme: 'calver', provisional: true, app: 'App', id: 'app', branch: null, mode: 'test', dev: true,
  channels: { order: ['stable', 'rc', 'exp', 'dev'], urls: {} }, react: '', vite: ''
}

/** Everything known about the running build. */
export const BUILD = Object.freeze(typeof __APP_BUILD__ !== 'undefined' ? __APP_BUILD__ : FALLBACK)
export const VERSION = BUILD.version
export const RELEASE = BUILD.release
export const FULL_VERSION = BUILD.full

const CALVER = /^v?(\d{4})\.(\d{2})\.(\d{2})\.(\d+)(?:-([\w.]+))?$/
/** "v2026.11.28.3-exp" → { date: "2026.11.28", n: 3, channel: "exp", core: "v2026.11.28.3" }  (null for SemVer) */
export function parseVersion(v = BUILD.version) {
  const m = String(v).match(CALVER)
  return m ? { date: `${m[1]}.${m[2]}.${m[3]}`, n: Number(m[4]), channel: m[5] || null, core: `v${m[1]}.${m[2]}.${m[3]}.${m[4]}` } : null
}

/** The version without the channel suffix, for headers that show the channel as a pill: "v2026.11.28.1". */
export const VERSION_CORE = parseVersion()?.core || (String(BUILD.version).startsWith('v') ? BUILD.version : `v${BUILD.version}`)

/**
 * Text label.
 *   versionLabel()                        "v2026.11.28.1"
 *   versionLabel({ channel: true })       "v2026.11.28.1-stable"
 *   versionLabel({ build: true })         "v2026.11.28.1 · build 0436-a1b2c3d"
 *   versionLabel({ full: true })          "v2026.11.28.1-stable+build.0436-a1b2c3d"
 * In the dev server, " · dev server" is appended unless dev: false.
 */
export function versionLabel({ channel = false, build = false, full = false, dev = true } = {}) {
  let s = full ? BUILD.full : channel ? BUILD.version : VERSION_CORE
  if (build && !full) s += ` · build ${BUILD.build}`
  if (dev && BUILD.dev) s += ' · dev server'
  return s
}

/** Compare two versions (CalVer by date, then N; SemVer by numbers, then pre-release). Returns -1, 0 or 1. */
export function compareVersions(a = '0', b = '0') {
  const split = (v) => { const [core, ...pre] = String(v).replace(/^v/, '').split(/[-+]/); return { nums: core.split('.').map(Number), pre: pre[0] || '' } }
  const A = split(a), B = split(b)
  for (let i = 0; i < Math.max(A.nums.length, B.nums.length); i++) {
    const d = (A.nums[i] || 0) - (B.nums[i] || 0)
    if (d) return d > 0 ? 1 : -1
  }
  if (A.nums.length >= 4 || B.nums.length >= 4) return 0 // CalVer: the suffix is the channel, not an order
  if (A.pre === B.pre) return 0
  if (!A.pre) return 1
  if (!B.pre) return -1
  return A.pre > B.pre ? 1 : -1
}

/** The shared /api/version payload (standard §3) for the running frontend. */
export const versionPayload = () => ({ version: BUILD.version, channel: BUILD.channel, build: BUILD.build, commit: BUILD.commit, builtAt: BUILD.builtAt, dirty: BUILD.dirty })

/** Plain-text diagnostics block for bug reports and error logs. */
export function diagnostics(extra = {}) {
  const lines = {
    App: BUILD.app,
    Version: BUILD.version,
    Build: BUILD.build,
    Full: BUILD.full,
    Commit: BUILD.commit ? `${BUILD.commit}${BUILD.dirty ? ' (uncommitted changes)' : ''}${BUILD.branch ? ` on ${BUILD.branch}` : ''}` : 'n/a',
    Built: BUILD.builtAt || 'n/a',
    Mode: BUILD.dev ? `${BUILD.mode} (dev server)` : BUILD.mode,
    React: BUILD.react,
    Vite: BUILD.vite,
    URL: location.origin,
    'User agent': navigator.userAgent,
    ...extra
  }
  return Object.entries(lines).map(([k, v]) => `${k}: ${v}`).join('\n')
}

/* ---------------- remote version check (shared store) ---------------- */
const INTERVAL = 15 * 60 * 1000
const state = { status: 'idle', latest: null, checkedAt: null, error: null }
let snap = { ...state }
const subs = new Set()
const emit = () => { snap = { ...state }; subs.forEach((f) => f()) }
let inflight = null
let timer = null

/** Fetch /version.json (bypassing caches) and compare with the running build. */
export function checkForNewVersion() {
  if (inflight) return inflight
  state.status = 'checking'; state.error = null; emit()
  inflight = fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const ct = r.headers.get('content-type') || ''
      if (!ct.includes('json')) throw new Error('version.json not deployed')
      return r.json()
    })
    .then((remote) => {
      state.latest = remote
      // newer version (CalVer date/N), or — in deployed builds — same version rebuilt later with a different build string
      const cmp = compareVersions(remote.version, BUILD.version)
      const newer = cmp > 0 ||
        (cmp === 0 && !BUILD.dev && remote.build !== BUILD.build && remote.builtAt && BUILD.builtAt && remote.builtAt > BUILD.builtAt)
      state.status = newer ? 'outdated' : 'current'
    })
    .catch((e) => { state.status = 'error'; state.error = e.message })
    .finally(() => { state.checkedAt = Date.now(); inflight = null; emit() })
    .then(() => ({ ...state })) // { status, latest, … } for callers like lib/updater.js
  return inflight
}

function startPolling() {
  if (timer || typeof window === 'undefined') return
  checkForNewVersion()
  timer = setInterval(() => { if (document.visibilityState === 'visible') checkForNewVersion() }, INTERVAL)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - (state.checkedAt || 0) > INTERVAL) checkForNewVersion()
  })
}

/** { status: idle|checking|current|outdated|error, latest, checkedAt, error, check() } */
export function useVersionCheck() {
  useEffect(startPolling, [])
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => snap, () => snap)
  return { ...s, check: checkForNewVersion }
}
