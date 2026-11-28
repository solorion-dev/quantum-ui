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
```

**PWA:** the kit is an installable Progressive Web App out of the box — `vite-plugin-pwa` generates the service worker and web app manifest on `npm run build`, icons live in `public/icons/` (regenerate with `npm run icons`), and `src/lib/pwa.js` handles registration. Serve `dist/` over HTTPS (or localhost) for installability.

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
| UI kit | `/kit`, `/kit/:slug` | 59 pages, including the new **App infrastructure** section |
| Settings | `/settings?tab=…` | Appearance, Typography, Layout, Brand, Server, **Access**, **Region**, Import/export |

Press **⌘K / Ctrl K** anywhere for the command palette, or **⌘,** for settings.

## One file per app: `src/app.json` + `src/app.config.js`

- **`src/app.json`** holds the identity and the feature flags. It sets the `id`, which namespaces every localStorage key (`<id>.settings`, `<id>.notifications`, `<id>.creator.*`), so several apps can share one origin. It also sets the brand, the PWA manifest (wired into `index.html` and `vite.config.js` at build time), the `home` route and `features {website, kit, creator, i18n, notifications, demoData}`.
- **`src/app.config.js`** defines the modules. Each line between `// @modules-start` and `// @modules-end` is one nav entry plus one lazy route. To add a page, add one line:

```js
{ id: 'reports', path: '/app/reports', label: 'Reports', icon: FileText, section: 'workspace', permission: 'app:view', load: () => import('./pages/app/Reports') },
```

Optional keys are `labelKey` (i18n), `badge`, `end`, `fullBleed` (edge-to-edge, no page padding) and `feature` (hide the module when that feature flag is off).

## App infrastructure (`src/lib`)

| Piece | File | What you get |
|---|---|---|
| Auth & sessions | `lib/auth.jsx` | `useAuth()`, `<RequireAuth>`, adapters (`demo`, `http`), MFA, session expiry, "remember me" |
| Permissions | `lib/auth.jsx` | Roles → permissions, `can()`, `<Can perm>`, automatic route guards from `permission:` in app.config, locked nav items |
| Data layer | `lib/api.js`, `lib/query.js` | `createApiClient` (timeouts, retries, `ApiError`, bearer tokens) + TanStack Query hooks with an optimistic-update pattern. A demo "chaos" mode simulates latency and failures |
| Forms | `components/ui/form.jsx` | `useZodForm(schema)`, `<Form>`, `<FormField control="select" …>` for 11 control types, server field errors via `throw { fields }` |
| Errors | `components/system/ErrorBoundary.jsx`, `lib/errors.js` | Every route and the Creator canvas sit inside boundaries. `reportError` uses a pluggable transport |
| Notifications | `lib/notifications.jsx` | `notify()` sends a toast, records it in the bell inbox (persisted) and can raise an optional OS notification, with dedupe keys |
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

## Versioning

