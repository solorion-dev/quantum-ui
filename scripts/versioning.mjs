/* ------------------------------------------------------------------ */
/*  Quantum Versioning & Build Standard: core logic. No side effects    */
/*  on import.                                                          */
/*                                                                      */
/*    Version (human)       vYYYY.MM.DD.N-CHANNEL     v2026.11.28.1-exp  */
/*    Build (diagnostic)    HHMM-HASH[-dirty]         0436-a1b2c3d       */
/*    Combined              {version}+build.{build}                       */
/*    Docker image tag      YYYY.MM.DD.N-CHANNEL-HHMM-HASH               */
/*                                                                      */
/*  - N is the daily release counter (UTC). It is stamped into          */
/*    version.json by the git pre-commit hook on every commit: 1 for    */
/*    the first commit of a UTC day, then 2, 3, ...                     */
/*  - CHANNEL comes from the branch being built: main/master → stable,  */
/*    staging, rc/* → rc, exp/*, feat/* → exp, anything else → dev.     */
/*  - Build is computed when the app is built (UTC time of build,       */
/*    7-char SHA, -dirty when the working tree has uncommitted changes).*/
/*  - Shared libraries can set "scheme": "semver" in                    */
/*    version.config.json (standard's exception); the hook then         */
/*    auto-increments PATCH instead.                                    */
/*                                                                      */
/*  Used by scripts/version.mjs (CLI and hook) and vite.config.js        */
/*  (versionPlugin).                                                     */
/* ------------------------------------------------------------------ */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'

export const DEFAULT_CONFIG = {
  scheme: 'calver',
  formats: {
    version: 'v{date}.{n}-{channel}',
    build: '{hhmm}-{hash}{dirty}',
    full: '{version}+build.{build}',
    imageTag: '{date}.{n}-{channel}-{build}',
    release: '{App}-{version}'
  },
  channels: {
    order: ['stable', 'rc', 'exp', 'dev'],
    branches: { main: 'stable', master: 'stable', staging: 'rc', 'rc/*': 'rc', 'exp/*': 'exp', 'feat/*': 'exp', '*': 'dev' },
    noGit: 'dev',
    urls: {}
  },
  updates: {
    provider: 'github',
    repo: null,
    api: 'https://api.github.com',
    asset: '{id}-{version}.tar.gz',
    endpoint: '/api/update',
    intervalMinutes: 30,
    keepReleases: 3
  }
}
const LEGACY_CHANNEL = { development: 'dev', experimental: 'exp', 'release-candidate': 'rc', production: 'stable' }
export const normalizeChannel = (c) => (c ? LEGACY_CHANNEL[c] || c : c)

/* ---------------- helpers ---------------- */
export const readJSON = (file, fallback = null) => { try { return JSON.parse(readFileSync(file, 'utf8')) } catch { return fallback } }

export function git(args, cwd = process.cwd()) {
  try { return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || null } catch { return null }
}

export function loadConfig(dir) {
  const user = readJSON(join(dir, 'version.config.json'), {})
  return {
    ...DEFAULT_CONFIG,
    ...user,
    formats: { ...DEFAULT_CONFIG.formats, ...(user.formats || {}) },
    channels: { ...DEFAULT_CONFIG.channels, ...(user.channels || {}) },
    updates: { ...DEFAULT_CONFIG.updates, ...(user.updates || {}) }
  }
}

