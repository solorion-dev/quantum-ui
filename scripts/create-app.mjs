#!/usr/bin/env node
/* ------------------------------------------------------------------ */
/*  create-app — scaffold a new app from this template.                 */
/*                                                                     */
/*  npm run create-app -- ../nova --name "Nova" --modules chat,tasks      */
/*  npm run create-app -- ../site --name "Helios" --minimal --pages p.json */
/*                                                                     */
/*  Run with --help for every option.                                   */
/* ------------------------------------------------------------------ */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join, relative, resolve, basename } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { normalizeDoc } from '../src/creator/tree.js'
import { generateJSX, componentName } from '../src/creator/codegen.js'
import { TEMPLATES } from '../src/creator/templates.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP = new Set(['node_modules', 'dist', '.git', '.vite', '.cache', 'coverage', 'Unselected files', 'version.json', '.version-state'])

/* ---------------- args ---------------- */
const HELP = `
create-app — scaffold a new app from the Quantum UI template

Usage
  npm run create-app -- <directory> [options]

Identity
  --name <App>          App name (default: from directory)          e.g. "Nova"
  --org <Org>           Organization (default: Solorion)
  --host <Host>         Host machine label (default: Tritium)
  --id <id>             Storage/manifest id (default: slug of name)
  --tagline <text>      Short tagline
  --description <text>  PWA manifest description
  --theme <#hex>        PWA theme color (default: #141414)

Modules & features
  --modules <a,b,c>     Keep only these workspace modules (overview is always kept).
                        Available: ${'{MODULES}'}
  --minimal             Same as --modules overview --no-kit --no-website --no-demo
  --no-kit              Drop the /kit component pages
  --no-website          Drop the marketing site at / (redirects to the app)
  --no-creator          Drop the Frontend Creator
  --no-demo             Turn off demo data defaults (server.demoMode stays user-toggleable)
  --prune-files         Delete page files of removed modules (only when nothing else imports them)

Pages
  --pages <file.json>   Creator bundle (Creator → Export → "Export bundle for create-app")
                        or a single page JSON. Each page becomes src/pages/app/<Name>.jsx
                        plus a nav entry.
  --template <ids>      Add pages from built-in templates: ${TEMPLATES.map((t) => t.id).join(', ')}

Versioning (Quantum Versioning & Build Standard)
  --no-git              Don't run git init or install the commit hook. Each commit stamps
                        vYYYY.MM.DD.N-CHANNEL; run \`npm run prepare\` after \`git init\`.
  --semver              Use SemVer instead (for shared libraries / SDKs, per the standard)

Other
  --force               Write into a non-empty directory
  --dry-run             Print what would happen without writing
  -h, --help            Show this help
`

function parseArgs(argv) {
  const a = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i]
    if (k === '-h' || k === '--help') a.help = true
    else if (k.startsWith('--no-')) a[k.slice(5)] = false
    else if (k.startsWith('--')) {
      const key = k.slice(2)
      const next = argv[i + 1]
      if (next === undefined || next.startsWith('--')) a[key] = true
      else { a[key] = next; i++ }
    } else a._.push(k)
  }
  return a
}

const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app'
const titleCase = (s) => String(s).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const log = (...m) => console.log(' ', ...m)
const die = (m) => { console.error(`\n  ✖ ${m}\n`); process.exit(1) }