Versions follow the **[Quantum Versioning & Build Standard](https://app.notion.com/p/Quantum-Versioning-Build-Standard-426cf571c0d681428451c42b036ee4f4)** (adopted 2026-11-28). Nothing is typed by hand: the version is stamped on every git commit, and the build string is added when the app is built.

| Layer | Format | Example | Shown in |
| --- | --- | --- | --- |
| Version | `vYYYY.MM.DD.N-CHANNEL` | `v2026.11.28.1-stable` | sidebar, website footer, ⌘K (as `v2026.11.28.1` plus a channel pill) |
| Build | `HHMM-HASH[-dirty]` | `1004-7ed5e69` | Settings → About, `/version.json`, error logs |
| Full | `{version}+build.{build}` | `v2026.11.28.1-stable+build.1004-7ed5e69` | `<meta name="app-version">`, git tags |
| Docker tag | `YYYY.MM.DD.N-CHANNEL-HHMM-HASH` | `2026.11.28.1-stable-1004-7ed5e69` | `npm run version:env` |

- **N** is the daily release counter in UTC. The first commit of a UTC day gets `.1`; each later commit that day gets `.2`, `.3` and so on.
- **CHANNEL** comes from the branch: `main`/`master` → `stable`; `staging`, `rc/*` → `rc`; `exp/*`, `feat/*` → `exp`; anything else → `dev`. An env var `APP_CHANNEL` or `"channel"` in `app.json` overrides it.
- **Build** is generated at build time: UTC `HHMM`, the 7-character commit SHA, and `-dirty` when the working tree has uncommitted changes.

### How it works on commit

`npm install` runs `prepare`, which points git at `.githooks/`. From then on:

```bash
git commit -m "…"        # pre-commit stamps version.json → v2026.11.28.2-stable
git merge feat/x         # merge commits are stamped too (post-merge); version.json never conflicts (merge driver)
npm run version:info     # version, build, full string, docker tag, hook status
npm run version:env      # export QUANTUM_VERSION / QUANTUM_BUILD / QUANTUM_FULL_VER / QUANTUM_IMAGE_TAG
npm run version:tag      # git tag HEAD with the full string
SKIP_VERSION=1 git commit …   # skip once; --amend, rebase and cherry-pick keep existing stamps
```

The stamp lives in `version.json`, which is committed. The hook also writes `.version-state` (`YYYY.MM.DD:N`, gitignored), so `Get-QuantumVersion.ps1` on Tritium continues from the same counter. Docker builds can pass `APP_VERSION` / `APP_BUILD` (or the `QUANTUM_*` variables); those take precedence, as the standard's compose example expects.

In a repo with several apps, every folder with a `version.config.json` is an app. Each app has its own counter and is stamped only when a commit touches it.

**Shared libraries and SDKs** follow the standard's exception: set `"scheme": "semver"` in `version.config.json`, or scaffold with `create-app --semver`. The hook then auto-increments PATCH, and `node scripts/version.mjs bump minor|major` is available.

### The component

```jsx
import { AppVersion, AppVersionDetails, ChannelSwitcher } from './components/system/AppVersion'

<AppVersion />                                   // v2026.11.28.1 [stable]
<AppVersion variant="badge" />                   // pill for headers and status cards
<AppVersion variant="tag" as={Link} to="/settings?tab=about" />   // sidebar line, shows "Update" when a newer build is deployed
<AppVersion variant="footer" />                  // Quantum v2026.11.28.1 · stable
<AppVersion variant="full" />                    // v2026.11.28.1-stable+build.1004-7ed5e69
<AppVersionDetails />                            // Version, Build, Full, Docker tag, Commit, Built, Mode
<ChannelSwitcher />                              // appears once version.config.json → channels.urls lists other deployments
```

Strings for code: `import { BUILD, VERSION_CORE, versionLabel, versionPayload } from './lib/version'`. The running app polls `/version.json` (on load, every 15 minutes and on focus) and flags newer deployments. Its fields start with the standard's `/api/version` payload: `version`, `channel`, `build`, `commit`, `builtAt`, `dirty`. Node backends can serve the same payload: `res.json(payloadOf(resolveBuildInfo('.')))` from `scripts/versioning.mjs`.

### Adding it to any app

Apps scaffolded with `create-app` get versioning automatically: `git init`, the hook, and a fresh counter. For an existing Vite app, run:

```bash
node path/to/quantum-ui/scripts/version.mjs init ../other-app   # copies the hook, scripts, component and config; adds versionPlugin() to vite.config
```

| File | Role |
| --- | --- |
| `version.config.json` | the rules (formats, branch → channel map, channel URLs) |
| `scripts/versioning.mjs` | core logic and `versionPlugin()` for Vite |
| `scripts/version.mjs` | CLI and hook entry point |
| `.githooks/pre-commit`, `.githooks/post-merge` | stamp on commit and merge |
| `version.json` | the current stamp (written by the hook; don't edit) |
| `src/lib/version.js`, `src/components/system/AppVersion.jsx` | runtime data and UI |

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
