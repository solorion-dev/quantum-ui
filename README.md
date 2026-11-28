# Quantum UI — Solorion

> **OFFICIAL STANDARD — the Solorion server UI kit/template.** As of **November 28, 2026**, by Scotty's direct order, this kit is the universal theme and template standard for **all** Solorion server apps and surfaces: everything server-side builds on this kit and its theme, unless a side app intentionally doesn't use the theme. It supersedes all older Solorion/DSECT UI kits, design systems, and templates. *"This is truly Solorion."*

A React PWA template and UI kit for **Quantum**, Solorion's local AI server, which runs on **Tritium**. It is also the starting point for every new Solorion app. It includes auth, data, forms, i18n, notifications and permissions, a visual **Frontend Creator**, and a scaffolder.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build + service worker (dist/)
npm run preview      # serve the build at :4173
npm run create-app -- ../nova --name "Nova"   # scaffold a new app from this template
npm run icons        # regenerate PWA icons (python3 + Pillow)
npm run version:info # current version + build (versions are generated on every git commit)
```

**PWA:** the kit is an installable Progressive Web App out of the box — `vite-plugin-pwa` generates the service worker and web app manifest on `npm run build`, icons live in `public/icons/` (regenerate with `npm run icons`), and `src/lib/pwa.js` handles registration. Serve `dist/` over HTTPS (or localhost) for installability.

**Rules that apply to every change** (details in the linked sections):
1. **Mobile-first.** Design for phones first, then make sure desktop works too. Test every change at both mobile and desktop widths before committing. See [Design & testing rules](#design--testing-rules).
2. **Versions are automatic.** They follow the Quantum Versioning & Build Standard (`vYYYY.MM.DD.N-CHANNEL`, build `HHMM-HASH`). Never type a version by hand, and run `npm install` once per clone so the commit hook is active. See [Versioning](#versioning).
3. **Line icons only, no emojis.** Use colour only through design tokens. See [Design & testing rules](#design--testing-rules).

## What's inside

| Area | Route | Notes |
|---|---|---|
| Marketing site | `/` | Hero, features, FAQ (feature flag `website`) |
| Sign in + 2FA | `/signin` | Demo adapter: any password except `wrong`, then any 6-digit code |
| Overview | `/app` | KPIs, throughput, services, storage, agents |
| Chat | `/app/chat` | Streaming markdown chat. Demo mode or any OpenAI-compatible endpoint |
| Models / Agents / Memory / Tasks | `/app/*` | Grid + table, dialogs, sheets, data table, drag-and-drop kanban |
| Tritium | `/app/tritium` | Live meters, charts, services, disk thresholds (85/90/95%), logs |
| **Frontend Creator** | `/app/creator` | Visual page builder with AI assist. See below |
| Creator preview | `/preview/:id` | Full-page render of a Creator page, outside the shell |
| UI kit | `/kit`, `/kit/:slug` | 70 pages, including the **App infrastructure** section (forms, data, notifications, i18n, access, errors, app version) and the **Motion** section (10 pages) |
| Settings | `/settings?tab=…` | Appearance, Typography, Layout, **Motion**, Brand, Server, **Access**, **Region**, Import/export |

Press **⌘K / Ctrl K** anywhere for the command palette, or **⌘,** for settings.

## One file per app: `src/app.json` + `src/app.config.js`

- **`src/app.json`** holds the identity and the feature flags. It sets the `id`, which namespaces every localStorage key (`<id>.settings`, `<id>.notifications`, `<id>.creator.*`), so several apps can share one origin. It also sets the brand, the PWA manifest (wired into `index.html` and `vite.config.js` at build time), the `home` route and `features {website, kit, creator, i18n, notifications, demoData}`.
- **`src/app.config.js`** defines the modules. Each line between `// @modules-start` and `// @modules-end` is one nav entry plus one lazy route. To add a page, add one line:

```js
{ id: 'reports', path: '/app/reports', label: 'Reports', icon: FileText, section: 'workspace', permission: 'app:view', load: () => import('./pages/app/Reports') },
```

Optional keys are `labelKey` (i18n), `badge`, `end`, `fullBleed` (edge-to-edge, no page padding) and `feature` (hide the module when that feature flag is off).

**Mobile bottom bar.** On phones and small tablets (760px wide or less) the shell shows a bottom tab bar with four destinations plus **More**, which opens the full navigation drawer. The four come from `BOTTOM_NAV` at the end of `app.config.js`; list module ids in order:

```js
export const BOTTOM_NAV = ['overview', 'chat', 'tasks', 'tritium']
```

Modules the user can't access, or whose feature flag is off, are skipped. More is highlighted while the drawer is open and on pages that aren't in the bar. Set `BOTTOM_NAV = []` to turn the bar off. The bar is hidden on full-bleed modules, and pages get bottom padding (including the safe-area inset) so nothing sits under it. The component itself is `<BottomNav>` in the kit (**UI kit → Navigation → Bottom navigation**).

## App infrastructure (`src/lib`)

| Piece | File | What you get |
|---|---|---|
| Auth & sessions | `lib/auth.jsx` | `useAuth()`, `<RequireAuth>`, adapters (`demo`, `http`), MFA, session expiry, "remember me" |
| Permissions | `lib/auth.jsx` | Roles → permissions, `can()`, `<Can perm>`, automatic route guards from `permission:` in app.config, locked nav items |
| Data layer | `lib/api.js`, `lib/query.js` | `createApiClient` (timeouts, retries, `ApiError`, bearer tokens) + TanStack Query hooks with an optimistic-update pattern. A demo "chaos" mode simulates latency and failures |
| Forms | `components/ui/form.jsx` | `useZodForm(schema)`, `<Form>`, `<FormField control="select" …>` for 11 control types, server field errors via `throw { fields }` |
| Errors | `components/system/ErrorBoundary.jsx`, `lib/errors.js` | Every route and the Creator canvas sit inside boundaries. `reportError` uses a pluggable transport |
| Notifications | `lib/notifications.jsx` | `notify()` sends a toast, records it in the bell inbox (persisted) and can raise an optional OS notification, with dedupe keys |
| Auto-updates | `lib/updater.js`, `components/system/UpdatePopup.jsx`, `scripts/updater.mjs` | GitHub Releases → update popup → server-side install with rollback. See [Auto-updates](#auto-updates) |
| i18n | `lib/i18n.jsx`, `locales/` | `t()` with plurals and interpolation, plus `format.*` (number, currency, date, relative time, bytes, lists). Ships en/es/fr/de |

Each piece has a live demo under **UI kit → App infrastructure**.

## Frontend Creator

Drag blocks from the palette onto the canvas, or click a block to add it inside or after the selection. Edit props in the inspector and reorder blocks with drag, Alt+↑/↓ or the layers tree.

- **AI assist** has three modes. *New* generates a whole page, *Edit page* changes the current page, and *Selection* changes only the selected block. With Demo mode off, it uses your Quantum model (Settings → Server): the model receives the block catalog and returns page JSON, which is validated before it's applied. With Demo mode on, an offline planner builds layouts from keywords. Every AI change can be undone.
- **Templates** include Dashboard, Landing, Settings, Sign-in, Contact form and Inventory list.
- **Devices and modes:** the canvas switches between desktop, tablet and mobile widths, and between edit and preview mode. Preview also opens in a new tab and live-updates as you edit.
- **Export** gives you:
  - **React (.jsx).** This is readable code built from this kit's components, not a runtime renderer.
  - **Page JSON.**
  - **A bundle of all pages** for `create-app --pages`.
- **Entrance** (inspector, every block except the page) plays a Quantum Motion preset when the block scrolls into view. Export wraps the block in `<Reveal preset="…">`.
- **Shortcuts:** Del deletes, ⌘D duplicates, Alt+↑/↓ moves, Esc selects the parent, ⌘Z / ⇧⌘Z undo and redo.
- Pages autosave to localStorage. Use the project menu next to the page name to switch, duplicate or delete pages.

To add a new block type, edit three places:
1. `src/creator/catalog.js`: label, icon, props and defaults.
2. `src/creator/render.jsx`: the live renderer.
3. `src/creator/codegen.js`: the JSX emitter.

The page-block CSS (`.cr-page`, `.cr-grid`, `.cr-stack`, `.cr-h*`, `.cr-text`, `.cr-img`) lives in `src/styles/creator.css`, so exported pages render the same way in any app built on this template.

## Starting a new app

```bash
npm run create-app -- ../nova --name "Nova" --modules chat,tasks
npm run create-app -- ../helios --name "Helios" --minimal --pages ./quantum-pages.json --prune-files
npm run create-app -- --help
```

The scaffolder:
- copies the template;
- rewrites `app.json` (id, brand, manifest, features);
- keeps only the modules you list;
- turns Creator pages or built-in templates into real `src/pages/app/*.jsx` files with nav entries;
- renames the package;
- with `--prune-files`, deletes page files nothing else imports.

**Later: a shared package.** Once two or three apps exist, move `src/components/ui`, `src/lib`, `src/styles` and `src/creator` into an npm workspace package such as `@solorion/ui`. Apps then get kit updates by bumping a version instead of copying files. The code is already split along those lines, since pages import only from `components/ui` and `lib/*`.

<!-- quantum-versioning:start (this section is copied into other apps by `create-app` and `version.mjs init`; edit it in the Quantum UI template) -->
## Versioning

Every Solorion / Quantum app follows the **[Quantum Versioning & Build Standard](https://app.notion.com/p/Quantum-Versioning-Build-Standard-426cf571c0d681428451c42b036ee4f4)** (adopted 2026-11-28). This section is the working copy of that standard plus everything needed to apply it. If the two ever disagree, the Notion page wins: update `version.config.json` and this section to match.

**In short:** you never type a version number. Each `git commit` stamps the next `vYYYY.MM.DD.N-CHANNEL` into `version.json`. Each build adds the diagnostic `HHMM-HASH`. The `<AppVersion/>` component displays both.

### 1. The rules

#### 1.1 Formats

The standard separates the **Version**, a human-facing marker of release progress, from the **Build**, machine-level diagnostic metadata.

| Layer | Format | Example | Where it lives |
| --- | --- | --- | --- |
| Version (human) | `vYYYY.MM.DD.N-CHANNEL` | `v2026.11.28.1-exp` | App headers (shown as `v2026.11.28.1` plus an `exp` pill), release notes, agent status cards |
| Build (diagnostic) | `HHMM-HASH[-dirty]` | `0436-a1b2c3d` | Settings → About, `/api/version` payloads, error logs |
| Combined string | `vYYYY.MM.DD.N-CHANNEL+build.HHMM-HASH` | `v2026.11.28.1-exp+build.0436-a1b2c3d` | Git tags, exported manifests, single-line version endpoints |
| Docker image tag | `YYYY.MM.DD.N-CHANNEL-HHMM-HASH` | `2026.11.28.1-exp-0436-a1b2c3d` | `docker-compose.yml` and local container builds. `+` becomes `-` because Docker rejects `+` |

#### 1.2 Release channels

| Channel | Branches | Use |
| --- | --- | --- |
| `dev` | default and any other branch | Local builds on Tritium, active feature work, unmerged iterations |
| `exp` | `exp/*`, `feat/*` | Experimental features, new workflows, live testing before promotion |
| `rc` | `staging`, `rc/*` | Release candidates ready for final verification before locking in |
| `stable` | `main`, `master` | Verified production builds running core Quantum services |

Display order is always `stable`, `rc`, `exp`, `dev`.

#### 1.3 Key rules

1. **Daily release counter (`.N`).** N starts at `1` on each new **UTC** date and goes up by one (`2`, `3`, `4`, …) for every release within the same UTC day, so rapid same-day updates stay ordered and distinguishable. In this template **each commit is a release**: the commit hook assigns N. Rebuilding the same commit keeps its number (see 2.1).
2. **All dates and times are UTC.** That covers `YYYY.MM.DD`, `HHMM` and `builtAt`. Local time is never used.
3. **HASH** is the 7-character short Git SHA of the built commit. It is `nogit` when the source is not a git checkout.
4. **Dirty flag.** `-dirty` is appended to the Build string automatically when the working tree has uncommitted changes at build time. A `-dirty` build must never be deployed to `rc` or `stable`.
5. **The channel comes from the branch being built** (table 1.2). An explicit override (section 2.2) is the only exception.
6. **Exception: shared libraries.** Internal reusable SDKs, shared MCP client libraries and standalone packages imported across repos use **SemVer** (`MAJOR.MINOR.PATCH`), so dependency managers can enforce breaking-change constraints. Apps and services use CalVer. See section 7.
7. **`/api/version`.** Every backend service exposes the shared payload (section 6). Frontends publish the same fields in `/version.json`.
8. **Where versions appear (Solorion app standard):**
   - Every app has **Settings → About** showing the Version **and** the Build, plus app and environment metadata, and a channel switcher where feasible.
   - Headers and status cards show the Version as `v2026.11.28.1` with a channel pill.
   - Error reports carry the Version and the Build.
9. **Never edit a version by hand.** Don't hand-edit `version.json`. Don't type versions into code, `package.json` or UI text. Read them from `lib/version.js` or `<AppVersion/>`.
10. **Commit `version.json`; never commit `.version-state`.** `.version-state` is gitignored.

### 2. How this repo applies the rules

#### 2.1 When numbers are generated

| Event | What happens |
| --- | --- |
| `git commit` | The `pre-commit` hook stamps `version.json` with the next `vYYYY.MM.DD.N-CHANNEL` and adds it to the commit. Output: `✓ Quantum  v2026.11.28.3-stable  main → stable` |
| `git merge` (merge commit) | The `post-merge` hook stamps the merge commit too. `version.json` never conflicts: a merge driver keeps the newer stamp |
| Fast-forward merge, `git pull` without a merge commit | No new number. The commits already carry their own stamps |
| `git commit --amend`, rebase, cherry-pick, revert | The existing stamp is kept. History rewrites don't create releases |
| `npm run build` / `npm run dev` | Reads the stamp and adds the Build (`HHMM-HASH[-dirty]`, UTC time of the build) plus `builtAt`, `commit` and `dirty` |
| Build before the first commit | A *provisional* version, the next number from `.version-state`, labelled "not committed yet" in About |

N is computed from the `version.json` committed at `HEAD`. If HEAD's stamp is from today (UTC), N is that number plus one; otherwise N is 1. Each clone and branch therefore continues from the history it is built on. Parallel branches can produce the same N on the same day; the merge commit then takes a higher number.

#### 2.2 Precedence: where each field comes from

| Field | Source, in priority order |
| --- | --- |
| Version | env `APP_VERSION` or `QUANTUM_VERSION` → `version.json` stamp → provisional from `.version-state` |
| Channel | env `APP_CHANNEL` → `"channel"` in `src/app.json` → the channel inside an env-supplied version → current branch (table 1.2) → the stamp → `noGit` (`dev`) |
| Build | env `APP_BUILD` or `QUANTUM_BUILD` → computed `HHMM-hash7[-dirty]` |
| Branch (CI) | `git symbolic-ref` → `GITHUB_HEAD_REF`, `GITHUB_REF_NAME`, `CI_COMMIT_REF_NAME`, `BRANCH` |
| Commit (CI, no `.git`) | `GITHUB_SHA`, `CI_COMMIT_SHA`, `COMMIT_SHA` (first 7 characters) |

Env overrides exist so Docker and CI builds, which often have no `.git`, can pass the values in, exactly as the standard's compose file does. Don't use them for normal builds.

### 3. Setup

```bash
npm install            # runs "prepare" → node scripts/version.mjs install-hooks
npm run version:info   # check the line: hook  active (.githooks/pre-commit)
```

- **Run this once per clone.** Git doesn't store hook settings in the repository, so every fresh clone needs `npm install` or `npm run prepare` before its first commit. Otherwise the commit goes through **unstamped**.
- `install-hooks` sets `core.hooksPath=.githooks`, registers the `quantum-version` merge driver (`.gitattributes`: `version.json merge=quantum-version`) and makes sure `.version-state` is gitignored. It is safe to run repeatedly.
- **Husky or lefthook.** If the repo already uses one (another `core.hooksPath`), the installer leaves it in place and prints the one line to add to its pre-commit hook: `node scripts/version.mjs stamp --hook`.
- **Requirements:** Node 18+ and git. If `node` is missing when you commit, the hook prints a warning and lets the commit through unstamped.

### 4. Daily workflow

```bash
git switch -c feat/voice-input   # channel exp
git commit -m "…"                # ✓ v2026.11.28.4-exp
git switch main && git merge feat/voice-input   # merge commit ✓ v2026.11.28.5-stable
npm run version:tag              # annotated tag v2026.11.28.5-stable+build.1012-ab12cd3
git push && git push --tags
```

- **Promoting:** merge `feat/*` → `staging` (rc) → `main` (stable). Every merge commit gets a fresh number on the target branch's channel.
- **Skipping once** (e.g. a docs-only commit you don't want counted): `SKIP_VERSION=1 git commit …`. On Windows PowerShell: `$env:SKIP_VERSION=1; git commit …; Remove-Item env:SKIP_VERSION`.
- **Tags:** `npm run version:tag` tags HEAD with the combined string. It refuses when the tree is dirty and does nothing if the tag already exists.
- **Release notes and status cards** use the Version (`v2026.11.28.5-stable`). Bug reports use **Copy diagnostics** in Settings → About, which includes the Build.

### 5. Building and deploying

```bash
npm run build          # dist/version.json + <meta name="app-version" content="{full}"> + __APP_BUILD__ in the bundle
npm run version:env    # export QUANTUM_VERSION= QUANTUM_BUILD= QUANTUM_FULL_VER= QUANTUM_IMAGE_TAG=
npm run -s version:env -- --dotenv > .env.version     # KEY=value lines
npm run -s version:env -- --ps | Invoke-Expression    # PowerShell: sets $env:QUANTUM_*
```

**Docker and Compose** (from the standard). Run `version:env` first so the variables are set:

```yaml
services:
  app:
    build:
      context: .
      args:
        APP_VERSION: ${QUANTUM_VERSION:-dev}
        APP_BUILD: ${QUANTUM_BUILD:-local}
    image: solorion/app:${QUANTUM_IMAGE_TAG:-latest}
    environment:
      - APP_VERSION=${QUANTUM_VERSION:-dev}
      - APP_BUILD=${QUANTUM_BUILD:-local}
```

In the Dockerfile, pass the args to the frontend build: `ARG APP_VERSION` and `ARG APP_BUILD`, then `ENV APP_VERSION=$APP_VERSION APP_BUILD=$APP_BUILD` before `RUN npm run build`.

**PowerShell on Tritium:** `scripts/Get-QuantumVersion.ps1` is the standard's helper, verbatim. It shares the `.version-state` counter with the commit hook.

```powershell
.\scripts\Get-QuantumVersion.ps1 -NoIncrement   # reuse today's committed N → matches version.json
.\scripts\Get-QuantumVersion.ps1                # count a new deploy run (N+1), e.g. redeploying the same commit
.\scripts\Get-QuantumVersion.ps1 -Channel rc    # force a channel (dev|exp|rc|stable|auto)
docker compose build
```

Prefer `version:env` when Node is available, since it reads the committed `version.json`. Use the PowerShell script for repos without Node, and note that a fresh clone has no `.version-state` (it starts at 1).

**CI:** build from a real checkout with at least the HEAD commit (`fetch-depth: 1` is enough). The branch is detected from the CI variables in 2.2. Never deploy a build whose Build ends in `-dirty`.

### 6. Showing the version: `<AppVersion/>` and `lib/version.js`

```jsx
import { AppVersion, AppVersionDetails, ChannelSwitcher, ChannelPill, useAppVersion } from './components/system/AppVersion'

<AppVersion />                                   // v2026.11.28.1 [stable]: inline text + channel pill
<AppVersion variant="badge" />                   // pill for headers and status cards
<AppVersion variant="tag" as={Link} to="/settings?tab=about" />   // sidebar line; shows "Update" when a newer build is deployed
<AppVersion variant="footer" />                  // Quantum v2026.11.28.1 · stable
<AppVersion variant="full" />                    // v2026.11.28.1-stable+build.1004-7ed5e69
<AppVersionDetails rows={[['Region', 'eu']]} />  // Version, Build, Full, Docker tag, Commit, Built, Mode (+ your rows)
<ChannelSwitcher fallback={…} />                 // stable / rc / exp / dev; needs channels.urls
<ChannelPill channel="rc" />
```

| `<AppVersion>` prop | Default | Meaning |
| --- | --- | --- |
| `variant` | `text` | `text`, `badge`, `tag`, `footer`, `full` or `details` |
| `as` | `span` (`a` with `href`) | Element or component to render, e.g. a router `Link` |
| `showName` | on for `tag` and `footer` | Prefix with the app name (`name` overrides it) |
| `showChannel` | on, except `full` | Show the channel pill |
| `showBuild` | off | Append `· build HHMM-HASH` |
| `showDev` | on for `tag` | Append `· dev` when running in the dev server |
| `checkUpdates` | on for `tag` | Poll `/version.json` and show **Update** when a newer deployment exists |
| `updateAvailable` | off | Force the **Update** pill (e.g. a waiting service worker) |

Code that needs strings uses `import { BUILD, VERSION, VERSION_CORE, FULL_VERSION, versionLabel, parseVersion, compareVersions, versionPayload, diagnostics, useVersionCheck } from './lib/version'`:
- `BUILD` holds every field.
- `versionLabel({ channel, build, full })` formats labels.
- `compareVersions` orders CalVer by date, then N (SemVer by number).

**Update checks.** The running app fetches `/version.json` on load, every 15 minutes and when the tab regains focus. A deployment counts as newer if its Version is higher, or if it has the same Version with a different, later build.

**Layout rules** (mobile-first):
- The version line must fit one row at 320 px: it truncates the name, never the version.
- Detail rows wrap long strings (`full`, `imageTag`) instead of scrolling sideways.

**Backends.** Serve the shared payload from `/api/version` (or `/api/health`):

```json
{"version":"v2026.11.28.1-exp","channel":"exp","build":"0436-a1b2c3d","commit":"a1b2c3d","builtAt":"2026-11-28T04:36:00Z","dirty":false}
```

Node: `import { resolveBuildInfo, payloadOf } from './scripts/versioning.mjs'` then `app.get('/api/version', (_, res) => res.json(payloadOf(resolveBuildInfo('.'))))`. Other stacks: read `APP_VERSION` and `APP_BUILD` from the environment (compose above).

### 7. Shared libraries (SemVer exception)

Set `"scheme": "semver"` in `version.config.json` (or `create-app --semver`, `version.mjs init <dir> --semver`):
- The version lives in `package.json`.
- The commit hook raises PATCH automatically unless you already changed the version in that commit.
- `node scripts/version.mjs bump minor|major|x.y.z` makes deliberate bumps. Bump MAJOR for every breaking change.
- `bump` refuses to run in CalVer apps.

In CalVer apps, `package.json` holds the placeholder `0.0.0-calver` because npm requires a SemVer value there. The real version is in `version.json`.

### 8. Several apps in one repo

Every folder that contains a `version.config.json` is an app with its own `version.json` and counter. A commit stamps only the apps whose files it touches. `node scripts/version.mjs stamp --all` stamps all of them, for example after adding a new app.

### 9. Adding versioning to another app

- **New app:** `npm run create-app -- ../nova --name Nova` copies everything. It runs `git init`, installs the hook and starts a fresh counter: the first commit becomes `v<today>.1-stable`. `--no-git` skips the git step, and `--semver` is for libraries.
- **Existing Vite app:** run `node path/to/quantum-ui/scripts/version.mjs init ../other-app [--force] [--semver]`. It:
  - copies the scripts, hooks, component, `lib/version.js` and config;
  - adds `prepare` and `version:*` to `package.json`;
  - adds `versionPlugin()` to `vite.config`;
  - installs the hook;
  - appends this README section.
  
  Existing files are kept unless you pass `--force`. Then place `<AppVersion/>` in the header or footer and `<AppVersionDetails/>` in Settings → About.
- **Non-Vite apps** use `node scripts/version.mjs info --json` (or `version:env`) at build time and expose `/api/version`.

### 10. Reference

**CLI**: `node scripts/version.mjs <command>`, or the npm scripts.

| Command | npm script | Does |
| --- | --- | --- |
| `info [--json]` | `version:info` | Prints version, build, full, docker tag, channel and branch, and hook status |
| `stamp [--dry-run] [--all]` | `version:stamp` | Stamps now without committing (the hooks call `stamp --hook` / `--post-merge`) |
| `env [--ps \| --dotenv]` | `version:env` | Prints `QUANTUM_VERSION`, `QUANTUM_BUILD`, `QUANTUM_FULL_VER`, `QUANTUM_IMAGE_TAG` |
| `tag` | `version:tag` | Annotated git tag with the combined string (clean tree only) |
| `install-hooks` | `prepare` | Hook path, merge driver, `.gitignore` entry |
| `init <dir> [--force] [--semver]` | | Adds versioning to another app |
| `bump <major\|minor\|patch\|x.y.z>` | | SemVer libraries only |
| `merge-driver %O %A %B` | | Used by git; resolves `version.json` merges |

**Environment variables**

| Variable | Effect |
| --- | --- |
| `SKIP_VERSION=1` | The hooks do nothing for this commit or merge |
| `APP_VERSION` / `QUANTUM_VERSION` | Use this version instead of the stamp (Docker, CI) |
| `APP_BUILD` / `QUANTUM_BUILD` | Use this build string |
| `APP_CHANNEL` | Force the channel |
| `VERSION_NOW=2026-11-29T00:05:00Z` | Fake the clock (tests only) |

**`version.config.json`**:
- `scheme`: `calver` or `semver`.
- `formats`: templates for version, build, full, imageTag and release; tokens `{date}` `{n}` `{channel}` `{hhmm}` `{hash}` `{dirty}` `{App}`.
- `channels.order`: display order.
- `channels.branches`: branch glob → channel; first match wins, `*` is the fallback.
- `channels.noGit`: channel outside git.
- `channels.urls`: channel → deployed URL. These feed `<ChannelSwitcher/>`; for example `{ "stable": "https://quantum.solorion.dev", "exp": "https://exp.quantum.solorion.dev" }`.

**Files**

| File | Committed | Role |
| --- | --- | --- |
| `version.config.json` | yes | The rules (formats, channel map, URLs) |
| `version.json` | yes | Current stamp, written by the hook. Do not edit |
| `.version-state` | **no** | `YYYY.MM.DD:N`, shared with `Get-QuantumVersion.ps1` |
| `.githooks/pre-commit`, `.githooks/post-merge` | yes | Stamp on commit and merge |
| `.gitattributes` | yes | Merge driver for `version.json` |
| `scripts/versioning.mjs` | yes | Core logic and `versionPlugin()` for Vite |
| `scripts/version.mjs` | yes | CLI and hook entry point |
| `scripts/Get-QuantumVersion.ps1` | yes | The standard's PowerShell helper |
| `src/lib/version.js`, `src/components/system/AppVersion.{jsx,css}` | yes | Runtime data and UI |

### 11. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Commit wasn't stamped (no `✓ … v…` line) | Run `npm run version:info`. If the hook shows inactive, run `npm run prepare`. Check whether `SKIP_VERSION` is set in your shell |
| Channel shows `dev` on CI | Detached HEAD: set `BRANCH` (or rely on `GITHUB_REF_NAME` / `CI_COMMIT_REF_NAME`) or `APP_CHANNEL` |
| Build ends in `-dirty` | Uncommitted changes at build time. Commit or stash, then rebuild before deploying |
| Date looks a day off | Dates are UTC by rule. Evening commits in America/New_York carry the next day's date |
| Dev server shows an old version | It updates automatically within a second of a commit; if not, restart `npm run dev` |
| `version.json` conflicted | The merge driver isn't registered in this clone: run `npm run prepare`, then `git checkout --theirs version.json` and commit |
| Two branches show the same N | Expected for parallel work on one day. The merge commit gets a higher N |
<!-- quantum-versioning:end -->

## Auto-updates

Every push to `main` publishes a GitHub release of [`solorion-dev/quantum-ui`](https://github.com/solorion-dev/quantum-ui/releases). Tritium installs it, and the update popup moves everyone onto the new version.

```
git push ─▶ GitHub Actions ─▶ GitHub release ─▶ updater on Tritium ─▶ /srv/quantum/current ─▶ popup: "Reload"
            build + package     tag = version     download, verify,      atomic symlink switch
                                                  install, keep 3 old
```

### The pieces

| Piece | File | Job |
| --- | --- | --- |
| Release workflow | `.github/workflows/release.yml` | On push to main / staging / rc/\* / exp/\* / feat/\*: build, then run `npm run release:package`, then publish the release. The tag is the stamped version (for example `v2026.11.28.6-stable`), the title is `Quantum v2026.11.28.6-stable`, and the notes are the commits since the previous release of the same channel. Non-stable channels are published as prereleases |
| Release asset | `release/quantum-<version>.tar.gz` + `.sha256` | The contents of `dist/`, including `version.json`. The updater refuses an archive whose checksum or `version.json` doesn't match the release |
| Server updater | `scripts/updater.mjs` | Zero-dependency Node 18+ script for Tritium: `status`, `check`, `apply`, `rollback`, `serve` |
| Browser updater | `src/lib/updater.js` | Polls the GitHub Releases API (public repo, ETag-cached, every 30 min and when the tab becomes visible), talks to the server updater, and drives the popup |
| Update popup | `src/components/system/UpdatePopup.jsx` | The banner under the top bar, plus a *What's new* dialog that renders the release notes |
| Settings → About → Updates | `src/pages/settings/AboutTab.jsx` | Latest release, server updater status, last install, auto-install switch, updater token |
| Config | `version.config.json` → `updates` | `repo`, `api`, `asset`, `endpoint` (`/api/update`), `intervalMinutes`, `keepReleases` |

### What users see

| State | Popup | When |
| --- | --- | --- |
| Available | *Quantum v2026.11.28.6 is available.* What's new · Later · **Update** | GitHub has a newer release of this build's channel |
| Installing | *Downloading update… 42%*, with a progress bar on the banner edge | After Update, or straight away when auto-install is on |
| Ready | *Quantum v2026.11.28.6 is installed. Reload to start using it.* Later · **Reload** | The server serves the new version. Reload activates the new service worker, which also covers installed PWAs |
| Failed | *Update failed: checksum mismatch …* **Retry** | The server updater reported an error. The old version keeps running |
| No server updater | Available, with **View release** instead of Update | `/api/update` isn't reachable, for example on static hosting without the updater |

Later hides the popup for that version for 6 hours. Settings → About still shows the update. Auto-install is on by default (Settings → About → Updates). The browser can only ask the updater for the newest release of its channel, never for an arbitrary version.

### Set up Tritium

```bash
# 1. the updater (self-contained: no npm install)
sudo useradd --system --home /srv/quantum quantum
sudo mkdir -p /opt/quantum-updater/scripts /srv/quantum && sudo chown quantum: /srv/quantum
sudo cp scripts/updater.mjs /opt/quantum-updater/scripts/ && sudo cp version.config.json /opt/quantum-updater/
sudo -u quantum node /opt/quantum-updater/scripts/updater.mjs apply --root /srv/quantum   # first install

# 2. keep it running (serves /api/update and checks every 30 min)
sudo cp deploy/quantum-updater.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now quantum-updater

# 3. web server: root /srv/quantum/current, proxy /api/update → 127.0.0.1:8787
sudo cp deploy/nginx-quantum.conf /etc/nginx/sites-available/quantum   # edit server_name
```

Release layout under `/srv/quantum`:

```
releases/v2026.11.28.5-stable/
releases/v2026.11.28.6-stable/
current -> releases/v2026.11.28.6-stable     ← the web server's root
updater-state.json                            install history, last check, GitHub ETag
```

If `current` was a plain directory before, the first install moves it into `releases/` so you can roll back to it. The switch is a symlink rename, so requests see either the old or the new release, never a half-copied one. The current release plus the 3 most recently used ones are kept (`keepReleases`).

### Commands

| Command | What it does |
| --- | --- |
| `node scripts/updater.mjs status` | Deployed version and install history |
| `node scripts/updater.mjs check` | Compares the deployed version with the latest release. Exit code `10` means an update is available (useful in scripts) |
| `node scripts/updater.mjs apply` | Downloads, verifies sha256, extracts, checks `index.html` and `version.json`, switches, prunes. `--version v…` pins a release |
| `node scripts/updater.mjs rollback` | Goes back to the previously served release. `--to v…` picks one |
| `node scripts/updater.mjs serve` | HTTP API on `127.0.0.1:8787`: `GET /status`, `POST /check`, `POST /apply`, `GET /healthz`, with or without the `/api/update` prefix. `--auto` installs without waiting for a user |
| `npm run release:package` | What CI runs: packs `dist/` into `release/`, writes the notes and sets the GitHub Actions outputs |

Common options: `--root` (`QUANTUM_UPDATE_ROOT`, default `/srv/quantum`), `--channel stable|rc|exp` (default: the deployed build's channel), `--repo`, `--json`. Optional environment variables:

- `GITHUB_TOKEN`: a higher API rate limit, or access to a private repo.
- `UPDATER_TOKEN`: POST requests need `Authorization: Bearer …`. Enter the same token in Settings → About.
- `UPDATER_AUTO=1`: the same as `--auto`.

For a setup without the popup API, `deploy/quantum-update-check.timer` runs `apply` every 30 minutes instead.

### Develop and test locally

```bash
node scripts/updater.mjs serve --root /tmp/qroot                  # terminal 1
UPDATER_URL=http://127.0.0.1:8787 npm run dev                    # terminal 2: proxies /api/update
UPDATES_API=http://127.0.0.1:9911 …                              # point both at a mock GitHub API
```

Without `UPDATER_URL`, the dev server has no updater, so the popup falls back to **View release**.

## Motion (`src/motion`)

Quantum Motion is the animation library for every Solorion app. It is hand-built, with no animation dependency: CSS keyframes and tokens, a small JS core, `linear()` spring curves and the View Transitions API. Everything is prefixed `qm-` and is imported once in `src/main.jsx` (`import './motion'`). Live docs for every part are in the kit under **Motion** (`/kit/motion-presets` … `/kit/motion-transitions`).

### What's in it

| Part | Where | What you get |
| --- | --- | --- |
| Tokens | `motion.css` | Durations `--dur-instant` 90 · `fast` 150 · `base` 240 · `slow` 380 · `slower` 600 · `slowest` 900 · `spring` 533 · `page` 320 ms, plus easings `--ease-standard/out/in/in-out/emphasized/back/anticipate/spring*/bounce` |
| Presets | `presets.js` | 131 presets in four groups: 46 **enter**, 34 **exit**, 25 **attention** (each also as `.qm-hover-<name>`), 26 **loop**. Use as classes: `className="qm-fade-up qm-delay-2"` |
| JS core | `core.js` | `useMotion()`, `useReducedMotion()`, `animateClass(el, preset)` (Promise), `useAnimate`, `tween`, springs (`SPRINGS`, `springEasing`, `useSpringValue`), `useInView`, `withViewTransition`, `circleReveal` |
| Components | `components.jsx` | `Motion`, `Reveal`, `Stagger`, `Presence`, `Swap`, `Collapse`, `AnimatedList` (FLIP), `AnimatedNumber`, `RollingNumber`, `TextReveal`, `Typewriter`, `ScrambleText`, `WordRotate`, `Magnetic`, `Tilt`, `Spotlight`, `BorderBeam`, `Ripple`, `burst()`, `Parallax`, `ScrollProgress`, `Marquee`, `Loader` (18 variants), `Draw`, `StatusIcon`, `PageTransition`, `useIndicator` |
| Component polish | `polish.css` | Open/close motion for dialogs, sheets, popovers, menus, tooltips, selects, toasts, accordions and ⌘K; press feedback; sliding indicators on Tabs and Segmented; switch, checkbox, radio, slider, progress, stepper and carousel transitions |

```jsx
import { Reveal, Stagger, Presence, AnimatedNumber, Loader, animateClass } from '../motion'