export const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`))
/** Clock (VERSION_NOW env lets tests pretend it's another day). */
export const clock = () => (process.env.VERSION_NOW ? new Date(process.env.VERSION_NOW) : new Date())
const pad = (n) => String(n).padStart(2, '0')
/** "2026.11.28" (UTC) */
export const utcDate = (d = new Date()) => `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`
/** "0436" (UTC) */
export const utcHHMM = (d = new Date()) => `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`

/** Branch → channel using version.config.json channels.branches (supports "rc/*" globs and "*"). */
export function channelForBranch(config, branch) {
  if (!branch || branch === 'HEAD') return config.channels.noGit || 'dev'
  const entries = Object.entries(config.channels.branches || {})
  const hit = entries.find(([k]) => k !== '*' && new RegExp('^' + k.replace(/[.+?^${}()[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(branch))
  return (hit || entries.find(([k]) => k === '*') || [, 'dev'])[1]
}

/** "v2026.11.28.3-exp" → { date: "2026.11.28", n: 3, channel: "exp" }  (null if not CalVer) */
export function parseCalVer(v) {
  const m = String(v || '').match(/^v?(\d{4})\.(\d{2})\.(\d{2})\.(\d+)(?:-([\w.]+))?$/)
  return m ? { date: `${m[1]}.${m[2]}.${m[3]}`, n: Number(m[4]), channel: m[5] || null } : null
}

/** SemVer helpers for the shared-library exception. */
export function parseSemver(v = '0.0.0') {
  const [core, ...rest] = String(v).replace(/^v/, '').split('-')
  const [major = 0, minor = 0, patch = 0] = core.split('.').map((x) => parseInt(x, 10) || 0)
  return { major, minor, patch, pre: rest.join('-') }
}
export const formatSemver = ({ major, minor, patch, pre }) => `${major}.${minor}.${patch}${pre ? `-${pre}` : ''}`

/** Current branch; works on an unborn branch (first commit) and in CI detached checkouts. */
export function currentBranch(dir) {
  const b = git(['symbolic-ref', '--short', 'HEAD'], dir) || git(['rev-parse', '--abbrev-ref', 'HEAD'], dir)
  if (b && b !== 'HEAD') return b
  return process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || process.env.CI_COMMIT_REF_NAME || process.env.BRANCH || b || null
}

/* ---------------- everything known about an app at build time ---------------- */
export function resolveBuildInfo(dir = process.cwd(), { mode = 'production', command = 'build', now = clock(), extra = {} } = {}) {
  dir = resolve(dir)
  const config = loadConfig(dir)
  const pkg = readJSON(join(dir, 'package.json'), {})
  const app = readJSON(join(dir, 'src/app.json'), null)
  const stamp = readJSON(join(dir, 'version.json'), null)
  const name = app?.brand?.app || pkg.name || 'App'

  const inGit = !!git(['rev-parse', '--is-inside-work-tree'], dir)
  const branch = inGit ? currentBranch(dir) : (process.env.GITHUB_REF_NAME || process.env.CI_COMMIT_REF_NAME || process.env.BRANCH || null)
  const commit = (inGit && git(['rev-parse', '--short=7', 'HEAD'], dir)) ||
    (process.env.GITHUB_SHA || process.env.CI_COMMIT_SHA || process.env.COMMIT_SHA || '').slice(0, 7) || null
  const dirty = inGit && commit ? !!git(['status', '--porcelain', '--', '.'], dir) : false

  let version, channel, date, n, provisional = false
  const envVersion = process.env.APP_VERSION || process.env.QUANTUM_VERSION
  if (config.scheme === 'semver') {
    version = envVersion || pkg.version || '0.0.0'
    channel = normalizeChannel(process.env.APP_CHANNEL || app?.channel) || channelForBranch(config, branch)
  } else {
    // env (Docker build args from Get-QuantumVersion.ps1) → stamped by the commit hook → provisional
    const parsed = parseCalVer(envVersion) || parseCalVer(stamp?.version)
    if (parsed) ({ date, n } = parsed)
    else {
      const state = readStateFile(dir)
      date = utcDate(now); n = state?.date === date ? state.n : 1; provisional = true
    }
    // channel = where this build comes from: env → app.json → env version → current branch → stamp → noGit
    channel = normalizeChannel(process.env.APP_CHANNEL || app?.channel) ||
      parseCalVer(envVersion)?.channel ||
      (branch && branch !== 'HEAD' ? channelForBranch(config, branch) : null) ||
      parsed?.channel || channelForBranch(config, null)
    version = fill(config.formats.version, { date, n, channel })
  }

  const build = process.env.APP_BUILD || process.env.QUANTUM_BUILD ||
    fill(config.formats.build, { hhmm: utcHHMM(now), hash: commit || 'nogit', dirty: dirty ? '-dirty' : '' })
  const vars = { app: name, App: name.replace(/\s+/g, ''), version, date, n, channel, build }
  const full = fill(config.formats.full, vars)

  return {
    // shared /api/version payload fields (standard §3)
    version,
    channel,
    build,
    commit,
    builtAt: now.toISOString().replace(/\.\d{3}Z$/, 'Z'),
    dirty,
    // extras
    full,
    imageTag: config.scheme === 'semver' ? `${version}-${build}` : fill(config.formats.imageTag, vars),
    release: fill(config.formats.release, vars),
    scheme: config.scheme,
    provisional,
    app: name,
    id: app?.id || pkg.name || 'app',
    branch,
    mode,
    dev: command === 'serve',
    channels: { order: config.channels.order, urls: config.channels.urls || {} },
    // auto-update settings for the browser (UPDATES_REPO / UPDATES_API env override them, e.g. for staging or tests)
    updates: (({ $comment, ...u }) => ({ ...u, repo: process.env.UPDATES_REPO || u.repo, api: process.env.UPDATES_API || u.api }))(config.updates),
    ...extra
  }
}

/* ---------------- .version-state (shared with Get-QuantumVersion.ps1) ---------------- */
export function readStateFile(dir) {
  try {
    const [date, count] = readFileSync(join(dir, '.version-state'), 'utf8').trim().split(':')
    return { date, n: Number(count) || 1 }
  } catch { return null }
}
const writeStateFile = (dir, date, n) => { try { writeFileSync(join(dir, '.version-state'), `${date}:${n}\n`) } catch {} }

/* ---------------- stamping (run by the pre-commit hook) ---------------- */
const showAtHead = (top, rel) => {
  const raw = git(['show', `HEAD:${rel}`], top)
  try { return raw ? JSON.parse(raw) : null } catch { return null }
}

/**
 * Work out (and optionally write) the version for the commit being made in one app.
 *  CalVer: same UTC day as HEAD's stamp → N+1, else N = 1. Channel from the branch being committed to.
 *  SemVer (shared libraries): PATCH + 1, unless package.json was bumped by hand in this commit.
 */
export function stampApp(top, appRel, { write = true, now = clock() } = {}) {
  const dir = resolve(top, appRel)
  const prefix = appRel === '.' || appRel === '' ? '' : `${appRel.replace(/\/$/, '')}/`
  const config = loadConfig(dir)
  const pkg = readJSON(join(dir, 'package.json'), null)
  if (!pkg) return null
  const app = readJSON(join(dir, 'src/app.json'), null)
  const branch = currentBranch(top)
  const channel = normalizeChannel(process.env.APP_CHANNEL || app?.channel) || channelForBranch(config, branch)
  const headStamp = showAtHead(top, `${prefix}version.json`)
  const result = { app: app?.brand?.app || pkg.name, dir: appRel || '.', branch, channel, from: headStamp?.version || null }

  let stamp
  if (config.scheme === 'semver') {
    const headPkg = showAtHead(top, `${prefix}package.json`)
    const current = pkg.version || '0.0.0'
    const manual = !headPkg || headPkg.version !== current
    const v = parseSemver(current)
    const version = manual ? current : formatSemver({ ...v, patch: v.patch + 1 })
    stamp = { version, channel }
    result.manual = manual && !!headPkg
    if (write && version !== current) {
      const f = join(dir, 'package.json')
      writeFileSync(f, readFileSync(f, 'utf8').replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`))
    }
    result.files = [`${prefix}package.json`]
  } else {
    const date = utcDate(now)
    const head = parseCalVer(headStamp?.version)
    const n = head && head.date === date ? head.n + 1 : 1
    stamp = { version: fill(config.formats.version, { date, n, channel }), date, n, channel }
    result.files = []
  }
  Object.assign(result, stamp)
  if (!write) return result

  writeFileSync(join(dir, 'version.json'), JSON.stringify({
    $comment: 'Stamped automatically on every commit by .githooks/pre-commit (Quantum Versioning & Build Standard). Do not edit.',
    ...stamp,
    stampedAt: now.toISOString().replace(/\.\d{3}Z$/, 'Z')
  }, null, 2) + '\n')
  result.files.push(`${prefix}version.json`)
  if (stamp.date) writeStateFile(dir, stamp.date, stamp.n)
  return result
}

