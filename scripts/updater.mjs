#!/usr/bin/env node
/* ------------------------------------------------------------------ */
/*  Quantum auto-updater: GitHub Releases → static deployment          */
/*  Zero dependencies: Node 18+ and the system `tar`.                  */
/*                                                                     */
/*  CI (see .github/workflows/release.yml)                              */
/*    node scripts/updater.mjs package     pack dist/ → release/*       */
/*                                                                     */
/*  Server (Tritium)                                                    */
/*    node scripts/updater.mjs status      what's deployed              */
/*    node scripts/updater.mjs check       latest release vs deployed   */
/*    node scripts/updater.mjs apply       download, verify, switch     */
/*    node scripts/updater.mjs rollback    back to the previous release */
/*    node scripts/updater.mjs serve       HTTP API for the app's       */
/*                                         update popup (+ --auto)      */
/*                                                                     */
/*  Layout under --root (default /srv/quantum):                         */
/*    releases/<version>/   one directory per installed release        */
/*    current -> releases/<version>   ← point the web server here      */
/*    updater-state.json    install history, last check, ETag          */
/*                                                                     */
/*  Options (flag / env):                                               */
/*    --root DIR        QUANTUM_UPDATE_ROOT                             */
/*    --repo owner/name UPDATES_REPO      (default: version.config.json)*/
/*    --api URL         UPDATES_API       (default: api.github.com)     */
/*    --channel NAME    UPDATES_CHANNEL   stable | rc | exp (default:   */
/*                                        the deployed build's channel) */
/*    --port N --host H UPDATER_PORT / UPDATER_HOST (127.0.0.1:8787)    */
/*    --auto            install new releases without waiting for a user */
/*    GITHUB_TOKEN      optional: higher API rate limit, private repos  */
/*    UPDATER_TOKEN     optional: POST endpoints need                   */
/*                      "Authorization: Bearer <token>"                 */
/* ------------------------------------------------------------------ */
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, symlinkSync, readlinkSync, lstatSync, readdirSync, statSync, unlinkSync, appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { dirname, join, resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const UPDATER_VERSION = '1.0.0'
const HERE = dirname(fileURLToPath(import.meta.url))
const CALVER = /^v?(\d{4})\.(\d{2})\.(\d{2})\.(\d+)(?:-([\w.]+))?$/

/* ---------------- args & config ---------------- */
const argv = process.argv.slice(2)
const cmd = argv[0] && !argv[0].startsWith('-') ? argv[0] : 'help'
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  if (i === -1) return fallback
  const v = argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}
const readJSON = (f, fb = null) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return fb } }

const fileCfg = readJSON(join(HERE, '..', 'version.config.json'), {})?.updates || {}
const CFG = {
  root: resolve(String(flag('root', process.env.QUANTUM_UPDATE_ROOT || '/srv/quantum'))),
  repo: String(flag('repo', process.env.UPDATES_REPO || fileCfg.repo || '')),
  api: String(flag('api', process.env.UPDATES_API || fileCfg.api || 'https://api.github.com')).replace(/\/$/, ''),
  channel: flag('channel', process.env.UPDATES_CHANNEL || null),
  asset: fileCfg.asset || '{id}-{version}.tar.gz',
  endpoint: (fileCfg.endpoint || '/api/update').replace(/\/$/, ''),
  intervalMinutes: Number(flag('interval', process.env.UPDATER_INTERVAL || fileCfg.intervalMinutes || 30)),
  keep: Math.max(2, Number(flag('keep', fileCfg.keepReleases || 3))),
  port: Number(flag('port', process.env.UPDATER_PORT || 8787)),
  host: String(flag('host', process.env.UPDATER_HOST || '127.0.0.1')),
  auto: !!flag('auto', process.env.UPDATER_AUTO === '1'),
  githubToken: process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '',
  updaterToken: process.env.UPDATER_TOKEN || ''
}
const P = {
  releases: join(CFG.root, 'releases'),
  current: join(CFG.root, 'current'),
  state: join(CFG.root, 'updater-state.json'),
  lock: join(CFG.root, '.update.lock')
}