<Reveal preset="blur-up">…</Reveal>                       // plays once when scrolled into view
<Stagger trigger="view" preset="fade-up" interval={40}>…</Stagger>
<Presence show={open} enter="pop-in" exit="scale-out">…</Presence>   // keeps the element until its exit ends
<AnimatedNumber value={total} format={(n) => n.toFixed(0)} />
<Loader variant="horizon" size="lg" label="Loading" />
animateClass(el, 'shake-x')                                 // e.g. on a failed submit
```

Per element you can override `--qm-duration`, `--qm-delay`, `--qm-ease`, `--qm-iterations`, `--qm-direction` and `--qm-distance` (or pass `duration`, `delay`, `ease`… props to the components).

### Settings → Motion

| Setting | Values | Effect |
| --- | --- | --- |
| Motion | System · Full · Reduced · Off | **System** follows the OS *reduce motion* setting. **Reduced** turns movement into fades, attention effects into a highlight, and stops loops and parallax. **Off** makes everything instant except loaders and skeletons, which keep moving so people can see work is in progress. |
| Speed | Brisk 0.7× · Standard 1× · Relaxed 1.4× | Multiplies every duration through `--motion-scale` |
| Page transition | Fade · Rise · Slide · Scale · Blur · None | Route change animation in the app shell |

The resolved mode is set on `<html data-motion="full|reduce|off">`. Read it in JS with `useMotion()`; never check `prefers-reduced-motion` directly.

### Rules for new UI

- Use tokens and presets, never hard-coded `ms` values or one-off keyframes.
- Enter with `ease-out` / spring, exit faster (`fast`) with `ease-in`. Keep UI feedback under 300 ms; save `slow`+ for large surfaces.
- Animate `transform`, `opacity`, `filter` and `clip-path` only. Never `transition: all`.
- Hover-only effects (`qm-hover-*`, `Magnetic`, `Tilt`, `Spotlight`) are gated to `(hover: hover) and (pointer: fine)`; touch gets press feedback instead.
- Anything that loops or moves with scroll must stop in Reduced and Off. The library does this for you when you use its classes and components.
- Theme switches go through `setMode(mode, event)` from `lib/settings`, which plays a circle reveal from the click point when supported.

## Design & testing rules

The app is designed **mobile-first**, and it must also work correctly on desktop.

- **Build from small to large.** New layouts must work at phone width first. Current breakpoints:
  - Below **960 px**, the sidebar becomes a slide-in drawer (menu button in the top bar), and chat and auth drop their side panels.
  - Below **760 px**, grids collapse to one column, page padding tightens and the Settings tabs become a horizontal scroller.
  - For phone-first actions, use the `Drawer` bottom sheet from `components/ui/overlays.jsx`.
- **Touch:**
  - Tap targets are at least 36–44 px on touch screens (`@media (pointer: coarse)`).
  - Every action that works by hover must also work by tap.
  - Text fields use 16 px text on touch screens, so iOS doesn't zoom in when they get focus.
- **No sideways scrolling** at any width down to 320 px. Long strings (versions, hashes, URLs, model names) wrap or truncate, and wide tables scroll inside their own container.
- **Visuals:**
  - Line icons only (Lucide), no emojis.
  - Colours, sizes and radii come from the tokens in `src/styles/tokens.css`.
  - Keep the monochrome brand (#FCFBF7 and #363636).
- **Motion:** use Quantum Motion tokens, presets and components (see *Motion* above), and check new animations with Settings → Motion set to **Reduced** and **Off**.
- **Test every change in both viewports before committing:**

| Viewport | Size | Check |
| --- | --- | --- |
| Mobile | 390 × 844 (also 320 wide for overflow) | Drawer navigation, bottom sheets, no horizontal overflow, readable text, tappable controls |
| Desktop | 1280 × 800 or larger | Sidebar layout, multi-column grids, hover states, keyboard (⌘K, focus rings) |

  In Chrome DevTools, use device mode (Ctrl/⌘ Shift M). The Frontend Creator canvas has its own desktop / tablet / mobile toggle. Run `npm run build` too, since some errors only show in production builds.

## Connecting to your server

Go to Settings → Server, switch off **Demo mode**, and set the Base URL (e.g. `http://tritium.local:11434/v1` for Ollama).
The app calls `GET /models` and `POST /chat/completions` (SSE streaming). Your server must allow CORS from the app's origin. For Ollama, set `OLLAMA_ORIGINS=*`.
To use real authentication, go to Settings → Access, set the provider to **HTTP** and point it at your auth endpoint. The `http` adapter in `lib/auth.jsx` documents the expected request and response shapes.