/** Every app in the repo (folders holding version.config.json), relative to the top level ("." = root). */
export function findApps(top) {
  const listed = git(['ls-files', '--cached', '--others', '--exclude-standard', '--', 'version.config.json', '*/version.config.json'], top) || ''
  return listed.split('\n').filter(Boolean).filter((f) => !f.includes('node_modules/'))
    .map((f) => (f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '.'))
}

/** Map each staged path to the deepest app containing it. */
export function appsTouched(apps, staged) {
  const sorted = [...apps].sort((a, b) => b.length - a.length)
  const owner = (p) => sorted.find((a) => a === '.' || p === a || p.startsWith(`${a}/`))
  const touched = new Set()
  for (const p of staged) { const a = owner(p); if (a) touched.add(a) }
  return [...touched]
}

/* ---------------- Vite plugin ---------------- */
/**
 * versionPlugin(): add to vite.config plugins.
 *  - define __APP_BUILD__ (read by src/lib/version.js and <AppVersion/>)
 *  - /version.json (standard §3 fields first, plus extras): served live in dev, emitted in builds.
 *    /api/version is left to the backend; payloadOf() builds the same object for servers.
 *  - <meta name="app-version" content="{full}">
 *  - dev: restarts when a commit stamps a new version, so the open page picks it up
 */
export function versionPlugin({ root = process.cwd(), extra = {} } = {}) {
  let info
  let env = { mode: 'production', command: 'build' }
  const compute = (now) => resolveBuildInfo(root, { ...env, now, extra })
  return {
    name: 'quantum-version',
    config(_cfg, e) {
      env = { mode: e.mode, command: e.command }
      info = compute()
      return { define: { __APP_BUILD__: JSON.stringify(info) } }
    },
    configureServer(server) {
      const watched = ['version.json', 'version.config.json', 'package.json', 'src/app.json'].map((f) => join(resolve(root), f))
      server.watcher.add(watched)
      server.watcher.on('change', (file) => {
        if (!watched.includes(resolve(file))) return
        const next = compute()
        if (next.version !== info.version) {
          server.config.logger.info(`  ${info.version} → ${next.version}, restarting`, { timestamp: true })
          server.restart()
        }
      })
      const serve = (body) => (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(body())
      }
      // dev: same build string as the running page, but a fresh version (so a new commit shows as an update)
      const live = () => ({ ...compute(new Date(info.builtAt)), builtAt: info.builtAt })
      server.middlewares.use('/version.json', serve(() => JSON.stringify(live())))
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(info, null, 2) + '\n' })
    },
    transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'app-version', content: info.full }, injectTo: 'head' }]
  }
}

/** The shared /api/version payload (standard §3), for Node backends: res.json(payloadOf(resolveBuildInfo(dir))). */
export const payloadOf = (i) => ({ version: i.version, channel: i.channel, build: i.build, commit: i.commit, builtAt: i.builtAt, dirty: i.dirty })

export const exists = existsSync
