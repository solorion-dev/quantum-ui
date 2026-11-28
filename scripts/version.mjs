#!/usr/bin/env node
/* ------------------------------------------------------------------ */
/*  Quantum Versioning & Build Standard CLI                              */
/*                                                                      */
/*    node scripts/version.mjs [info] [--json]  version, build, combined,*/
/*                                              docker tag               */
/*    node scripts/version.mjs stamp [--dry-run] stamp the next version  */
/*                                              now                      */
/*    node scripts/version.mjs stamp --hook     run by .githooks/        */
/*                                              pre-commit                */
/*    node scripts/version.mjs env [--ps|--dotenv]  QUANTUM_VERSION /    */
/*                                              _BUILD / _FULL_VER /     */
/*                                              _IMAGE_TAG                */
/*    node scripts/version.mjs tag              git tag HEAD with the    */
/*                                              combined string          */
/*    node scripts/version.mjs install-hooks    (npm "prepare" runs this)*/
/*    node scripts/version.mjs init <app-dir>   add versioning to another*/
/*                                              app                      */
/*    node scripts/version.mjs bump <major|minor|patch|x.y.z>            */
/*                                              (semver scheme only:     */
/*                                              shared libraries)        */
/* ------------------------------------------------------------------ */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, chmodSync, appendFileSync } from 'node:fs'
import { join, relative, resolve, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { git, loadConfig, resolveBuildInfo, stampApp, findApps, appsTouched, parseSemver, formatSemver, parseCalVer } from './versioning.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const APP_DIR = resolve(HERE, '..')
const [cmd = 'info', ...rest] = process.argv.slice(2)
const flags = new Set(rest.filter((a) => a.startsWith('--')))
const positional = rest.filter((a) => !a.startsWith('--'))
const tty = process.stdout.isTTY
const c = { dim: (s) => (tty ? `\x1b[2m${s}\x1b[0m` : s), ok: (s) => (tty ? `\x1b[32m${s}\x1b[0m` : s), b: (s) => (tty ? `\x1b[1m${s}\x1b[0m` : s) }
const die = (msg) => { console.error(`versioning: ${msg}`); process.exit(1) }

const commands = {
  info() {
    const i = resolveBuildInfo(APP_DIR)
    if (flags.has('--json')) return console.log(JSON.stringify(i, null, 2))
    console.log(`
  ${c.b(i.app)}  ${i.version}${i.provisional ? c.dim('  (provisional, not committed yet)') : ''}
  ${c.dim('build   ')} ${i.build}
  ${c.dim('full    ')} ${i.full}
  ${c.dim('docker  ')} ${i.imageTag}
  ${c.dim('channel ')} ${i.channel}${i.branch ? c.dim(`  (branch ${i.branch})`) : ''}
  ${c.dim('hook    ')} ${hookStatus()}
`)
  },

  stamp() {
    const top = git(['rev-parse', '--show-toplevel'], APP_DIR)
    const postMerge = flags.has('--post-merge')
    const hook = flags.has('--hook') || postMerge
    const dry = flags.has('--dry-run')
    if (!top) { if (hook) return; die('not inside a git repository') }
    if (hook) {
      if (process.env.SKIP_VERSION || process.env.VERSION_SKIP) return
      if (inProgressOperation(top)) return // rebase / cherry-pick / revert keep their stamps (merges are stamped)
      if (isAmend()) return // amending keeps the stamp of the commit being amended
    }
    if (postMerge && (git(['rev-list', '--parents', '-n', '1', 'HEAD'], top) || '').split(' ').length < 3) return // fast-forward: nothing new to stamp
    const staged = (postMerge ? git(['diff', '--name-only', 'HEAD^1', 'HEAD'], top) : git(['diff', '--cached', '--name-only'], top) || '').split('\n').filter(Boolean)
    if (hook && !staged.length) return
    const targets = hook ? appsTouched(findApps(top), staged) : flags.has('--all') ? findApps(top) : [relative(top, APP_DIR) || '.']
    let stamped = 0
    for (const app of targets) {
      const r = stampApp(top, app, { write: !dry })
      if (!r) continue
      if (!dry) execFileSync('git', ['add', '--', ...r.files], { cwd: top, stdio: 'ignore' })
      stamped++
      console.log(`${c.ok('✓')} ${r.app}${r.dir !== '.' ? c.dim(` (${r.dir})`) : ''}  ${r.version}${c.dim(`  ${r.branch || 'no branch'} → ${r.channel}`)}${r.manual ? c.dim('  (manual bump kept)') : ''}${dry ? c.dim('  [dry run]') : ''}`)
    }
    if (postMerge && stamped && !dry) restampMergeCommit(top)
  },

  env() {
    const i = resolveBuildInfo(APP_DIR)
    const vars = { QUANTUM_VERSION: i.version, QUANTUM_BUILD: i.build, QUANTUM_FULL_VER: i.full, QUANTUM_IMAGE_TAG: i.imageTag }
    const out = Object.entries(vars).map(([k, v]) =>
      flags.has('--ps') ? `$env:${k} = "${v}"` : flags.has('--dotenv') ? `${k}=${v}` : `export ${k}="${v}"`)
    console.log(out.join('\n'))
  },

  tag() {
    const i = resolveBuildInfo(APP_DIR)
    if (!i.commit) die('nothing to tag: not a git checkout')
    if (i.dirty) die(`working tree has uncommitted changes (${i.build}); commit first`)
    if (git(['tag', '-l', i.full], APP_DIR)) return console.log(c.dim(`tag ${i.full} already exists`))
    execFileSync('git', ['tag', '-a', i.full, '-m', `${i.app} ${i.version} (build ${i.build})`], { cwd: APP_DIR, stdio: 'inherit' })
    console.log(`${c.ok('✓')} tagged ${i.full}  ${c.dim('push with: git push origin --tags')}`)
  },

  /** git merge driver for version.json: keep the newer stamp instead of conflicting (configured by install-hooks). */
  'merge-driver'() {
    const [, ours, theirs] = positional // %O %A %B
    const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
    const a = read(ours), b = read(theirs)
    const key = (s) => { const p = parseCalVer(s?.version); return p ? `${p.date}.${String(p.n).padStart(6, '0')}` : String(s?.version || '') }
    const winner = !a ? b : !b ? a : key(b) > key(a) ? b : a
    if (winner) writeFileSync(ours, JSON.stringify(winner, null, 2) + '\n')
  },

  'install-hooks'() {
    const top = git(['rev-parse', '--show-toplevel'], APP_DIR)
    if (!top) return console.log(c.dim('versioning: not a git repository yet; run `git init && npm run prepare` to stamp versions on commit'))
    ensureGitignore(APP_DIR)
    const hooksRel = relative(top, join(APP_DIR, '.githooks')) || '.githooks'
    const current = git(['config', '--get', 'core.hooksPath'], top)
    if (current && current !== hooksRel) {
      const existing = join(top, current, 'pre-commit')
      installMergeDriver(top)
      if (existsSync(existing) && readFileSync(existing, 'utf8').includes('version.mjs')) return console.log(c.dim(`versioning: hooks already handled by ${current}`))
      return console.log(`versioning: core.hooksPath is "${current}" (husky, lefthook, or another app). Add this line to its pre-commit hook:\n  node "${relative(top, join(APP_DIR, 'scripts/version.mjs'))}" stamp --hook`)
    }
    for (const h of ['pre-commit', 'post-merge']) { try { chmodSync(join(APP_DIR, '.githooks', h), 0o755) } catch {} }
    git(['config', 'core.hooksPath', hooksRel], top)
    installMergeDriver(top)
    console.log(`${c.ok('✓')} versioning: commit hook active (${hooksRel}/pre-commit)`)
  },

  bump() {
    if (loadConfig(APP_DIR).scheme !== 'semver') die('this app uses CalVer (vYYYY.MM.DD.N-CHANNEL): versions are generated on commit, nothing to bump. SemVer bumps are for shared libraries ("scheme": "semver").')
    const what = positional[0]
    if (!what) die('usage: version.mjs bump <major|minor|patch|x.y.z[-pre]>')
    const pkgFile = join(APP_DIR, 'package.json')
    const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'))
    const v = parseSemver(pkg.version)
    const next = what === 'major' ? formatSemver({ major: v.major + 1, minor: 0, patch: 0 })
      : what === 'minor' ? formatSemver({ major: v.major, minor: v.minor + 1, patch: 0 })
      : what === 'patch' ? formatSemver({ ...v, patch: v.patch + 1, pre: '' })
      : /^v?\d+\.\d+\.\d+(-[\w.]+)?$/.test(what) ? what.replace(/^v/, '') : die(`can't bump to "${what}"`)
    writeFileSync(pkgFile, readFileSync(pkgFile, 'utf8').replace(/("version"\s*:\s*")[^"]*(")/, `$1${next}$2`))
    console.log(`${c.ok('✓')} ${pkg.name} ${pkg.version} → ${next}`)
  },

  init() {
    const target = positional[0] && resolve(positional[0])
    if (!target || !existsSync(join(target, 'package.json'))) die('usage: version.mjs init <app-dir>  (the folder must contain package.json)')
    const files = ['scripts/versioning.mjs', 'scripts/version.mjs', '.githooks/pre-commit', '.githooks/post-merge', 'src/lib/version.js', 'src/components/system/AppVersion.jsx', 'src/components/system/AppVersion.css', 'scripts/Get-QuantumVersion.ps1']
    for (const f of files) {
      const dest = join(target, f)
      if (existsSync(dest) && !flags.has('--force')) { console.log(c.dim(`· kept ${f} (exists; --force overwrites)`)); continue }
      mkdirSync(dirname(dest), { recursive: true })
      copyFileSync(join(APP_DIR, f), dest)
      console.log(`${c.ok('✓')} ${f}`)
    }
    for (const h of ['pre-commit', 'post-merge']) chmodSync(join(target, '.githooks', h), 0o755)
    if (!existsSync(join(target, 'version.config.json'))) {
      const cfg = JSON.parse(readFileSync(join(APP_DIR, 'version.config.json'), 'utf8'))
      cfg.channels.urls = {}
      if (flags.has('--semver')) cfg.scheme = 'semver'
      writeFileSync(join(target, 'version.config.json'), JSON.stringify(cfg, null, 2) + '\n')
      console.log(`${c.ok('✓')} version.config.json${flags.has('--semver') ? ' (semver: shared library)' : ''}`)
    }
    const pkgFile = join(target, 'package.json')
    const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'))
    pkg.scripts = { ...pkg.scripts, ...SCRIPTS, prepare: mergePrepare(pkg.scripts?.prepare) }
    writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n')
    console.log(`${c.ok('✓')} package.json scripts (prepare, version:*)`)
    ensureGitignore(target)
    syncReadmeSection(target)
    const viteFile = ['vite.config.js', 'vite.config.mjs', 'vite.config.ts'].map((f) => join(target, f)).find(existsSync)
    if (viteFile) {
      let src = readFileSync(viteFile, 'utf8')
      if (src.includes('versionPlugin')) console.log(c.dim(`· ${relative(target, viteFile)} already uses versionPlugin`))
      else if (/plugins\s*:\s*\[/.test(src)) {
        src = `import { versionPlugin } from './scripts/versioning.mjs'\n` + src.replace(/plugins\s*:\s*\[/, (m) => `${m}versionPlugin(), `)
        writeFileSync(viteFile, src)
        console.log(`${c.ok('✓')} ${relative(target, viteFile)}  + versionPlugin()`)
      } else console.log(`! add to ${relative(target, viteFile)}:  import { versionPlugin } from './scripts/versioning.mjs'  ·  plugins: [versionPlugin(), …]`)
    } else console.log('! no vite.config found: add versionPlugin() from scripts/versioning.mjs, or define __APP_BUILD__ yourself')
    try { execFileSync(process.execPath, [join(target, 'scripts/version.mjs'), 'install-hooks'], { stdio: 'inherit' }) } catch {}
    console.log(`\n  Use it:  import { AppVersion } from './components/system/AppVersion'\n           <AppVersion />  ·  <AppVersion variant="badge" />  ·  <AppVersion variant="details" />\n`)
  }
}

/** Copy the "Versioning" section (between the quantum-versioning markers) of this app's README into <target>/README.md:
 *  replaces an older copy, or appends it. The rules then live in the primary README of every app that uses them. */
const README_SECTION = /<!-- quantum-versioning:start[\s\S]*?<!-- quantum-versioning:end -->/
function syncReadmeSection(target) {
  const src = (() => { try { return readFileSync(join(APP_DIR, 'README.md'), 'utf8').match(README_SECTION)?.[0] } catch { return null } })()
  if (!src) return console.log(c.dim('· README section not found in the source app; skipped'))
  const file = join(target, 'README.md')
  const body = existsSync(file) ? readFileSync(file, 'utf8') : `# ${JSON.parse(readFileSync(join(target, 'package.json'), 'utf8')).name || basename(target)}\n`
  const next = README_SECTION.test(body) ? body.replace(README_SECTION, () => src) : `${body.replace(/\s*$/, '')}\n\n${src}\n`
  writeFileSync(file, next)
  console.log(`${c.ok('✓')} README.md  ${README_SECTION.test(body) ? 'Versioning section updated' : '+ Versioning section (rules and instructions)'}`)
}

const SCRIPTS = {
  'version:info': 'node scripts/version.mjs',
  'version:stamp': 'node scripts/version.mjs stamp',
  'version:env': 'node scripts/version.mjs env',
  'version:tag': 'node scripts/version.mjs tag'
}
const HOOK_CMD = 'node scripts/version.mjs install-hooks'
const mergePrepare = (p) => (!p ? HOOK_CMD : p.includes('version.mjs') ? p : `${p} && ${HOOK_CMD}`)

/** Replace the merge commit at HEAD with one whose tree includes the new stamp (same parents, author, message).
 *  `git commit --amend` is refused while post-merge runs, so this uses plumbing. */
function restampMergeCommit(top) {
  const run = (args, env = {}) => execFileSync('git', args, { cwd: top, env: { ...process.env, ...env } }).toString().trim()
  const old = run(['rev-parse', 'HEAD'])
  const parents = run(['rev-list', '--parents', '-n', '1', 'HEAD']).split(' ').slice(1)
  const [an, ae, ad] = run(['log', '-1', '--format=%an%x00%ae%x00%aI']).split('\0')
  const message = run(['log', '-1', '--format=%B'])
  const tree = run(['write-tree'])
  const next = run(['commit-tree', tree, ...parents.flatMap((p) => ['-p', p]), '-m', message], { GIT_AUTHOR_NAME: an, GIT_AUTHOR_EMAIL: ae, GIT_AUTHOR_DATE: ad })
  run(['update-ref', '-m', 'versioning: stamp merge commit', 'HEAD', next, old])
}

function installMergeDriver(top) {
  const script = relative(top, join(APP_DIR, 'scripts/version.mjs'))
  git(['config', 'merge.quantum-version.name', 'Quantum version.json (keep newest stamp)'], top)
  git(['config', 'merge.quantum-version.driver', `node "${script}" merge-driver %O %A %B`], top)
  const attrs = join(APP_DIR, '.gitattributes')
  const body = existsSync(attrs) ? readFileSync(attrs, 'utf8') : ''
  if (!/^version\.json\s+merge=quantum-version/m.test(body)) appendFileSync(attrs, `${body && !body.endsWith('\n') ? '\n' : ''}version.json merge=quantum-version\n`)
}

function ensureGitignore(dir) {
  const f = join(dir, '.gitignore')
  const body = existsSync(f) ? readFileSync(f, 'utf8') : ''
  if (!/^\.version-state$/m.test(body)) appendFileSync(f, `${body && !body.endsWith('\n') ? '\n' : ''}.version-state\n`)
}

function hookStatus() {
  const top = git(['rev-parse', '--show-toplevel'], APP_DIR)
  if (!top) return 'inactive: not a git repository'
  const expected = relative(top, join(APP_DIR, '.githooks')) || '.githooks'
  return git(['config', '--get', 'core.hooksPath'], top) === expected ? `active (${expected}/pre-commit)` : 'inactive: run `npm run prepare`'
}

function inProgressOperation(top) {
  const gitDir = resolve(top, git(['rev-parse', '--git-dir'], top) || '.git')
  return ['rebase-merge', 'rebase-apply', 'CHERRY_PICK_HEAD', 'REVERT_HEAD'].some((f) => existsSync(join(gitDir, f)))
}

/** Best effort: is the `git commit` that runs this hook an --amend? Looks at the nearest ancestor git process only. */
function isAmend() {
  if (process.env.GIT_AMEND) return true
  let pid = process.ppid
  for (let i = 0; i < 5 && pid > 1; i++) {
    let argv = [], ppid = 0
    try {
      if (existsSync(`/proc/${pid}/cmdline`)) {
        argv = readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0').filter(Boolean)
        ppid = Number(readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' ')[1])
      } else {
        argv = execFileSync('ps', ['-o', 'args=', '-p', String(pid)]).toString().trim().split(/\s+/)
        ppid = Number(execFileSync('ps', ['-o', 'ppid=', '-p', String(pid)]).toString().trim())
      }
    } catch { return false }
    if (/(^|[\\/])git(\.exe)?$/.test(argv[0] || '')) return argv.includes('commit') && argv.includes('--amend')
    pid = ppid
  }
  return false
}

if (!commands[cmd]) die(`unknown command "${cmd}". Commands: ${Object.keys(commands).join(', ')}`)
commands[cmd]()