/* ---------------- read template modules ---------------- */
const configPath = join(ROOT, 'src/app.config.js')
const configSrc = readFileSync(configPath, 'utf8')
const START = '// @modules-start', END = '// @modules-end'
if (!configSrc.includes(START) || !configSrc.includes(END)) die('src/app.config.js is missing the @modules-start / @modules-end markers')
const moduleBlock = configSrc.slice(configSrc.indexOf(START) + START.length, configSrc.indexOf(END))
const moduleLines = moduleBlock.split('\n').filter((l) => /\{\s*id:\s*'/.test(l))
const moduleId = (line) => line.match(/id:\s*'([^']+)'/)?.[1]
const moduleFile = (line) => line.match(/import\('\.\/(pages\/[^']+)'\)/)?.[1]
const ALL_MODULES = moduleLines.map(moduleId)

/* ---------------- main ---------------- */
const args = parseArgs(process.argv.slice(2))
if (args.help || !args._[0]) { console.log(HELP.replace('{MODULES}', ALL_MODULES.join(', '))); process.exit(args.help ? 0 : 1) }

const target = resolve(process.cwd(), args._[0])
if (target === ROOT || target.startsWith(ROOT + '/src')) die('Target must be outside the template')
const name = typeof args.name === 'string' ? args.name : titleCase(basename(target))
const id = typeof args.id === 'string' ? slugify(args.id) : slugify(name)
const dry = !!args['dry-run']

if (args.minimal) {
  args.modules ??= 'overview'
  args.kit ??= false
  args.website ??= false
  args.demo ??= false
}

let keep = ALL_MODULES
if (typeof args.modules === 'string') {
  const wanted = args.modules.split(',').map((s) => s.trim()).filter(Boolean)
  const unknown = wanted.filter((m) => !ALL_MODULES.includes(m))
  if (unknown.length) die(`Unknown module(s): ${unknown.join(', ')}. Available: ${ALL_MODULES.join(', ')}`)
  keep = ALL_MODULES.filter((m) => m === 'overview' || wanted.includes(m))
}
if (args.creator === false) keep = keep.filter((m) => m !== 'creator')

/* pages from bundle / templates */
const pages = []
if (typeof args.pages === 'string') {
  const file = resolve(process.cwd(), args.pages)
  if (!existsSync(file)) die(`Pages file not found: ${file}`)
  let json
  try { json = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { die(`Could not parse ${file}: ${e.message}`) }
  const list = json.kind === 'quantum-creator-bundle' ? json.pages : [{ name: json.name, doc: json }]
  for (const p of list) {
    try { pages.push(normalizeDoc(p.doc, p.name || 'Page')) } catch (e) { console.warn(`  ! Skipped “${p.name}”: ${e.message}`) }
  }
}
if (typeof args.template === 'string') {
  for (const tid of args.template.split(',').map((s) => s.trim())) {
    const t = TEMPLATES.find((x) => x.id === tid)
    if (!t) die(`Unknown template “${tid}”. Available: ${TEMPLATES.map((x) => x.id).join(', ')}`)
    pages.push(t.build())
  }
}

console.log(`\n  Creating ${name} → ${relative(process.cwd(), target) || '.'}${dry ? '  (dry run)' : ''}\n`)

if (existsSync(target) && readdirSync(target).length && !args.force) die(`${target} is not empty (use --force to write anyway)`)

/* 1. copy */
if (!dry) {
  mkdirSync(target, { recursive: true })
  cpSync(ROOT, target, {
    recursive: true,
    filter: (src) => {
      const rel = relative(ROOT, src)
      if (!rel) return true
      const top = rel.split('/')[0]
      return !SKIP.has(top) && !rel.split('/').some((seg) => seg === 'node_modules')
    }
  })
}
log('✓ copied template')

/* 2. app.json */
const appJsonPath = join(target, 'src/app.json')
const appJson = JSON.parse(readFileSync(join(ROOT, 'src/app.json'), 'utf8'))
appJson.id = id
appJson.brand = {
  ...appJson.brand,
  app: name,
  org: typeof args.org === 'string' ? args.org : appJson.brand.org,
  host: typeof args.host === 'string' ? args.host : appJson.brand.host,
  tagline: typeof args.tagline === 'string' ? args.tagline : appJson.brand.tagline
}
appJson.manifest = {
  ...appJson.manifest,
  description: typeof args.description === 'string' ? args.description : `${name} — built on the ${appJson.brand.org} UI template.`,
  themeColor: typeof args.theme === 'string' ? args.theme : appJson.manifest.themeColor
}
appJson.features = {
  ...appJson.features,
  kit: args.kit !== false,
  website: args.website !== false,
  creator: keep.includes('creator'),
  demoData: args.demo !== false
}
if (!dry) writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n')
log(`✓ src/app.json  id=${id}  features: ${Object.entries(appJson.features).filter(([, v]) => v).map(([k]) => k).join(', ')}`)

/* 3. modules + generated pages */
const used = new Set()
const pageLines = pages.map((doc) => {
  let comp = componentName(doc.name)
  while (used.has(comp) || moduleLines.some((l) => moduleFile(l)?.endsWith(`/${comp}`))) comp += '2'
  used.add(comp)
  let pid = slugify(doc.name)
  while (ALL_MODULES.includes(pid)) pid += '-page'
  const file = `src/pages/app/${comp}.jsx`
  if (!dry) writeFileSync(join(target, file), generateJSX(doc, { importBase: '../../components/ui' }))
  log(`✓ ${file}  ←  “${doc.name}”`)
  return `  { id: '${pid}', path: '/app/${pid}', label: ${JSON.stringify(doc.name)}, icon: LayoutTemplate, section: 'workspace', permission: 'app:view', load: () => import('./pages/app/${comp}') },`
})
// de-duplicate generated ids (rare)
const seen = new Set()
const finalPageLines = pageLines.map((l) => { let pid = moduleId(l); while (seen.has(pid)) pid += '-2'; seen.add(pid); return l.replace(/id: '[^']+', path: '\/app\/[^']+'/, `id: '${pid}', path: '/app/${pid}'`) })

const kept = moduleLines.filter((l) => keep.includes(moduleId(l)))
const newBlock = `\n${[...kept, ...finalPageLines].join('\n')}\n  `
const newConfig = configSrc.slice(0, configSrc.indexOf(START) + START.length) + newBlock + configSrc.slice(configSrc.indexOf(END))
if (!dry) writeFileSync(join(target, 'src/app.config.js'), newConfig)
const dropped = ALL_MODULES.filter((m) => !keep.includes(m))
log(`✓ modules: ${[...keep, ...finalPageLines.map(moduleId)].join(', ')}${dropped.length ? `   (removed: ${dropped.join(', ')})` : ''}`)

/* 4. optional pruning of unused page files */
if (args['prune-files'] && dropped.length && !dry) {
  const srcFiles = []
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.(jsx?|mjs)$/.test(e.name) && srcFiles.push(join(d, e.name))))
  walk(join(target, 'src'))
  for (const line of moduleLines.filter((l) => dropped.includes(moduleId(l)))) {
    const rel = moduleFile(line)
    if (!rel) continue
    const base = basename(rel)
    const file = [`${rel}.jsx`, `${rel}.js`].map((f) => join(target, 'src', f)).find(existsSync)
    if (!file) continue
    const importRe = new RegExp('/' + base + '(\\.jsx?)?[\'"]')
    const referenced = srcFiles.some((f) => f !== file && existsSync(f) && importRe.test(readFileSync(f, 'utf8')))
    if (referenced) { log(`· kept src/${rel} (still imported elsewhere)`); continue }
    rmSync(file)
    log(`✓ deleted src/${rel}`)
  }
  if (!keep.includes('creator')) log('· Creator source in src/creator stays (it is small and tree-shaken when unused)')
}

