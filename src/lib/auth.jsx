/* ------------------------------------------------------------------ */
/*  Auth, sessions, roles & permissions                                 */
/*                                                                     */
/*  const { user, status, signIn, verifyMfa, signOut, can } = useAuth() */
/*  <RequireAuth> … </RequireAuth>          redirect to /signin          */
/*  <RequirePermission perm="x"> … </RequirePermission>  403 screen     */
/*  <Can perm="models:manage" fallback={…}> … </Can>                    */
/*                                                                     */
/*  Providers are adapters: `demo` (any password, any 6-digit code) and */
/*  `http` (POST {authUrl}/login · /mfa · /logout). Add your own by     */
/*  implementing { signIn, verifyMfa, signOut }.                         */
/* ------------------------------------------------------------------ */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import APP from '../app.json'
import { useSettings } from './settings'
import { useT } from './i18n'
import { notify } from './notifications'
import { Card, EmptyState, Badge } from '../components/ui/core'

export const PERMISSIONS = {
  'app:view': 'View workspace pages',
  'chat:use': 'Chat with models',
  'models:manage': 'Pull, load and delete models',
  'agents:manage': 'Create and configure agents',
  'memory:edit': 'Edit and delete memories',
  'tasks:edit': 'Create and move tasks',
  'tritium:view': 'View host telemetry',
  'tritium:admin': 'Restart services, change thresholds',
  'creator:use': 'Use the Frontend Creator',
  'settings:edit': 'Change server and access settings'
}

export const ROLES = {
  owner: { label: 'Owner', description: 'Everything, including access control.', permissions: ['*'] },
  admin: { label: 'Admin', description: 'Manage models, agents and the host.', permissions: Object.keys(PERMISSIONS) },
  member: { label: 'Member', description: 'Use chat, memory, tasks and the Creator.', permissions: ['app:view', 'chat:use', 'memory:edit', 'tasks:edit', 'tritium:view', 'creator:use'] },
  viewer: { label: 'Viewer', description: 'Read-only dashboards.', permissions: ['app:view', 'tritium:view'] }
}

export const roleCan = (role, perm) => {
  if (!perm) return true
  const p = ROLES[role]?.permissions || []
  return p.includes('*') || p.includes(perm)
}

/* ---------------- adapters ---------------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const DEMO_USER = { id: 'u_scott', name: 'Scott Venable', email: 'scott@solorion.dev', role: 'owner' }

export const ADAPTERS = {
  demo: {
    label: 'Demo (local)',
    async signIn({ email, password }) {
      await wait(600)
      if (!password) throw new Error('Enter your password')
      if (password === 'wrong') throw new Error('Incorrect email or password')
      return { mfaRequired: true, ticket: btoa(email) }
    },
    async verifyMfa({ ticket, code }) {
      await wait(500)
      if (!/^\d{6}$/.test(code)) throw new Error('Enter all 6 digits')
      const email = atob(ticket)
      return { user: { ...DEMO_USER, email, name: email === DEMO_USER.email ? DEMO_USER.name : email.split('@')[0] }, token: `demo.${Math.random().toString(36).slice(2)}` }
    },
    async signOut() { await wait(150) }
  },
  http: {
    label: 'HTTP (your backend)',
    async signIn({ email, password }, cfg) {
      const r = await post(`${cfg.authUrl}/login`, { email, password })
      return r.mfaRequired ? { mfaRequired: true, ticket: r.ticket } : { user: r.user, token: r.token }
    },
    async verifyMfa({ ticket, code }, cfg) { return post(`${cfg.authUrl}/mfa`, { ticket, code }) },
    async signOut(session, cfg) { await post(`${cfg.authUrl}/logout`, {}, session?.token).catch(() => {}) }
  }
}
async function post(url, body, token) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body), credentials: 'include' })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.message || `Auth server responded ${res.status}`)
  return json
}

/* ---------------- session storage ---------------- */
const KEY = `${APP.id}.session`
const OUT = `${APP.id}.signedOut`
function loadSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null')
    if (raw && raw.expiresAt > Date.now()) return raw
  } catch { /* ignore */ }
  // First visit in demo: start signed in so the template looks complete.
  if (!localStorage.getItem(OUT)) return { user: DEMO_USER, token: 'demo.seed', expiresAt: Date.now() + 8 * 36e5, provider: 'demo' }
  return null
}
function saveSession(s, remember = true) {
  localStorage.removeItem(KEY); sessionStorage.removeItem(KEY)
  if (s) (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s))
}