/* ---------------- helpers ---------------- */
const log = (...a) => console.log(`[updater ${new Date().toISOString().slice(11, 19)}]`, ...a)
const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`)
const parse = (v) => { const m = String(v || '').match(CALVER); return m ? { nums: [+m[1], +m[2], +m[3], +m[4]], channel: m[5] || null } : null }
/** CalVer compare by date then N (the suffix is the channel, not an order). SemVer-ish fallback for other tags. */
function compare(a, b) {
  const A = parse(a)?.nums || String(a).replace(/^v/, '').split(/[-+]/)[0].split('.').map(Number)
  const B = parse(b)?.nums || String(b).replace(/^v/, '').split(/[-+]/)[0].split('.').map(Number)
  for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d > 0 ? 1 : -1 }
  return 0
}
const safeName = (v) => { if (!/^[\w.+-]+$/.test(v)) throw new Error(`unsafe version name: ${v}`); return v }
const fmtBytes = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} kB`)
const sha256File = (file) => new Promise((res, rej) => {
  const h = createHash('sha256')
  createReadStream(file).on('data', (d) => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej)
})
const git = (args) => { try { return execFileSync('git', args, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { return '' } }

function loadState() { return readJSON(P.state, { history: [], lastCheck: null, etag: null, releases: null }) }
function saveState(s) { mkdirSync(CFG.root, { recursive: true }); writeFileSync(P.state + '.tmp', JSON.stringify(s, null, 2)); renameSync(P.state + '.tmp', P.state) }

/** What the web server is serving right now (current/version.json). */
function deployed() {
  const v = readJSON(join(P.current, 'version.json'), null)
  let target = null
  try { target = lstatSync(P.current).isSymbolicLink() ? readlinkSync(P.current) : '(directory)' } catch { /* none */ }
  return v ? { version: v.version, channel: v.channel, build: v.build, builtAt: v.builtAt, id: v.id, app: v.app, target } : { version: null, target }
}
const channelOf = () => CFG.channel || deployed().channel || 'stable'

/* ---------------- GitHub ---------------- */
function ghHeaders(extra = {}) {
  return {
    'User-Agent': `quantum-updater/${UPDATER_VERSION}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(CFG.githubToken ? { Authorization: `Bearer ${CFG.githubToken}` } : {}),
    ...extra
  }
}
/** All published releases (cached with ETag: 304 responses don't count against the rate limit). */
async function listReleases() {
  if (!CFG.repo) throw new Error('no repository configured (updates.repo in version.config.json, --repo or UPDATES_REPO)')
  const state = loadState()
  const r = await fetch(`${CFG.api}/repos/${CFG.repo}/releases?per_page=30`, { headers: ghHeaders(state.etag && state.releases ? { 'If-None-Match': state.etag } : {}) })
  if (r.status === 304 && state.releases) return state.releases
  if (r.status === 404) throw new Error(`repository ${CFG.repo} not found (or private without GITHUB_TOKEN)`)
  if (r.status === 403 || r.status === 429) throw new Error(`GitHub rate limit reached; resets ${new Date(Number(r.headers.get('x-ratelimit-reset')) * 1000).toISOString()}`)
  if (!r.ok) throw new Error(`GitHub API HTTP ${r.status}`)
  const list = (await r.json()).filter((x) => !x.draft).map((x) => ({
    tag: x.tag_name, version: x.tag_name, name: x.name || x.tag_name, prerelease: x.prerelease, url: x.html_url,
    publishedAt: x.published_at, notes: x.body || '',
    assets: (x.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.url, download: a.browser_download_url }))
  }))
  saveState({ ...loadState(), etag: r.headers.get('etag'), releases: list })
  return list
}
/** Newest release for a channel. stable = non-prerelease tags ending in -stable (or plain tags). */
function pickLatest(list, channel) {
  const ok = list.filter((x) => {
    const ch = parse(x.tag)?.channel
    if (channel === 'stable') return !x.prerelease && (!ch || ch === 'stable')
    return ch ? ch === channel : x.prerelease
  })
  return ok.sort((a, b) => compare(b.tag, a.tag))[0] || null
}
function assetsOf(rel) {
  const pkg = rel.assets.find((a) => a.name.endsWith('.tar.gz') && a.name.includes(rel.tag.replace(/^v/, ''))) || rel.assets.find((a) => a.name.endsWith('.tar.gz'))
  const sum = pkg && rel.assets.find((a) => a.name === `${pkg.name}.sha256`)
  return { pkg, sum }
}
async function download(asset, file, onProgress) {
  // public: browser_download_url (follows the redirect to GitHub's CDN). With a token: API URL + octet-stream (works for private repos).
  const r = await fetch(CFG.githubToken ? asset.url : asset.download, { headers: CFG.githubToken ? ghHeaders({ Accept: 'application/octet-stream' }) : { 'User-Agent': `quantum-updater/${UPDATER_VERSION}` }, redirect: 'follow' })
  if (!r.ok || !r.body) throw new Error(`download failed: HTTP ${r.status} for ${asset.name}`)
  const total = Number(r.headers.get('content-length')) || asset.size || 0
  const out = createWriteStream(file)
  let received = 0
  const reader = r.body.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      received += value.length
      if (!out.write(value)) await new Promise((res) => out.once('drain', res))
      onProgress?.(received, total)
    }
  } finally { await new Promise((res) => out.end(res)) }
  return received
}

/* ---------------- lock ---------------- */
function takeLock() {
  mkdirSync(CFG.root, { recursive: true })
  if (existsSync(P.lock)) {
    const pid = Number(readFileSync(P.lock, 'utf8'))
    let alive = false
    try { process.kill(pid, 0); alive = pid !== process.pid } catch { /* stale */ }
    if (alive) throw new Error(`another update is running (pid ${pid})`)
  }
  writeFileSync(P.lock, String(process.pid))
  return () => { try { unlinkSync(P.lock) } catch { /* gone */ } }
}

/* ---------------- switch / prune ---------------- */
/** Atomically point `current` at releases/<version> (symlink + rename; junction fallback on Windows). */
function switchTo(version) {
  const dir = join(P.releases, safeName(version))
  if (!existsSync(join(dir, 'index.html'))) throw new Error(`release ${version} is not installed`)
  // First run on a server that served a plain directory: keep it as a release so rollback works.
  if (existsSync(P.current) && !lstatSync(P.current).isSymbolicLink()) {
    const old = readJSON(join(P.current, 'version.json'), {})?.version || `initial-${Date.now()}`
    const keep = join(P.releases, safeName(old))
    mkdirSync(P.releases, { recursive: true })
    if (!existsSync(keep)) renameSync(P.current, keep); else rmSync(P.current, { recursive: true, force: true })
    log(`moved the existing site into releases/${basename(keep)}`)
  }
  const rel = join('releases', safeName(version))
  const tmp = `${P.current}.tmp-${process.pid}`
  try { rmSync(tmp, { force: true }) } catch { /* none */ }
  if (process.platform === 'win32') {
    try { rmSync(P.current, { force: true, recursive: false }) } catch { /* none */ }
    symlinkSync(resolve(dir), P.current, 'junction')
  } else {
    symlinkSync(rel, tmp, 'dir')
    renameSync(tmp, P.current) // atomic replace: requests see either the old or the new release, never a mix
  }
}
function prune(state) {
  if (!existsSync(P.releases)) return
  const cur = deployed().version
  // Rank installed releases by when they were last served (install history, else directory time),
  // so a site migrated from a plain directory or a manual install is kept as a rollback target too.
  const lastUsed = new Map()
  for (const h of state.history) lastUsed.set(h.version, Math.max(lastUsed.get(h.version) || 0, Date.parse(h.at) || 0))
  const dirs = readdirSync(P.releases).filter((n) => !n.includes('.partial') && n !== cur)
    .map((n) => ({ n, t: lastUsed.get(n) ?? statSync(join(P.releases, n)).mtimeMs }))
    .sort((a, b) => b.t - a.t)
  for (const { n } of dirs.slice(CFG.keep)) {
    rmSync(join(P.releases, n), { recursive: true, force: true })
    log(`pruned releases/${n}`)
  }
}

/* ---------------- runtime status (shared by CLI + server) ---------------- */
const status = { phase: 'idle', target: null, received: 0, total: 0, error: null, startedAt: null, finishedAt: null, latest: null, checkedAt: null, checkError: null }
const setPhase = (phase, extra = {}) => Object.assign(status, { phase, ...extra })

async function check() {
  try {
    const list = await listReleases()
    const latest = pickLatest(list, channelOf())
    const cur = deployed().version
    status.latest = latest && { version: latest.version, tag: latest.tag, name: latest.name, url: latest.url, publishedAt: latest.publishedAt, notes: latest.notes, prerelease: latest.prerelease, size: assetsOf(latest).pkg?.size || null, installable: !!assetsOf(latest).pkg }
    status.checkError = null
    status.updateAvailable = !!latest && (!cur || compare(latest.version, cur) > 0)
  } catch (e) {
    status.checkError = e.message
  } finally {
    status.checkedAt = new Date().toISOString()
    saveState({ ...loadState(), lastCheck: status.checkedAt })
  }
  return status
}

/** Download → verify → extract → validate → switch → prune. Only moves forward unless `force`. */
async function apply({ version = null, force = false } = {}) {
  if (['downloading', 'verifying', 'installing'].includes(status.phase)) throw new Error('an update is already in progress')
  const unlock = takeLock()
  const work = join(tmpdir(), `quantum-update-${process.pid}-${Date.now()}`)
  try {
    setPhase('checking', { error: null, received: 0, total: 0, startedAt: new Date().toISOString(), finishedAt: null })
    const list = await listReleases()
    const rel = version ? list.find((r) => r.tag === version || r.version === version) : pickLatest(list, channelOf())
    if (!rel) throw new Error(version ? `release ${version} not found` : `no ${channelOf()} release published yet`)
    const cur = deployed().version
    if (!force && cur && compare(rel.version, cur) <= 0) {
      setPhase('idle', { target: null, finishedAt: new Date().toISOString() })
      log(`already up to date (${cur})`)
      return { changed: false, version: cur }
    }
    const { pkg, sum } = assetsOf(rel)
    if (!pkg) throw new Error(`release ${rel.tag} has no .tar.gz asset`)
    if (!sum && !flag('insecure', false)) throw new Error(`release ${rel.tag} has no ${pkg.name}.sha256 checksum (use --insecure to skip)`)
    const name = safeName(rel.version)
    mkdirSync(work, { recursive: true })

    // 1. download
    setPhase('downloading', { target: rel.version, total: pkg.size })
    log(`downloading ${pkg.name} (${fmtBytes(pkg.size)})`)
    const file = join(work, pkg.name)
    let lastLog = 0
    await download(pkg, file, (got, total) => {
      status.received = got; status.total = total
      if (process.stdout.isTTY && Date.now() - lastLog > 500) { lastLog = Date.now(); process.stdout.write(`\r  ${Math.round((got / (total || got)) * 100)}%`) }
    })
    if (process.stdout.isTTY) process.stdout.write('\r')

    // 2. verify
    setPhase('verifying')
    if (sum) {
      const sumFile = join(work, sum.name)
      await download(sum, sumFile)
      const expected = readFileSync(sumFile, 'utf8').trim().split(/\s+/)[0].toLowerCase()
      const actual = await sha256File(file)
      if (expected !== actual) throw new Error(`checksum mismatch for ${pkg.name}: expected ${expected.slice(0, 12)}…, got ${actual.slice(0, 12)}…`)
      log(`sha256 verified ${actual.slice(0, 12)}…`)
    }

    // 3. extract into a partial directory, then validate
    setPhase('installing')
    mkdirSync(P.releases, { recursive: true })
    const partial = join(P.releases, `${name}.partial-${process.pid}`)
    rmSync(partial, { recursive: true, force: true })
    mkdirSync(partial, { recursive: true })
    const members = execFileSync('tar', ['-tzf', file]).toString().split('\n').filter(Boolean)
    const bad = members.find((m) => m.startsWith('/') || m.split('/').includes('..'))
    if (bad) throw new Error(`refusing archive with unsafe path: ${bad}`)
    execFileSync('tar', ['-xzf', file, '-C', partial])
    const vj = readJSON(join(partial, 'version.json'), null)
    if (!existsSync(join(partial, 'index.html'))) throw new Error('archive has no index.html')
    if (!vj || vj.version !== rel.version) throw new Error(`archive version.json says ${vj?.version || 'nothing'}, release is ${rel.version}`)
    const dest = join(P.releases, name)
    if (existsSync(dest)) rmSync(dest, { recursive: true, force: true })
    renameSync(partial, dest)

    // 4. switch + record + prune
    switchTo(name)
    const state = loadState()
    state.history = [...(state.history || []), { version: name, from: cur, at: new Date().toISOString(), build: vj.build, commit: vj.commit }].slice(-20)
    saveState(state)
    prune(state)
    setPhase('done', { finishedAt: new Date().toISOString(), updateAvailable: false })
    log(`installed ${name}${cur ? ` (was ${cur})` : ''}`)
    return { changed: true, version: name, from: cur }
  } catch (e) {
    setPhase('error', { error: e.message, finishedAt: new Date().toISOString() })
    throw e
  } finally {
    rmSync(work, { recursive: true, force: true })
    try { for (const n of readdirSync(P.releases)) if (n.includes(`.partial-${process.pid}`)) rmSync(join(P.releases, n), { recursive: true, force: true }) } catch { /* none */ }
    unlock()
  }
}

function rollback(to = null) {
  const unlock = takeLock()
  try {
    const cur = deployed().version
    const state = loadState()
    const installed = existsSync(P.releases) ? readdirSync(P.releases).filter((n) => !n.includes('.partial') && existsSync(join(P.releases, n, 'index.html'))) : []
    const target = to || [...(state.history || [])].reverse().map((h) => h.from).find((v) => v && v !== cur && installed.includes(v)) ||
      installed.filter((v) => v !== cur).sort((a, b) => compare(b, a))[0]
    if (!target) throw new Error('no earlier release is installed')
    switchTo(target)
    state.history = [...(state.history || []), { version: target, from: cur, at: new Date().toISOString(), rollback: true }].slice(-20)
    saveState(state)
    log(`rolled back ${cur} → ${target}`)
    return { version: target, from: cur }
  } finally { unlock() }
}

function snapshot() {
  const state = loadState()
  return {
    ok: true,
    updater: UPDATER_VERSION,
    repo: CFG.repo,
    channel: channelOf(),
    deployed: deployed(),
    auto: CFG.auto,
    auth: CFG.updaterToken ? 'token' : 'none',
    intervalMinutes: CFG.intervalMinutes,
    ...status,
    progress: status.total ? Math.min(1, status.received / status.total) : null,
    history: (state.history || []).slice(-5).reverse()
  }
}

/* ---------------- CI packaging ---------------- */
function packageRelease() {
  const dist = resolve(String(flag('dist', 'dist')))
  const outDir = resolve(String(flag('out', 'release')))
  const info = readJSON(join(dist, 'version.json'))
  if (!info?.version) throw new Error(`${dist}/version.json missing; run the build first`)
  if (info.dirty) log('warning: the build is marked dirty (uncommitted changes)')
  mkdirSync(outDir, { recursive: true })
  const asset = fill(CFG.asset, { id: info.id || 'app', version: info.version, app: info.app || 'App', channel: info.channel })
  const archive = join(outDir, asset)
  execFileSync('tar', ['-czf', archive, '-C', dist, '.'])
  const hash = createHash('sha256').update(readFileSync(archive)).digest('hex')
  writeFileSync(`${archive}.sha256`, `${hash}  ${asset}\n`)

  // Release notes: this commit's message + every commit since the previous release on the same channel.
  const prev = git(['describe', '--tags', '--abbrev=0', '--match', `v*-${info.channel}`, 'HEAD^'])
  const head = git(['log', '-1', '--pretty=%B']).trim()
  const changes = git(['log', '--no-merges', '--pretty=- %s (%h)', '-n', '60', ...(prev ? [`${prev}..HEAD`] : [])])
  const notes = [
    head,
    changes && changes.split('\n').length > 1 ? `\n### Changes${prev ? ` since ${prev}` : ''}\n\n${changes}` : '',
    `\n---\nBuild \`${info.build}\` · commit \`${info.commit || 'n/a'}\` · channel **${info.channel}** · built ${info.builtAt}`,
    `\nInstall on a server: \`node scripts/updater.mjs apply --root /srv/quantum\` (or let the running updater pick it up).`
  ].filter(Boolean).join('\n')
  writeFileSync(join(outDir, 'notes.md'), notes + '\n')

  const outputs = {
    version: info.version, tag: info.version, channel: info.channel, prerelease: String(info.channel !== 'stable'),
    title: `${info.app || 'App'} ${info.version}`, asset: archive, checksum: `${archive}.sha256`, notes: join(outDir, 'notes.md'), sha256: hash
  }
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(outputs).map(([k, v]) => `${k}=${v}`).join('\n') + '\n')
  log(`packaged ${asset} (${fmtBytes(statSync(archive).size)}) sha256 ${hash.slice(0, 12)}…`)
  console.log(JSON.stringify(outputs, null, 2))
}

/* ---------------- HTTP API ---------------- */
function serve() {
  const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)) }
  let lastManualCheck = 0
  const authed = (req) => !CFG.updaterToken || req.headers.authorization === `Bearer ${CFG.updaterToken}`
  const readBody = (req) => new Promise((res) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 4096) req.destroy() }); req.on('end', () => { try { res(b ? JSON.parse(b) : {}) } catch { res({}) } }) })

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    // works both behind a proxy that keeps the prefix (/api/update/status) and one that strips it (/status)
    const path = url.pathname.startsWith(CFG.endpoint) ? url.pathname.slice(CFG.endpoint.length) || '/' : url.pathname
    try {
      if (req.method === 'GET' && (path === '/status' || path === '/')) return json(res, 200, snapshot())
      if (req.method === 'GET' && path === '/healthz') return json(res, 200, { ok: true })
      if (req.method !== 'POST') return json(res, 404, { ok: false, error: 'not found' })
      if (!authed(req)) return json(res, 401, { ok: false, error: 'updater token required' })
      if (path === '/check') {
        if (Date.now() - lastManualCheck > 30_000) { lastManualCheck = Date.now(); await check() }
        return json(res, 200, snapshot())
      }
      if (path === '/apply') {
        const body = await readBody(req)
        if (['downloading', 'verifying', 'installing', 'checking'].includes(status.phase)) return json(res, 202, snapshot())
        // The app may only ask for the newest release of this channel: it can't pick old or arbitrary versions.
        await check()
        if (!status.latest) return json(res, 409, { ...snapshot(), ok: false, error: status.checkError || 'no release available' })
        if (body.version && body.version !== status.latest.version) return json(res, 409, { ...snapshot(), ok: false, error: `newest release is ${status.latest.version}, not ${body.version}` })
        if (!status.updateAvailable) return json(res, 200, { ...snapshot(), phase: 'done' })
        apply().catch((e) => log(`update failed: ${e.message}`))
        return json(res, 202, snapshot())
      }
      return json(res, 404, { ok: false, error: 'not found' })
    } catch (e) {
      return json(res, 500, { ok: false, error: e.message })
    }
  })
  server.listen(CFG.port, CFG.host, () => {
    log(`listening on http://${CFG.host}:${CFG.port}${CFG.endpoint} · repo ${CFG.repo} · channel ${channelOf()} · root ${CFG.root}${CFG.auto ? ' · auto-install ON' : ''}${CFG.updaterToken ? ' · token required for POST' : ''}`)
    log(`deployed: ${deployed().version || 'nothing yet'}`)
  })
  const tick = async () => {
    await check()
    if (status.checkError) log(`check failed: ${status.checkError}`)
    else if (status.updateAvailable) {
      log(`new release ${status.latest.version} (deployed ${deployed().version || 'none'})`)
      if (CFG.auto) await apply().catch((e) => log(`auto-update failed: ${e.message}`))
    }
  }
  tick()
  setInterval(tick, Math.max(1, CFG.intervalMinutes) * 60_000).unref?.()
  const stop = () => { log('stopping'); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref() }
  process.on('SIGTERM', stop); process.on('SIGINT', stop)
}

