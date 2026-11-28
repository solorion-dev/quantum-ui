/* Demos for the app-infrastructure layer: forms, data, notifications, i18n, access, errors, version. */
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { RefreshCw, Bomb, Bell, ShieldCheck, Lock, Check, X, Globe, Zap } from 'lucide-react'
import { Demo } from '../Demo'
import {
  Card, CardHeader, CardBody, Button, Badge, Alert, Skeleton, Select, Slider, Field, Segmented, DescriptionList, Input, Kbd, Switch,
  Form, FormField, FormSubmit, FormError, useZodForm, z
} from '../../components/ui'
import { useModels, keys, setDemoChaos, getDemoChaos } from '../../lib/query'
import { notify, useNotifications, requestSystemPermission, systemPermission } from '../../lib/notifications'
import { useI18n } from '../../lib/i18n'
import { useSettings } from '../../lib/settings'
import { useAuth, Can, ROLES, PERMISSIONS, roleCan } from '../../lib/auth'
import { ErrorBoundary } from '../../components/system/ErrorBoundary'
import { errorLog } from '../../lib/errors'
import { AppVersion, AppVersionDetails, ChannelSwitcher, ChannelPill } from '../../components/system/AppVersion'
import { BUILD, versionLabel, versionPayload } from '../../lib/version'
import { UpdateBannerView, ReleaseNotesDialog } from '../../components/system/UpdatePopup'

/* ---------------- Validated forms ---------------- */
const agentSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters').max(24, 'At most 24 characters').regex(/^[A-Za-z][\w-]*$/, 'Letters first; letters, digits, - and _ only'),
  email: z.email('Enter a valid email'),
  model: z.string().min(1, 'Pick a model'),
  channel: z.enum(['stable', 'experimental', 'development']),
  budget: z.number().min(1).max(64),
  tools: z.boolean(),
  terms: z.literal(true, { error: 'Required' })
})

export function ValidationDemo() {
  const form = useZodForm(agentSchema, { defaultValues: { name: '', email: '', model: '', channel: 'stable', budget: 8, tools: true, terms: false } })
  const save = async (v) => {
    await new Promise((r) => setTimeout(r, 900))
    if (v.name.toLowerCase() === 'photon') throw { fields: { name: 'An agent named Photon already exists' } }
    if (v.name.toLowerCase() === 'offline') throw new Error('Quantum is unreachable (simulated server error)')
    toast.success(`${v.name} registered`, { description: `${v.model} · ${v.channel} · ${v.budget} GB` })
    form.reset()
  }
  return (
    <>
      <Demo title="Schema-validated form" description="Zod schema → React Hook Form → kit controls. Try the name “Photon” (server field error) or “offline” (server error)." stage="col"
        code={`const schema = z.object({\n  name: z.string().min(2),\n  email: z.email(),\n  model: z.string().min(1, 'Pick a model'),\n  terms: z.literal(true)\n})\nconst form = useZodForm(schema, { defaultValues })\n\n<Form form={form} onSubmit={save}>\n  <FormField name="name" label="Name" />\n  <FormField name="model" label="Model" control="select" options={models} />\n  <FormField name="terms" control="checkbox" label="I agree" />\n  <FormError />\n  <FormSubmit>Register</FormSubmit>\n</Form>\n\n// throw { fields: { name: 'Taken' } } from onSubmit for server field errors`}>
        <Card className="mid" style={{ margin: '0 auto', width: '100%' }}>
          <CardHeader title="Register an agent" description="Validation runs on blur, then on every change." />
          <CardBody>
            <Form form={form} onSubmit={save} className="stack lg">
              <div className="grid c2">
                <FormField name="name" label="Name" placeholder="Nova" />
                <FormField name="email" label="Owner email" type="email" placeholder="scott@solorion.dev" />
              </div>
              <FormField name="model" label="Model" control="select" placeholder="Choose a model"
                options={[{ value: 'qwen2.5:14b', label: 'qwen2.5:14b' }, { value: 'llama3.1:8b', label: 'llama3.1:8b' }, { value: 'mistral-nemo', label: 'mistral-nemo' }]} />
              <FormField name="channel" label="Release channel" control="segmented"
                options={[{ value: 'stable', label: 'Stable' }, { value: 'experimental', label: 'Experimental' }, { value: 'development', label: 'Dev' }]} />
              <FormField name="budget" label="VRAM budget" control="slider" min={1} max={64} step={1} extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{form.watch('budget')} GB</span>} />
              <FormField name="tools" control="switch" label="Allow MCP tools" description="Agents can call Quantum Hub tools." />
              <FormField name="terms" control="checkbox" label="I understand agents run with my permissions" />
              <FormError />
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <Button type="button" variant="ghost" onClick={() => form.reset()}>Reset</Button>
                <FormSubmit>Register agent</FormSubmit>
              </div>
            </Form>
          </CardBody>
        </Card>
      </Demo>
    </>
  )
}