/* ---------------- provider ---------------- */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { settings } = useSettings()
  const cfg = settings.auth
  const adapter = ADAPTERS[cfg.provider] || ADAPTERS.demo
  const [session, setSession] = useState(loadSession)
  const [pending, setPending] = useState(null) // { ticket, email, remember }

  useEffect(() => { if (session) saveSession(session, session.remember !== false) }, [session])

  // Expire sessions while the app is open.
  useEffect(() => {
    if (!session) return
    const ms = session.expiresAt - Date.now()
    const id = setTimeout(() => { setSession(null); saveSession(null); notify({ title: 'Session expired', body: 'Please sign in again.', tone: 'warning' }) }, Math.max(0, Math.min(ms, 2 ** 31 - 1)))
    return () => clearTimeout(id)
  }, [session])

  const start = useCallback((res, remember) => {
    const s = { user: res.user, token: res.token, provider: cfg.provider, remember, expiresAt: Date.now() + cfg.sessionHours * 36e5 }
    localStorage.removeItem(OUT)
    setSession(s); setPending(null)
    return s
  }, [cfg.provider, cfg.sessionHours])

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    const res = await adapter.signIn({ email, password }, cfg)
    if (res.mfaRequired && cfg.mfa) { setPending({ ticket: res.ticket, email, remember }); return { mfaRequired: true } }
    if (res.mfaRequired) return { session: start(await adapter.verifyMfa({ ticket: res.ticket, code: '000000' }, cfg), remember) }
    return { session: start(res, remember) }
  }, [adapter, cfg, start])

  const verifyMfa = useCallback(async (code) => {
    if (!pending) throw new Error('No sign-in in progress')
    return start(await adapter.verifyMfa({ ticket: pending.ticket, code }, cfg), pending.remember)
  }, [adapter, cfg, pending, start])

  const signOut = useCallback(async () => {
    await adapter.signOut(session, cfg)
    localStorage.setItem(OUT, '1')
    saveSession(null); setSession(null); setPending(null)
  }, [adapter, cfg, session])

  /** Demo helper: preview the app as another role. */
  const setRole = useCallback((role) => setSession((s) => (s ? { ...s, user: { ...s.user, role } } : s)), [])

  const value = useMemo(() => {
    const user = session?.user || null
    const role = user?.role || 'guest'
    return {
      user, session, role, pending, provider: cfg.provider,
      status: user ? 'authenticated' : pending ? 'mfa' : 'anonymous',
      token: session?.token || null,
      can: (perm) => (user ? roleCan(role, perm) : !cfg.required && roleCan('viewer', perm)),
      signIn, verifyMfa, signOut, setRole, cancelMfa: () => setPending(null)
    }
  }, [session, pending, cfg.provider, cfg.required, signIn, verifyMfa, signOut, setRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

/* ---------------- guards ---------------- */
export function RequireAuth({ children }) {
  const { settings } = useSettings()
  const { status } = useAuth()
  const loc = useLocation()
  if (settings.auth.required && status !== 'authenticated') {
    return <Navigate to={`/signin?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  }
  return children
}

export function Forbidden({ perm }) {
  const t = useT()
  const { role } = useAuth()
  return (
    <Card>
      <EmptyState icon={Lock} title={t('forbidden.title')}
        action={<Link className="btn secondary" to="/settings?tab=access">{t('forbidden.switch')}</Link>}>
        {t('forbidden.desc', { role: ROLES[role]?.label || role, perm })} <Badge mono>{perm}</Badge>
      </EmptyState>
    </Card>
  )
}

export function RequirePermission({ perm, children }) {
  const { can } = useAuth()
  return can(perm) ? children : <Forbidden perm={perm} />
}

export function Can({ perm, children, fallback = null }) {
  const { can } = useAuth()
  return can(perm) ? children : fallback
}