/* ---------------- CLI ---------------- */
const asJSON = !!flag('json', false)
const out = (obj, text) => console.log(asJSON ? JSON.stringify(obj, null, 2) : text)
try {
  switch (cmd) {
    case 'package': packageRelease(); break
    case 'status': { const s = snapshot(); out(s, `deployed  ${s.deployed.version || 'nothing'}${s.deployed.target ? ` → ${s.deployed.target}` : ''}\nroot      ${CFG.root}\nrepo      ${CFG.repo || '(none)'}  channel ${s.channel}\nhistory   ${s.history.map((h) => `${h.version}${h.rollback ? ' (rollback)' : ''} at ${h.at}`).join('\n          ') || 'none'}`); break }
    case 'check': {
      await check()
      const s = snapshot()
      if (s.checkError) { out(s, `check failed: ${s.checkError}`); process.exitCode = 1; break }
      out(s, s.latest ? `${s.updateAvailable ? 'UPDATE AVAILABLE' : 'up to date'}: deployed ${s.deployed.version || 'nothing'}, latest ${s.channel} release ${s.latest.version} (${s.latest.publishedAt})` : `no ${s.channel} release published in ${CFG.repo}`)
      if (s.updateAvailable) process.exitCode = 10 // scripts can test for "update available"
      break
    }
    case 'apply': { const r = await apply({ version: flag('version', null) || null, force: !!flag('force', false) }); out(r, r.changed ? `installed ${r.version}` : `up to date (${r.version})`); break }
    case 'rollback': { const r = rollback(flag('to', null) || null); out(r, `now serving ${r.version} (was ${r.from})`); break }
    case 'serve': serve(); break
    default:
      console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('/*  ')).map((l) => l.replace(/^\/\*  ?|\*\/$/g, '').trimEnd()).join('\n'))
  }
} catch (e) {
  console.error(`updater: ${e.message}`)
  process.exitCode = 1
}