/* ---------------- Data fetching ---------------- */
export function DataDemo() {
  const qc = useQueryClient()
  const { settings } = useSettings()
  const [chaos, setChaos] = useState(getDemoChaos)
  const q = useModels()
  const change = (patch) => { setDemoChaos(patch); setChaos(getDemoChaos()) }
  return (
    <>
      <Demo title="Cached queries" description="useModels() — cached for 30 s, deduplicated across every component that asks for it, retried once on failure."
        controls={
          <div className="grid c2" style={{ width: '100%' }}>
            <Field label="Simulated latency" extra={<span className="mono subtle">{chaos.latency} ms</span>}><Slider value={chaos.latency} min={0} max={3000} step={50} onValueChange={(v) => change({ latency: v })} /></Field>
            <Field label="Failure rate" extra={<span className="mono subtle">{Math.round(chaos.failRate * 100)}%</span>}><Slider value={chaos.failRate * 100} min={0} max={100} step={5} onValueChange={(v) => change({ failRate: v / 100 })} /></Field>
          </div>
        }
        code={`const { data, isPending, isError, error, refetch, isFetching } = useModels()\n\n// invalidate after a mutation\nqueryClient.invalidateQueries({ queryKey: keys.models })`} stage="col">
        <div className="mid stack" style={{ margin: '0 auto', width: '100%' }}>
          <div className="row between">
            <div className="row" style={{ gap: 6 }}>
              <Badge variant="outline" dot={q.isFetching ? 'live' : true}>{q.isPending ? 'pending' : q.isError ? 'error' : q.isFetching ? 'refetching' : 'success'}</Badge>
              <Badge variant="outline">{settings.server.demoMode ? 'demo data' : 'live server'}</Badge>
              {q.dataUpdatedAt > 0 && <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>updated {new Date(q.dataUpdatedAt).toLocaleTimeString()}</span>}
            </div>
            <div className="row" style={{ gap: 6 }}>
              <Button size="sm" variant="outline" onClick={() => q.refetch()} loading={q.isFetching}><RefreshCw />Refetch</Button>
              <Button size="sm" variant="ghost" onClick={() => qc.resetQueries({ queryKey: keys.models })}>Reset cache</Button>
            </div>
          </div>
          {q.isPending && <Card><CardBody className="stack">{[0, 1, 2, 3].map((i) => <Skeleton key={i} h={18} />)}</CardBody></Card>}
          {q.isError && <Alert tone="danger" title="Couldn’t load models" action={<Button size="sm" variant="outline" onClick={() => q.refetch()}>Retry</Button>}>{q.error.message}</Alert>}
          {q.data && (
            <Card>
              <div className="table-wrap" style={{ border: 0 }}>
                <table className="table">
                  <thead><tr><th>Model</th><th>Family</th><th style={{ textAlign: 'right' }}>Status</th></tr></thead>
                  <tbody>{q.data.slice(0, 6).map((m) => <tr key={m.id}><td className="mono">{m.id}</td><td className="muted">{m.family}</td><td style={{ textAlign: 'right' }}><Badge variant={m.loaded ? 'solid' : 'outline'}>{m.loaded ? 'loaded' : 'idle'}</Badge></td></tr>)}</tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </Demo>
      <Demo title="API client" description="createApiClient() — timeouts, retries with backoff for GET, typed ApiError, bearer tokens from the session."
        code={`const api = createApiClient({ baseUrl, getToken: () => token, timeout: 15000, retries: 2 })\n\ntry {\n  const models = await api.get('/models', { signal })\n  await api.post('/agents', { name: 'Nova' })\n} catch (e) {\n  if (e instanceof ApiError && e.status === 401) signOut()\n}`}>
        <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Inside components, prefer <code className="mono">useApi()</code> — it is wired to Settings → Server and the signed-in session.</span>
      </Demo>
    </>
  )
}

/* ---------------- Notifications ---------------- */
export function NotificationsDemo() {
  const { items, unread } = useNotifications()
  const [perm, setPerm] = useState(systemPermission)
  const fire = (tone) => notify({
    tone,
    title: { info: 'Model pulled', success: 'Backup complete', warning: 'Storage above 85%', danger: 'Embedder crashed' }[tone],
    body: { info: 'qwen2.5:14b is ready on Tritium.', success: 'Memory snapshot saved to /mnt/red-drive.', warning: '/mnt/red-drive is at 87%.', danger: 'The Hive embedder exited with code 137.' }[tone],
    source: 'Kit demo', href: tone === 'warning' ? '/app/tritium' : undefined
  })
  return (
    <>
      <Demo title="notify()" description="One call shows a toast and records it in the bell menu (persisted per app). Open the bell in the top bar."
        code={`import { notify } from '@/lib/notifications'\n\nnotify({ title: 'Backup complete', body: '…', tone: 'success', href: '/app/tritium' })\nnotify({ title: 'Quiet', toast: false })          // inbox only\nnotify({ title: 'Done', system: true })           // also an OS notification\nnotify({ title: 'GPU hot', dedupeKey: 'gpu-temp' }) // replaces older duplicates`}>
        {['info', 'success', 'warning', 'danger'].map((t) => <Button key={t} variant="outline" onClick={() => fire(t)}><Bell />{t}</Button>)}
        <Button variant="ghost" onClick={() => notify({ title: 'Silent entry', body: 'Recorded without a toast.', toast: false })}>Inbox only</Button>
      </Demo>
      <Demo title="State" stage="col">
        <div className="mid" style={{ margin: '0 auto', width: '100%' }}>
          <DescriptionList items={[['Stored', `${items.length} notifications`], ['Unread', String(unread)], ['System permission', perm]]} />
          <div className="row" style={{ marginTop: 12 }}>
            <Button size="sm" variant="outline" disabled={perm === 'granted' || perm === 'unsupported'} onClick={async () => setPerm(await requestSystemPermission())}>Enable OS notifications</Button>
            <Button size="sm" variant="ghost" disabled={perm !== 'granted'} onClick={() => notify({ title: 'Hello from Quantum', body: 'This is a system notification.', system: true })}>Send OS notification</Button>
          </div>
        </div>
      </Demo>
    </>
  )
}

/* ---------------- i18n ---------------- */
export function I18nDemo() {
  const { settings, update } = useSettings()
  const { t, format, locale, locales } = useI18n()
  const [count, setCount] = useState(3)
  const now = Date.now()
  return (
    <>
      <Demo title="Locale" description="Switching here is the same as Settings → Region. Labels across the shell update instantly."
        controls={<Select value={settings.locale} onValueChange={(v) => update({ locale: v })} options={[{ value: 'auto', label: `Auto (browser: ${navigator.language})` }, ...Object.entries(locales).map(([k, l]) => ({ value: k, label: `${l.native} · ${l.label}` }))]} />}
        code={`const { t, format } = useI18n()\n\nt('auth.signInTo', { app: 'Quantum' })\nt('notif.unread', { count: 3 })   // plural rules via Intl.PluralRules\nformat.currency(1234.5)\nformat.relative(Date.now() - 36e5)  // "1 hour ago"\nformat.bytes(9.6e9)`} stage="col">
        <div className="mid" style={{ margin: '0 auto', width: '100%' }}>
          <DescriptionList items={[
            ['Resolved locale', <span className="mono">{locale}</span>],
            ["t('auth.signInTo')", t('auth.signInTo', { app: settings.brand.app })],
            ["t('notif.unread')", <span className="row" style={{ gap: 8 }}>{t('notif.unread', { count })}<Button size="sm" variant="ghost" onClick={() => setCount((c) => (c + 1) % 4)}>count = {count}</Button></span>],
            ["t('forbidden.title')", t('forbidden.title')],
            ['Number', format.number(1234567.891)],
            ['Compact', format.compact(48100)],
            ['Percent', format.percent(0.873, 1)],
            ['Currency', format.currency(1299.5, 'EUR')],
            ['Date & time', format.dateTime(now)],
            ['Relative', `${format.relative(now - 36e5 * 3)} · ${format.relative(now + 864e5 * 2)}`],
            ['Bytes', format.bytes(9.6e9)],
            ['List', format.list(['Quantum', 'Tritium', 'Solorion'])]
          ]} />
        </div>
      </Demo>
      <Demo title="Adding a language" code={`// src/locales/index.js\nconst pt = { 'nav.overview': 'Visão geral', … }\nexport const LOCALES = { …, pt: { label: 'Portuguese', native: 'Português', dict: pt } }\n// Missing keys fall back to English, then to the key itself.`}>
        <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}><Globe style={{ width: 14, verticalAlign: -2 }} /> {Object.keys(locales).length} locales ship with the template.</span>
      </Demo>
    </>
  )
}

/* ---------------- Access control ---------------- */
export function AccessDemo() {
  const { user, role, can, setRole, status } = useAuth()
  const perms = Object.keys(PERMISSIONS)
  return (
    <>
      <Demo title="Current session" description={user ? 'Switch roles to see guarded UI, nav locks and route guards change live.' : 'Sign in to switch roles.'}
        controls={<Segmented value={role} onValueChange={(r) => { setRole(r); toast(`Viewing as ${ROLES[r].label}`) }} options={Object.entries(ROLES).map(([k, r]) => ({ value: k, label: r.label }))} />}
        code={`const { user, can } = useAuth()\n\n<Can perm="models:manage" fallback={<Badge>Read-only</Badge>}>\n  <Button>Delete model</Button>\n</Can>\n\n// app.config.js — routes are guarded automatically\n{ id: 'models', path: '/app/models', permission: 'models:manage', … }`} stage="col">
        <div className="mid stack" style={{ margin: '0 auto', width: '100%' }}>
          <DescriptionList items={[['Status', status], ['User', user ? `${user.name} · ${user.email}` : '—'], ['Role', ROLES[role]?.label || role]]} />
          <Card>
            <CardBody className="stack">
              <div className="row between"><span>Restart a service</span><Can perm="tritium:admin" fallback={<Badge variant="outline"><Lock style={{ width: 11 }} />Admin only</Badge>}><Button size="sm" variant="outline" onClick={() => toast.success('Restarting ollama…')}><Zap />Restart</Button></Can></div>
              <div className="row between"><span>Delete a model</span><Can perm="models:manage" fallback={<Badge variant="outline"><Lock style={{ width: 11 }} />No permission</Badge>}><Button size="sm" variant="danger">Delete</Button></Can></div>
              <div className="row between"><span>Use the Frontend Creator</span>{can('creator:use') ? <Badge><Check style={{ width: 11 }} />Allowed</Badge> : <Badge variant="outline"><X style={{ width: 11 }} />Denied</Badge>}</div>
            </CardBody>
          </Card>
        </div>
      </Demo>
      <Demo title="Role matrix" stage="col">
        <div className="table-wrap" style={{ width: '100%' }}>
          <table className="table perm-table">
            <thead><tr><th>Permission</th>{Object.values(ROLES).map((r) => <th key={r.label}>{r.label}</th>)}</tr></thead>
            <tbody>{perms.map((p) => (
              <tr key={p}><td><div className="mono" style={{ fontSize: 'var(--fs-xs)' }}>{p}</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{PERMISSIONS[p]}</div></td>
                {Object.keys(ROLES).map((r) => <td key={r}>{roleCan(r, p) ? <Check className="yes" /> : <X className="no" />}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </Demo>
    </>
  )
}

/* ---------------- Error boundaries ---------------- */
function Bomb_({ armed }) {
  if (armed) throw new Error('Widget exploded while rendering (demo)')
  return <div className="center muted" style={{ padding: 24, gap: 8 }}><ShieldCheck style={{ width: 16 }} />Widget is healthy</div>
}
export function ErrorsDemo() {
  const [armed, setArmed] = useState(false)
  const [, force] = useState(0)
  return (
    <>
      <Demo title="Contained failures" description="A crash inside a boundary only replaces that widget. Every route and the Creator canvas are wrapped by default."
        controls={<div className="row"><Button size="sm" variant="danger" onClick={() => setArmed(true)} disabled={armed}><Bomb />Throw</Button><Button size="sm" variant="ghost" onClick={() => setArmed(false)}>Disarm</Button></div>}
        code={`<ErrorBoundary name="gpu-chart" compact resetKeys={[serverId]}>\n  <GpuChart />\n</ErrorBoundary>\n\n// errors are reported via lib/errors.js — plug in your own transport:\nsetErrorTransport((entry) => fetch('/hub/errors', { method: 'POST', body: JSON.stringify(entry) }))`} stage="col">
        <div className="mid" style={{ margin: '0 auto', width: '100%' }}>
          <ErrorBoundary name="kit-demo" compact resetKeys={[armed]}>
            <Card><Bomb_ armed={armed} /></Card>
          </ErrorBoundary>
        </div>
      </Demo>
      <Demo title="Error log" stage="col" controls={<Button size="sm" variant="ghost" onClick={() => force((n) => n + 1)}><RefreshCw />Refresh</Button>}>
        <div className="mid" style={{ margin: '0 auto', width: '100%' }}>
          {errorLog().length === 0 ? <span className="subtle">No errors recorded this session.</span> : (
            <div className="stack sm">{errorLog().slice(0, 5).map((e, i) => <div key={i} className="row between" style={{ fontSize: 'var(--fs-sm)' }}><span className="mono truncate">{e.message}</span><Badge variant="outline">{e.source}</Badge></div>)}</div>
          )}
        </div>
      </Demo>
    </>
  )
}

/* ---------------- App version ---------------- */
const VARIANTS = [
  { value: 'text', label: 'Text' },
  { value: 'badge', label: 'Badge' },
  { value: 'tag', label: 'Tag' },
  { value: 'footer', label: 'Footer' },
  { value: 'full', label: 'Full' }
]

export function VersionDemo() {
  const [variant, setVariant] = useState('badge')
  return (
    <>
      <Demo title="Automatic version display" description="Drop <AppVersion/> anywhere. The data is injected at build time, and a new version is stamped on every git commit."
        controls={<Segmented size="sm" value={variant} onValueChange={setVariant} options={VARIANTS} />}
        code={`import { AppVersion } from './components/system/AppVersion'\n\n<AppVersion variant="${variant}" />${variant === 'tag' ? '\n// links + update pill: <AppVersion variant="tag" as={Link} to="/settings?tab=about" />' : ''}`}>
        <div style={{ minWidth: variant === 'tag' ? 240 : undefined }}><AppVersion variant={variant} /></div>
      </Demo>

      <Demo title="Channels" description="stable (main, master) · rc (staging, rc/*) · exp (exp/*, feat/*) · dev (everything else). Resolved from the branch being built."
        code={`<ChannelPill channel="exp" />\n\n// switcher appears once version.config.json → channels.urls lists another deployment\n<ChannelSwitcher />`}>
        <div className="row wrap" style={{ gap: 8 }}>{['stable', 'rc', 'exp', 'dev'].map((c) => <ChannelPill key={c} channel={c} />)}</div>
        <ChannelSwitcher fallback={<span className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>No other channel URLs configured</span>} />
      </Demo>

      <Demo title="Build details" description="For the Settings → About drawer. Pass extra rows with rows={[[label, value]]}." stage="col"
        code={`<AppVersionDetails />\n\n// strings for your own UI\nimport { BUILD, versionLabel } from './lib/version'\nversionLabel()                // "${versionLabel({ dev: false })}"\nversionLabel({ full: true })  // "${BUILD.full}"`}>
        <div className="mid" style={{ margin: '0 auto', width: '100%' }}><AppVersionDetails /></div>
      </Demo>

      <UpdatePopupDemo />

      <Demo title="/api/version payload" description="The shared schema from the Quantum Versioning & Build Standard. The frontend publishes the same fields in /version.json." stage="col"
        code={`// Node backends\nimport { resolveBuildInfo, payloadOf } from './scripts/versioning.mjs'\napp.get('/api/version', (req, res) => res.json(payloadOf(resolveBuildInfo('.'))))`}>
        <pre className="mono" style={{ margin: 0, fontSize: 'var(--fs-sm)', whiteSpace: 'pre-wrap', width: '100%' }}>{JSON.stringify(versionPayload(), null, 2)}</pre>
      </Demo>
    </>
  )
}

const UPDATE_PHASES = [
  { value: 'available', label: 'Available' },
  { value: 'installing', label: 'Installing' },
  { value: 'ready', label: 'Ready' },
  { value: 'error', label: 'Failed' }
]
const DEMO_RELEASE = {
  version: 'v2026.12.01.1-stable', name: 'Quantum v2026.12.01.1-stable', publishedAt: '2026-12-01T09:30:00Z', size: 2.3 * 1048576,
  url: 'https://github.com/solorion-dev/quantum-ui/releases',
  notes: '## Highlights\n\n- **Bottom navigation** on phones: four destinations plus More\n- Update popup with release notes and live install progress\n\n## Fixes\n\n- Faster cold start on Tritium'
}

function UpdatePopupDemo() {
  const [phase, setPhase] = useState('available')
  const [server, setServer] = useState(true)
  const [notes, setNotes] = useState(false)
  const [pct, setPct] = useState(0.42)
  const next = { available: 'installing', installing: 'ready', ready: 'available', error: 'installing' }
  return (
    <Demo title="Update popup" description="New GitHub releases surface here: notes, install progress from the server updater, then reload. Without a server updater, Update becomes View release."
      stage="col"
      controls={<div className="row wrap" style={{ gap: 10 }}>
        <Segmented size="sm" value={phase} onValueChange={setPhase} options={UPDATE_PHASES} />
        <Switch size="sm" label="Server updater" checked={server} onCheckedChange={setServer} />
        {phase === 'installing' && <Button size="sm" variant="outline" onClick={() => setPct((p) => (p >= 1 ? 0.1 : Math.min(1, p + 0.2)))}>+20%</Button>}
      </div>}
      code={`// in the app shell (already wired up)\n<UpdatePopup />\n\n// state + actions\nimport { useUpdater } from './lib/updater'\nconst u = useUpdater() // { phase, release, progress, server, check, install, reload, snooze, retry }`}>
      <div style={{ width: '100%', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <UpdateBannerView phase={phase} app="Quantum" release={DEMO_RELEASE} step="downloading" progress={phase === 'installing' ? pct : null}
          error="checksum mismatch for quantum-v2026.12.01.1-stable.tar.gz" canInstall={server}
          onInstall={() => setPhase(server ? 'installing' : phase)} onLater={() => toast('Hidden for 6 hours')} onReload={() => toast('Reloading onto the new version')}
          onRetry={() => setPhase(next.error)} onNotes={() => setNotes(true)} />
      </div>
      <ReleaseNotesDialog open={notes} onOpenChange={setNotes} release={DEMO_RELEASE} />
    </Demo>
  )
}