/* 5. package.json */
const pkgPath = join(target, 'package.json')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
pkg.name = slugify(name)
pkg.version = args.semver ? '0.1.0' : '0.0.0-calver'
pkg.description = appJson.manifest.description
if (!dry) writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
log(`✓ package.json  name=${pkg.name}`)

/* 5b. versioning: fresh history, its own counter */
if (!dry && args.semver) {
  const cfgPath = join(target, 'version.config.json')
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'))
  cfg.scheme = 'semver'
  writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n')
}
if (!dry) {
  const cfgPath = join(target, 'version.config.json')
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'))
  cfg.channels.urls = {}
  writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n')
}
let gitReady = false
if (!dry && args.git !== false) {
  const insideRepo = (() => { try { execFileSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: target, stdio: 'ignore' }); return true } catch { return false } })()
  try {
    if (!insideRepo) execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: target, stdio: 'ignore' })
    execFileSync(process.execPath, ['scripts/version.mjs', 'install-hooks'], { cwd: target, stdio: 'ignore' })
    gitReady = true
    log(`✓ versioning: ${insideRepo ? 'inside an existing repo' : 'git init (main)'} + commit hook. The first commit becomes v<today>.1-stable`)
  } catch { log('· git not available: run `git init && npm run prepare` later to enable automatic versions') }
} else log('· versioning: run `git init && npm run prepare` to stamp versions on commit')

/* 6. README stub */
if (!dry) {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8')
  writeFileSync(join(target, 'README.md'), `# ${name}\n\n${appJson.manifest.description}\n\nScaffolded from the ${appJson.brand.org} Quantum UI template on ${new Date().toISOString().slice(0, 10)}.\nEdit \`src/app.json\` (identity, features) and \`src/app.config.js\` (modules, nav) to shape the app.\n\n---\n\n${readme.replace(/^# .*\n/, '## Template guide\n')}`)
}
log('✓ README.md')

console.log(`
  Done. Next:

    cd ${relative(process.cwd(), target) || '.'}
    npm install
    npm run dev
${gitReady ? `    git add -A && git commit -m "Scaffold ${name}"    # → first version, v<today>.1
` : ''}
  Storage keys are namespaced as "${id}.*", so ${name} and Quantum can run side by side.
`)
