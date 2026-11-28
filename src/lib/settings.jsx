import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import APP from '../app.json'

/* ------------------------------------------------------------------ */
/*  Design options                                                     */
/* ------------------------------------------------------------------ */

// Monochrome palettes: each is a hue + a (very low) saturation applied to
// the whole neutral scale. Graphite is pure grey; others add a faint tint.
export const PALETTES = {
  graphite: { label: 'Graphite', h: 0, s: 0, note: 'Pure neutral grey' },
  solorion: { label: 'Solorion', h: 48, s: 18, note: 'Warm white #FCFBF7 + charcoal' },
  ink: { label: 'Ink', h: 232, s: 14, note: 'Cool blue-black, night sky' },
  slate: { label: 'Slate', h: 215, s: 9, note: 'Steel blue-grey' },
  stone: { label: 'Stone', h: 30, s: 7, note: 'Soft mineral taupe' },
  sage: { label: 'Sage', h: 140, s: 6, note: 'Desaturated green-grey' },
  sepia: { label: 'Sepia', h: 35, s: 22, note: 'Archival paper' }
}

export const ACCENTS = {
  mono: { label: 'Monochrome', value: null },
  silver: { label: 'Silver', value: '#9a9a9a' },
  azure: { label: 'Azure', value: '#4f7cff' },
  aurora: { label: 'Aurora', value: '#3fb68b' },
  ember: { label: 'Ember', value: '#e0703a' },
  violet: { label: 'Violet', value: '#8b6cf0' },
  rose: { label: 'Rose', value: '#e05a7a' }
}

export const FONTS = {
  sans: {
    'Geist Variable': 'Geist',
    'Inter Variable': 'Inter',
    'Manrope Variable': 'Manrope',
    'DM Sans Variable': 'DM Sans',
    'IBM Plex Sans': 'IBM Plex Sans',
    'Space Grotesk Variable': 'Space Grotesk'
  },
  heading: {
    'Geist Variable': 'Geist',
    'Inter Variable': 'Inter',
    'Space Grotesk Variable': 'Space Grotesk',
    'Manrope Variable': 'Manrope',
    'Instrument Serif': 'Instrument Serif',
    'Playfair Display Variable': 'Playfair Display'
  },
  mono: {
    'Geist Mono Variable': 'Geist Mono',
    'JetBrains Mono Variable': 'JetBrains Mono',
    'IBM Plex Mono': 'IBM Plex Mono'
  }
}

export const DENSITIES = { compact: 0.85, comfortable: 1, spacious: 1.18 }

export const DEFAULTS = {
  mode: 'system', // system | light | dark
  palette: 'graphite',
  accent: 'mono', // key of ACCENTS or 'custom'
  customAccent: '#4f7cff',
  contrast: 'normal', // normal | high
  statusColor: 'muted', // muted | mono
  fontSans: 'Geist Variable',
  fontHeading: 'Geist Variable',
  fontMono: 'Geist Mono Variable',
  fontSize: 15,
  headingScale: 1.25,
  headingWeight: 600,
  letterSpacing: 0,
  lineHeight: 1.55,
  radius: 8,
  density: 'comfortable',
  borderWidth: 1,
  shadow: 'subtle', // none | subtle | soft
  sidebarWidth: 248,
  contentWidth: 1240,
  reduceMotion: false,
  brand: {
    ...APP.brand,
    logo: null // data URL of an uploaded logo; null = built-in Horizon Disc
  },
  server: {
    baseUrl: 'http://tritium.local:11434/v1',
    apiKey: '',
    model: 'llama3.1:8b',
    temperature: 0.7,
    stream: true,
    demoMode: true,
    systemPrompt: `You are ${APP.brand.app}, the local AI assistant hosted by ${APP.brand.org} on the ${APP.brand.host} server. Be concise and precise.`
  },
  locale: 'auto', // 'auto' follows the browser; otherwise a key of LOCALES
  auth: {
    required: false, // when true, every app route needs a signed-in session
    provider: 'demo', // demo | http
    authUrl: '/api/auth', // http provider: POST {authUrl}/login, /mfa, /logout
    mfa: true,
    sessionHours: 8
  }
}