## Customizing

- **Tokens:** `src/styles/tokens.css`. Every color, size, radius and shadow is a CSS variable.
- **Settings model:** `src/lib/settings.jsx` holds the palettes, accents, fonts, auth and locale defaults.
- **Mock data:** `src/lib/quantum.js`. The query hooks in `src/lib/query.js` switch between mock and live data with Demo mode.
- **Brand:** `src/components/brand/Logo.jsx` has the Horizon Disc mark. You can also upload the official logo in Settings → Brand.
- **Kit:** `src/kit/meta.js` holds component metadata, and the demos live in `src/kit/demos/*`.

## Notes

- `npm audit` reports moderate advisories in `workbox-build`, which vite-plugin-pwa uses at build time only. Don't run `npm audit fix --force`: it downgrades vite-plugin-pwa and breaks the build.

## Open-source stack

React 19, React Router 7, Vite 8, vite-plugin-pwa (MIT) · Radix UI (MIT) · Lucide (ISC) · Sonner, Vaul, cmdk (MIT) · TanStack Table + Query (MIT) · React Hook Form, Zod (MIT) · Recharts (MIT) · React DayPicker, date-fns (MIT) · input-otp (MIT) · Embla Carousel (MIT) · react-resizable-panels (MIT) · dnd kit (MIT) · react-markdown, remark-gfm (MIT) · Fontsource fonts (OFL).
