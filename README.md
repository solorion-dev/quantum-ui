# Quantum UI — Solorion

> **OFFICIAL STANDARD — the Solorion server UI kit/template.** As of **November 28, 2026**, by Scotty's direct order, this kit is the universal theme and template standard for **all** Solorion server apps and surfaces: everything server-side builds on this kit and its theme, unless a side app intentionally doesn't use the theme. It supersedes all older Solorion/DSECT UI kits, design systems, and templates. *"This is truly Solorion."*

A React PWA template and UI kit for **Quantum**, Solorion's local AI server, which runs on **Tritium**.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build + service worker (dist/)
npm run preview    # serve the build at :4173
npm run icons      # regenerate PWA icons (python3 + Pillow)
```

**PWA:** the kit is an installable Progressive Web App out of the box — `vite-plugin-pwa` generates the service worker and web app manifest on `npm run build`, icons live in `public/icons/` (regenerate with `npm run icons`), and `src/lib/pwa.js` handles registration. Serve `dist/` over HTTPS (or localhost) for installability.

## What's inside

| Area | Route | Notes |
|---|---|---|
| Marketing site | `/` | Hero, features, FAQ |
| Sign in + 2FA | `/signin` | Any password, any 6-digit code |
| Overview | `/app` | KPIs, throughput, services, storage, agents |
| Chat | `/app/chat` | Streaming markdown chat. Demo mode or any OpenAI-compatible endpoint |
| Models / Agents / Memory / Tasks | `/app/*` | Grid + table, dialogs, sheets, data table, drag-and-drop kanban |
| Tritium | `/app/tritium` | Live meters, charts, services, disk thresholds (85/90/95%), logs |
| UI kit | `/kit`, `/kit/:slug` | 53 component pages with live demos + code |
| Settings | `/settings?tab=…` | Appearance, Typography, Layout, Brand (logo upload), Server, Import/export |

Press **⌘K / Ctrl K** anywhere for the command palette, or **⌘,** for settings.

## Connecting to your server

Go to Settings → Server, switch off **Demo mode**, and set the Base URL (e.g. `http://tritium.local:11434/v1` for Ollama).
The app calls `GET /models` and `POST /chat/completions` (SSE streaming). Your server must allow CORS from the app's origin. For Ollama, set `OLLAMA_ORIGINS=*`.

## Customizing

- **Tokens:** `src/styles/tokens.css`. Every color, size, radius and shadow is a CSS variable.
- **Settings model:** `src/lib/settings.jsx` holds the palettes, accents, fonts and defaults.
- **Mock data and API client:** `src/lib/quantum.js`. Swap the mocks for real Quantum Hub calls.
- **Brand:** `src/components/brand/Logo.jsx` has the Horizon Disc mark. You can also upload the official logo in Settings → Brand.
- **Kit:** `src/kit/meta.js` holds component metadata, and the demos live in `src/kit/demos/*`.

## Open-source stack

React 19, React Router 7, Vite 8, vite-plugin-pwa (MIT) · Radix UI (MIT) · Lucide (ISC) · Sonner, Vaul, cmdk (MIT) · TanStack Table (MIT) · Recharts (MIT) · React DayPicker, date-fns (MIT) · input-otp (MIT) · Embla Carousel (MIT) · react-resizable-panels (MIT) · dnd kit (MIT) · react-markdown, remark-gfm (MIT) · Fontsource fonts (OFL).