const STORAGE_KEY = `${APP.id}.settings`

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      ...DEFAULTS,
      ...raw,
      brand: { ...DEFAULTS.brand, ...(raw.brand || {}) },
      server: { ...DEFAULTS.server, ...(raw.server || {}) },
      auth: { ...DEFAULTS.auth, ...(raw.auth || {}) }
    }
  } catch {
    return DEFAULTS
  }
}

/* ------------------------------------------------------------------ */
/*  Apply settings -> CSS custom properties                            */
/* ------------------------------------------------------------------ */

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255
  let g = parseInt(hex.slice(3, 5), 16) / 255
  let b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      default: h = (r - g) / d + 4
    }
    h *= 60
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

export function resolveTheme(mode) {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

export function applySettings(s, el = document.documentElement) {
  const p = PALETTES[s.palette] || PALETTES.graphite
  const theme = resolveTheme(s.mode)
  el.dataset.theme = theme
  el.dataset.contrast = s.contrast
  el.dataset.status = s.statusColor
  el.dataset.motion = s.reduceMotion ? 'reduce' : 'full'
  el.dataset.shadow = s.shadow
  const st = el.style
  st.setProperty('--h', p.h)
  st.setProperty('--s', p.s + '%')

  const accentHex = s.accent === 'custom' ? s.customAccent : ACCENTS[s.accent]?.value
  if (accentHex) {
    const [ah, as, al] = hexToHsl(accentHex)
    st.setProperty('--accent', `hsl(${ah} ${as}% ${al}%)`)
    st.setProperty('--accent-soft', `hsl(${ah} ${as}% ${al}% / 0.14)`)
    st.setProperty('--accent-fg', al > 62 ? 'hsl(0 0% 8%)' : 'hsl(0 0% 100%)')
    el.dataset.accent = 'color'
  } else {
    st.removeProperty('--accent')
    st.removeProperty('--accent-soft')
    st.removeProperty('--accent-fg')
    el.dataset.accent = 'mono'
  }

  st.setProperty('--font-sans', `'${s.fontSans}', ui-sans-serif, system-ui, sans-serif`)
  st.setProperty('--font-heading', `'${s.fontHeading}', ui-sans-serif, system-ui, sans-serif`)
  st.setProperty('--font-mono', `'${s.fontMono}', ui-monospace, SFMono-Regular, monospace`)
  st.setProperty('--font-size', s.fontSize + 'px')
  st.setProperty('--heading-scale', s.headingScale)
  st.setProperty('--heading-weight', s.headingWeight)
  st.setProperty('--tracking', s.letterSpacing + 'em')
  st.setProperty('--leading', s.lineHeight)
  st.setProperty('--radius', s.radius + 'px')
  st.setProperty('--density', DENSITIES[s.density] ?? 1)
  st.setProperty('--border-w', s.borderWidth + 'px')
  st.setProperty('--sidebar-w', s.sidebarWidth + 'px')
  st.setProperty('--content-w', s.contentWidth + 'px')

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#121212' : '#fcfcfc')
}

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    applySettings(settings)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  // Follow OS theme changes when in system mode.
  useEffect(() => {
    if (settings.mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = () => applySettings(settings)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [settings])

  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : patch
      return {
        ...prev,
        ...next,
        brand: { ...prev.brand, ...(next.brand || {}) },
        server: { ...prev.server, ...(next.server || {}) },
        auth: { ...prev.auth, ...(next.auth || {}) }
      }
    })
  }, [])

  const reset = useCallback((section) => {
    if (!section) return setSettings(DEFAULTS)
    setSettings((prev) => ({ ...prev, ...SECTION_KEYS[section].reduce((o, k) => ({ ...o, [k]: DEFAULTS[k] }), {}) }))
  }, [])

  const value = useMemo(() => ({ settings, update, reset, setSettings }), [settings, update, reset])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const SECTION_KEYS = {
  appearance: ['mode', 'palette', 'accent', 'customAccent', 'contrast', 'statusColor'],
  typography: ['fontSans', 'fontHeading', 'fontMono', 'fontSize', 'headingScale', 'headingWeight', 'letterSpacing', 'lineHeight'],
  layout: ['radius', 'density', 'borderWidth', 'shadow', 'sidebarWidth', 'contentWidth', 'reduceMotion'],
  brand: ['brand'],
  server: ['server'],
  access: ['auth'],
  region: ['locale']
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>')
  return ctx
}
