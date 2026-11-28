import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Palette, Type, LayoutGrid, Waves, Play, Sparkle, Server, Wrench, Check, Sun, Moon, Monitor, RotateCcw, Upload, Download, Trash2, Plug, Eye, EyeOff, Copy, ImageUp, ShieldCheck, Languages, LogOut, BellRing, Info } from 'lucide-react'
import { useSettings, PALETTES, ACCENTS, FONTS, DENSITIES, DEFAULTS, resolveMotion } from '../lib/settings'
import { testConnection } from '../lib/quantum'
import { useAuth, ROLES, PERMISSIONS, ADAPTERS, roleCan } from '../lib/auth'
import { useI18n, LOCALES, resolveLocale } from '../lib/i18n'
import { requestSystemPermission, systemPermission, notify } from '../lib/notifications'
import { PageHeader, Card, CardHeader, CardBody, CardFooter, Button, Badge, Select, Slider, Switch, Segmented, Field, Input, InputGroup, Textarea, AlertDialog, Alert, Progress, Avatar, Checkbox, CodeBlock, cx } from '../components/ui'
import { BrandMark, HorizonMark, Wordmark } from '../components/brand/Logo'
import AboutTab from './settings/AboutTab'
import { Stagger, Loader, AnimatedNumber, StatusIcon, Swap } from '../motion'

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'typography', label: 'Typography', icon: Type },
  { id: 'layout', label: 'Layout & sizing', icon: LayoutGrid },
  { id: 'motion', label: 'Motion', icon: Waves },
  { id: 'brand', label: 'Brand', icon: Sparkle },
  { id: 'server', label: 'Server', icon: Server },
  { id: 'access', label: 'Account & access', icon: ShieldCheck },
  { id: 'region', label: 'Language & region', icon: Languages },
  { id: 'advanced', label: 'Import / export', icon: Wrench },
  { id: 'about', label: 'About', icon: Info }
]

function Row({ label, desc, children, stacked }) {
  return (
    <div className={cx('setting-row', stacked && 'stacked')}>
      <div><span className="label">{label}</span>{desc && <div className="desc">{desc}</div>}</div>
      <div>{children}</div>
    </div>
  )
}
function SliderRow({ value, onChange, min, max, step = 1, fmt = (v) => v, label }) {
  return (
    <div className="slider-row">
      <Slider value={value} min={min} max={max} step={step} onValueChange={onChange} aria-label={label} />
      <output>{fmt(value)}</output>
    </div>
  )
}
function SectionCard({ title, description, section, children }) {
  const { reset } = useSettings()
  return (
    <Card>
      <CardHeader title={title} description={description}
        action={section && <Button variant="ghost" size="sm" onClick={() => { reset(section); toast(`${title} reset to defaults`) }}><RotateCcw />Reset</Button>} />
      <CardBody style={{ paddingTop: 6, paddingBottom: 6 }}>{children}</CardBody>
    </Card>
  )
}

/* Palette preview chips computed from h/s like tokens.css does */
const chip = (h, s, l) => `hsl(${h} ${s}% ${l}%)`

function Appearance() {
  const { settings: s, update, setMode } = useSettings()
  return (
    <div className="stack lg">
      <SectionCard title="Theme" description="Light, dark or follow your OS." section="appearance">
        <Row label="Mode" stacked>
          <div className="choice-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor]].map(([k, l, I]) => {
              const dark = k === 'dark'
              const bg = dark ? '#151515' : '#fafafa', side = dark ? '#1d1d1d' : '#f0f0f0', line = dark ? '#3a3a3a' : '#d8d8d8', body = dark ? '#1a1a1a' : '#ffffff'
              return (
                <button key={k} className="choice mode-card" aria-pressed={s.mode === k} onClick={(e) => setMode(k, e)}>
                  <div className="mode-thumb" style={{ background: k === 'system' ? 'linear-gradient(135deg, #fafafa 50%, #151515 50%)' : bg }}>
                    <div className="side" style={{ background: k === 'system' ? 'transparent' : side }} />
                    <div className="body" style={{ background: k === 'system' ? 'transparent' : body }}>
                      <div className="line" style={{ background: line, width: '70%' }} /><div className="line" style={{ background: line, width: '45%' }} />
                    </div>
                  </div>
                  <span className="choice-name"><span className="row" style={{ gap: 6 }}><I />{l}</span>{s.mode === k && <Check />}</span>
                </button>
              )
            })}
          </div>
        </Row>
        <Row label="Color scheme" desc="Monochrome palettes — a single hue tints the whole neutral scale." stacked>
          <div className="choice-grid">
            {Object.entries(PALETTES).map(([k, p]) => (
              <button key={k} className="choice" aria-pressed={s.palette === k} onClick={() => update({ palette: k })} title={p.note}>
                <div className="palette-chips">{[97, 90, 70, 45, 22, 9].map((l) => <span key={l} style={{ background: chip(p.h, p.s, l) }} />)}</div>
                <span className="choice-name">{p.label}{s.palette === k && <Check />}</span>
              </button>
            ))}
          </div>
        </Row>
        <Row label="Accent" desc="Monochrome keeps the foreground as the accent. Or add a single restrained color.">
          <div className="row wrap" style={{ gap: 10 }}>
            {Object.entries(ACCENTS).map(([k, a]) => (
              <button key={k} className="accent-dot" aria-pressed={s.accent === k} aria-label={a.label} title={a.label} onClick={() => update({ accent: k })}
                style={{ background: a.value || 'linear-gradient(135deg, var(--fg) 50%, var(--bg) 50%)' }}>
                {s.accent === k && a.value && <Check />}
              </button>
            ))}
            <label className="accent-dot" aria-pressed={s.accent === 'custom'} title="Custom" style={{ background: s.customAccent, position: 'relative', overflow: 'hidden' }}>
              <input type="color" value={s.customAccent} onChange={(e) => update({ accent: 'custom', customAccent: e.target.value })} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} aria-label="Custom accent" />
              {s.accent === 'custom' ? <Check /> : <span style={{ fontSize: 14, fontWeight: 700 }}>+</span>}
            </label>
          </div>
        </Row>
        <Row label="Status colors" desc="Muted hues for success/warning/danger, or pure monochrome.">
          <Segmented value={s.statusColor} onValueChange={(v) => update({ statusColor: v })} options={[{ value: 'muted', label: 'Muted color' }, { value: 'mono', label: 'Monochrome' }]} />
        </Row>
        <Row label="High contrast" desc="Stronger borders and text for accessibility.">
          <Switch checked={s.contrast === 'high'} onCheckedChange={(v) => update({ contrast: v ? 'high' : 'normal' })} aria-label="High contrast" />
        </Row>
      </SectionCard>
    </div>
  )
}

function Typography() {
  const { settings: s, update } = useSettings()
  const opts = (group) => Object.entries(FONTS[group]).map(([value, label]) => ({ value, label }))
  return (
    <SectionCard title="Typography" description="Self-hosted open-source fonts (Fontsource, OFL)." section="typography">
      <Row label="Interface font" desc="Body text, controls and navigation.">
        <Select value={s.fontSans} onValueChange={(v) => update({ fontSans: v })} options={opts('sans')} />
      </Row>
      <Row label="Heading font" desc="Titles and display text.">
        <Select value={s.fontHeading} onValueChange={(v) => update({ fontHeading: v })} options={opts('heading')} />
      </Row>
      <Row label="Monospace font" desc="Code, IDs and numbers.">
        <Select value={s.fontMono} onValueChange={(v) => update({ fontMono: v })} options={opts('mono')} />
      </Row>
      <Row label="Font pairing preview" stacked>
        <div className="choice-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
          {Object.entries(FONTS.heading).map(([k, l]) => (
            <button key={k} className="choice" aria-pressed={s.fontHeading === k} onClick={() => update({ fontHeading: k })}>
              <span className="font-sample" style={{ fontFamily: `'${k}'` }}>Aa</span>
              <span className="choice-name">{l}{s.fontHeading === k && <Check />}</span>
            </button>
          ))}
        </div>
      </Row>
      <Row label="Base size" desc="Scales all text."><SliderRow value={s.fontSize} min={12} max={19} onChange={(v) => update({ fontSize: v })} fmt={(v) => `${v}px`} label="Base size" /></Row>
      <Row label="Heading scale" desc="Ratio between heading levels."><SliderRow value={s.headingScale} min={1.1} max={1.5} step={0.025} onChange={(v) => update({ headingScale: v })} fmt={(v) => v.toFixed(3)} label="Heading scale" /></Row>
      <Row label="Heading weight">
        <Segmented value={String(s.headingWeight)} onValueChange={(v) => update({ headingWeight: Number(v) })} options={[400, 500, 600, 700].map((w) => ({ value: String(w), label: String(w) }))} />
      </Row>
      <Row label="Line height"><SliderRow value={s.lineHeight} min={1.3} max={1.9} step={0.05} onChange={(v) => update({ lineHeight: v })} fmt={(v) => v.toFixed(2)} label="Line height" /></Row>
      <Row label="Letter spacing"><SliderRow value={s.letterSpacing} min={-0.03} max={0.05} step={0.005} onChange={(v) => update({ letterSpacing: v })} fmt={(v) => `${v.toFixed(3)}em`} label="Letter spacing" /></Row>
    </SectionCard>
  )
}

function LayoutTab() {
  const { settings: s, update } = useSettings()
  return (
    <SectionCard title="Layout & sizing" description="Element sizes, spacing and structure." section="layout">
      <Row label="Density" desc="Scales padding, gaps and control heights.">
        <Segmented value={s.density} onValueChange={(v) => update({ density: v })} options={Object.keys(DENSITIES).map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))} />
      </Row>
      <Row label="Corner radius" desc="0 for sharp, technical edges.">
        <div className="stack sm">
          <SliderRow value={s.radius} min={0} max={20} onChange={(v) => update({ radius: v })} fmt={(v) => `${v}px`} label="Radius" />
          <div className="row" style={{ gap: 6 }}>{[0, 4, 8, 12, 16].map((r) => <Button key={r} size="sm" variant={s.radius === r ? 'primary' : 'outline'} onClick={() => update({ radius: r })}>{r}</Button>)}</div>
        </div>
      </Row>
      <Row label="Border width"><Segmented value={String(s.borderWidth)} onValueChange={(v) => update({ borderWidth: Number(v) })} options={[{ value: '0.5', label: 'Hairline' }, { value: '1', label: '1px' }, { value: '1.5', label: '1.5px' }, { value: '2', label: '2px' }]} /></Row>
      <Row label="Shadows"><Segmented value={s.shadow} onValueChange={(v) => update({ shadow: v })} options={[{ value: 'none', label: 'None' }, { value: 'subtle', label: 'Subtle' }, { value: 'soft', label: 'Soft' }]} /></Row>
      <Row label="Sidebar width"><SliderRow value={s.sidebarWidth} min={208} max={320} step={4} onChange={(v) => update({ sidebarWidth: v })} fmt={(v) => `${v}px`} label="Sidebar width" /></Row>
      <Row label="Content width" desc="Maximum width of page content."><SliderRow value={s.contentWidth} min={960} max={1680} step={20} onChange={(v) => update({ contentWidth: v })} fmt={(v) => `${v}px`} label="Content width" /></Row>
    </SectionCard>
  )
}

const MOTION_DESC = {
  full: 'Every animation: entrances, springs, page transitions and hover effects.',
  reduce: 'Short fades and colour changes only. No sliding, zooming, parallax or looping decoration.',
  off: 'No animation. Loading indicators keep moving so you can tell work is in progress.'
}
function MotionTab() {
  const { settings: s, update } = useSettings()
  const [demo, setDemo] = useState(0)
  const motion = s.motion ?? 'system'
  const effective = resolveMotion(s)
  const statuses = ['loading', 'success', 'error']
  return (
    <div className="stack lg">
      <SectionCard title="Motion" description="How much the interface animates. Applies to every page and component." section="motion">
        <Row label="Animation" desc={motion === 'system' ? `Following your device: ${effective === 'full' ? 'full motion' : 'reduced motion'}. ${MOTION_DESC[effective]}` : MOTION_DESC[motion]} stacked>
          <Segmented value={motion} onValueChange={(v) => update({ motion: v })} aria-label="Animation level"
            options={[{ value: 'system', label: 'System' }, { value: 'full', label: 'Full' }, { value: 'reduce', label: 'Reduced' }, { value: 'off', label: 'Off' }]} />
        </Row>
        <Row label="Speed" desc="Scales every duration.">
          <Segmented value={String(s.motionSpeed ?? 1)} onValueChange={(v) => update({ motionSpeed: Number(v) })} aria-label="Animation speed"
            options={[{ value: '0.7', label: 'Brisk' }, { value: '1', label: 'Standard' }, { value: '1.4', label: 'Relaxed' }]} />
        </Row>
        <Row label="Page transition" desc="Played when you move between pages." stacked>
          <Segmented value={s.pageTransition || 'rise'} onValueChange={(v) => update({ pageTransition: v })} aria-label="Page transition"
            options={['fade', 'rise', 'slide', 'scale', 'blur', 'none'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
        </Row>
      </SectionCard>
      <Card>
        <CardHeader title="Preview" description="Replays with your current settings." action={<Button variant="outline" size="sm" onClick={() => setDemo((n) => n + 1)}><Play />Replay</Button>} />
        <CardBody>
          <div className="motion-preview" key={demo}>
            <Stagger preset="fade-up" interval={70} className="motion-preview-cards">
              {['Requests', 'Tokens / s', 'Uptime'].map((l, i) => (
                <div key={l} className="motion-preview-card"><span className="subtle">{l}</span><strong><AnimatedNumber value={[1284, 61.8, 99.9][i]} decimals={i ? 1 : 0} suffix={i === 2 ? '%' : ''} /></strong></div>
              ))}
            </Stagger>
            <div className="row" style={{ gap: 18, flexWrap: 'wrap' }}>
              <Loader variant="dots" /><Loader variant="horizon" /><Loader variant="bars" />
              <StatusIcon status={statuses[demo % 3]} size={28} />
              <Swap swapKey={demo % 3} className="subtle">{['Working…', 'Saved', 'Could not save'][demo % 3]}</Swap>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

function BrandTab() {
  const { settings: s, update } = useSettings()
  const fileRef = useRef(null)
  const onLogo = (file) => {
    if (!file) return
    if (file.size > 600 * 1024) return toast.error('Logo too large', { description: 'Use an SVG or PNG under 600 KB.' })
    const r = new FileReader()
    r.onload = () => { update({ brand: { logo: r.result } }); toast.success('Logo updated') }
    r.readAsDataURL(file)
  }
  return (
    <div className="stack lg">
      <SectionCard title="Identity" description="Names used throughout the interface." section="brand">
        <Row label="Organization"><Input value={s.brand.org} onChange={(e) => update({ brand: { org: e.target.value } })} /></Row>
        <Row label="Server name" desc="The AI platform."><Input value={s.brand.app} onChange={(e) => update({ brand: { app: e.target.value } })} /></Row>
        <Row label="Host name" desc="The physical machine."><Input value={s.brand.host} onChange={(e) => update({ brand: { host: e.target.value } })} /></Row>
        <Row label="Tagline"><Input value={s.brand.tagline} onChange={(e) => update({ brand: { tagline: e.target.value } })} /></Row>
      </SectionCard>
      <Card>
        <CardHeader title="Logo" description="Upload the official Solorion mark (SVG or PNG). It replaces the built-in Horizon Disc in the sidebar, chat and site." />
        <CardBody>
          <div className="row wrap" style={{ gap: 20 }}>
            <div className="center" style={{ width: 96, height: 96, borderRadius: 'var(--radius-lg)', border: 'var(--border-w) solid var(--border)', background: 'var(--bg-subtle)' }}><BrandMark size={56} /></div>
            <div className="center" style={{ width: 96, height: 96, borderRadius: 'var(--radius-lg)', background: '#141414', color: '#FCFBF7' }}><BrandMark size={56} /></div>
            <div className="stack sm">
              <div className="row">
                <Button variant="outline" onClick={() => fileRef.current?.click()}><ImageUp />Upload logo</Button>
                {s.brand.logo && <Button variant="ghost" onClick={() => { update({ brand: { logo: null } }); toast('Restored the built-in mark') }}><Trash2 />Remove</Button>}
              </div>
              <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{s.brand.logo ? 'Custom logo active · stored locally' : 'Using built-in Horizon Disc'}</span>
              <input ref={fileRef} type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
            </div>
          </div>
        </CardBody>
        <CardFooter style={{ justifyContent: 'flex-start', gap: 28 }}>
          <div className="row" style={{ gap: 10 }}><BrandMark size={24} /><Wordmark size={13}>{s.brand.org.toUpperCase()}</Wordmark></div>
          <div className="row" style={{ gap: 10 }}><BrandMark size={24} /><span style={{ fontWeight: 600 }}>{s.brand.app}</span><span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>on {s.brand.host}</span></div>
        </CardFooter>
      </Card>
    </div>
  )
}

function ServerTab() {
  const { settings: s, update } = useSettings()
  const sv = s.server
  const [show, setShow] = useState(false)
  const [test, setTest] = useState(null)
  const run = async () => {
    setTest({ state: 'loading' })
    try {
      const r = await testConnection(sv)
      setTest({ state: 'ok', ...r })
      toast.success('Connected', { description: `${r.models.length} models · ${r.ms} ms` })
    } catch (e) {
      setTest({ state: 'error', message: e.message })
    }
  }
  return (
    <div className="stack lg">
      {sv.demoMode && <Alert tone="info" title="Demo mode is on">Chat replies are simulated. Turn it off to use the endpoint below.</Alert>}
      <SectionCard title="Connection" description="Any OpenAI-compatible API: Ollama, LM Studio, llama.cpp server, vLLM, LocalAI…" section="server">
        <Row label="Demo mode" desc="Simulated responses; no server required."><Switch checked={sv.demoMode} onCheckedChange={(v) => update({ server: { demoMode: v } })} aria-label="Demo mode" /></Row>
        <Row label="Base URL" desc="Include the /v1 suffix."><Input className="mono" value={sv.baseUrl} onChange={(e) => update({ server: { baseUrl: e.target.value } })} /></Row>
        <Row label="API key" desc="Optional. Stored only in this browser.">
          <InputGroup right={<Button variant="ghost" size="sm" icon aria-label={show ? 'Hide key' : 'Show key'} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button>}>
            <Input className="mono" type={show ? 'text' : 'password'} placeholder="sk-…" value={sv.apiKey} onChange={(e) => update({ server: { apiKey: e.target.value } })} />
          </InputGroup>
        </Row>
        <Row label="Default model"><Input className="mono" value={sv.model} onChange={(e) => update({ server: { model: e.target.value } })} /></Row>
        <Row label="Test connection" desc="Calls GET /models.">
          <div className="stack sm">
            <div className="row"><Button variant="outline" onClick={run} loading={test?.state === 'loading'}>{test?.state !== 'loading' && <Plug />}Test</Button>
              {test?.state === 'ok' && <Badge tone="success" dot>{test.ms} ms · {test.models.length} models</Badge>}
              {test?.state === 'error' && <Badge tone="danger" dot>Failed</Badge>}
            </div>
            {test?.state === 'error' && <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{test.message}. If the server is reachable, enable CORS (e.g. <span className="mono">OLLAMA_ORIGINS=*</span>).</span>}
            {test?.state === 'ok' && test.models.length > 0 && (
              <div className="row wrap" style={{ gap: 6 }}>{test.models.slice(0, 8).map((m) => <button key={m} className="badge outline" style={{ cursor: 'pointer' }} onClick={() => update({ server: { model: m } })}>{m}</button>)}</div>
            )}
          </div>
        </Row>
      </SectionCard>
      <SectionCard title="Generation">
        <Row label="Temperature"><SliderRow value={sv.temperature} min={0} max={2} step={0.05} onChange={(v) => update({ server: { temperature: v } })} fmt={(v) => v.toFixed(2)} label="Temperature" /></Row>
        <Row label="Stream tokens"><Switch checked={sv.stream} onCheckedChange={(v) => update({ server: { stream: v } })} aria-label="Stream" /></Row>
        <Row label="System prompt" stacked><Textarea rows={4} value={sv.systemPrompt} onChange={(e) => update({ server: { systemPrompt: e.target.value } })} /></Row>
      </SectionCard>
    </div>
  )
}

function AccessTab() {
  const { settings: s, update } = useSettings()
  const { user, role, setRole, signOut, session, can } = useAuth()
  const { format } = useI18n()
  const [perm, setPerm] = useState(systemPermission())
  const a = s.auth
  return (
    <div className="stack lg">
      <SectionCard title="Session" description="Who is signed in on this device.">
        {user ? (
          <>
            <Row label={user.name} desc={user.email}><Badge>{ROLES[role]?.label || role}</Badge></Row>
            <Row label="Expires" desc={`Provider: ${ADAPTERS[session?.provider]?.label || session?.provider}`}>
              <span className="mono subtle" style={{ fontSize: 'var(--fs-sm)' }}>{format.dateTime(session.expiresAt)}</span>
            </Row>
            <Row label="Sign out" desc="Ends the session on this device."><Button variant="outline" size="sm" onClick={() => { signOut(); toast('Signed out') }}><LogOut />Sign out</Button></Row>
          </>
        ) : (
          <Row label="Not signed in" desc="Browse as a guest with viewer permissions."><a className="btn primary sm" href="/signin">Sign in</a></Row>
        )}
      </SectionCard>

      <SectionCard title="Access control" description="How the app authenticates users." section="access">
        <Row label="Require sign-in" desc="Redirect every app route to /signin until authenticated.">
          <Switch checked={a.required} onCheckedChange={(v) => update({ auth: { required: v } })} />
        </Row>
        <Row label="Provider" desc="Demo works offline. HTTP calls your backend.">
          <Segmented value={a.provider} onValueChange={(v) => update({ auth: { provider: v } })} options={Object.entries(ADAPTERS).map(([k, v]) => ({ value: k, label: v.label }))} />
        </Row>
        {a.provider === 'http' && (
          <Row label="Auth endpoint" desc="POST /login, /mfa and /logout under this URL." stacked>
            <Input className="mono" value={a.authUrl} onChange={(e) => update({ auth: { authUrl: e.target.value } })} />
          </Row>
        )}
        <Row label="Two-step verification" desc="Ask for a 6-digit code after the password.">
          <Switch checked={a.mfa} onCheckedChange={(v) => update({ auth: { mfa: v } })} />
        </Row>
        <Row label="Session length" desc="Hours until users must sign in again.">
          <SliderRow value={a.sessionHours} min={1} max={72} onChange={(v) => update({ auth: { sessionHours: v } })} fmt={(v) => `${v} h`} label="Session length" />
        </Row>
      </SectionCard>

      <SectionCard title="Roles & permissions" description="Preview the app as another role. Locked pages show a 403 screen and a lock in the sidebar.">
        <Row label="Demo role" stacked>
          <div className="choice-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {Object.entries(ROLES).map(([k, r]) => (
              <button key={k} className="choice" aria-pressed={role === k} disabled={!user} onClick={() => { setRole(k); toast(`Now viewing as ${r.label}`) }} style={{ textAlign: 'left', padding: 12 }}>
                <div style={{ fontWeight: 550 }}>{r.label}</div>
                <div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{r.description}</div>
              </button>
            ))}
          </div>
        </Row>
        <div className="table-wrap" style={{ margin: '6px 0 10px' }}>
          <table className="table perm-table">
            <thead><tr><th>Permission</th>{Object.values(ROLES).map((r) => <th key={r.label} style={{ textAlign: 'center' }}>{r.label}</th>)}</tr></thead>
            <tbody>
              {Object.entries(PERMISSIONS).map(([p, d]) => (
                <tr key={p}>
                  <td><div className="mono" style={{ fontSize: 12 }}>{p}</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{d}</div></td>
                  {Object.keys(ROLES).map((r) => <td key={r} style={{ textAlign: 'center' }}>{roleCan(r, p) ? <Check style={{ width: 14 }} /> : <span className="subtle">—</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="System notifications" description="Let the installed app show OS notifications when it’s in the background.">
        <Row label="Permission" desc={perm === 'unsupported' ? 'Not supported in this browser.' : `Current: ${perm}`}>
          <div className="row">
            <Button variant="outline" size="sm" disabled={perm !== 'default'} onClick={async () => setPerm(await requestSystemPermission())}><BellRing />Allow</Button>
            <Button variant="ghost" size="sm" onClick={() => notify({ title: 'Test notification', body: 'Delivered by the notification center.', tone: 'success', system: true })}>Send test</Button>
          </div>
        </Row>
      </SectionCard>
    </div>
  )
}

function RegionTab() {
  const { settings: s, update } = useSettings()
  const { locale, format, t } = useI18n()
  const sample = new Date(Date.now() - 3 * 36e5)
  return (
    <div className="stack lg">
      <SectionCard title="Language" description="Interface language for navigation, account, auth and system messages." section="region">
        <Row label="Language" desc={s.locale === 'auto' ? `Following your browser (${LOCALES[resolveLocale('auto')].native})` : undefined}>
          <Select value={s.locale} onValueChange={(v) => update({ locale: v })} style={{ minWidth: 200 }}
            options={[{ value: 'auto', label: 'Automatic' }, ...Object.entries(LOCALES).map(([k, l]) => ({ value: k, label: l.native, hint: l.label }))]} />
        </Row>
      </SectionCard>
      <SectionCard title="Formatting preview" description="Numbers, dates and units use the browser’s Intl APIs for the active locale.">
        <DescriptionListLite items={[
          ['Locale', <span className="mono">{locale}</span>],
          ['Number', format.number(1234567.891)],
          ['Compact', format.compact(48200000)],
          ['Currency', format.currency(1499.5)],
          ['Percent', format.percent(0.873, 1)],
          ['Date', format.date(sample, { dateStyle: 'full' })],
          ['Time', format.time(sample)],
          ['Relative', format.relative(sample)],
          ['Bytes', format.bytes(7.3 * 1024 ** 4)],
          ['List', format.list(['Hub', 'MCP Gateway', 'Memory'])],
          ['Plural', t('notif.unread', { count: 1 }) + ' · ' + t('notif.unread', { count: 5 })]
        ]} />
      </SectionCard>
    </div>
  )
}
const DescriptionListLite = ({ items }) => (
  <dl className="dl" style={{ margin: '8px 0 14px' }}>{items.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
)

function Advanced() {
  const { settings, setSettings, reset } = useSettings()
  const fileRef = useRef(null)
  const json = JSON.stringify({ ...settings, server: { ...settings.server, apiKey: settings.server.apiKey ? '••••' : '' } }, null, 2)
  const exportFile = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'quantum-theme.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importFile = (f) => {
    if (!f) return
    f.text().then((t) => {
      try {
        const parsed = JSON.parse(t)
        setSettings({ ...DEFAULTS, ...parsed, brand: { ...DEFAULTS.brand, ...(parsed.brand || {}) }, server: { ...DEFAULTS.server, ...(parsed.server || {}) }, auth: { ...DEFAULTS.auth, ...(parsed.auth || {}) } })
        toast.success('Settings imported')
      } catch { toast.error('Invalid settings file') }
    })
  }
  return (
    <div className="stack lg">
      <Card>
        <CardHeader title="Theme file" description="Share a configuration between devices or commit it with your template." />
        <CardBody className="row wrap">
          <Button variant="outline" onClick={exportFile}><Download />Export JSON</Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload />Import JSON</Button>
          <Button variant="ghost" onClick={() => { navigator.clipboard?.writeText(JSON.stringify(settings)); toast.success('Copied') }}><Copy />Copy</Button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
        </CardBody>
      </Card>
      <CodeBlock code={json} lang="json" title="quantum.settings" />
      <Card style={{ borderColor: 'var(--danger)' }}>
        <CardHeader title="Reset everything" description="Restore all appearance, typography, layout, brand and server settings to defaults." />
        <CardBody>
          <AlertDialog trigger={<Button variant="danger"><RotateCcw />Reset all settings</Button>} destructive confirmLabel="Reset" title="Reset all settings?" description="Your theme, brand names, uploaded logo and server connection will be restored to defaults."
            onConfirm={() => { reset(); toast.success('All settings reset') }} />
        </CardBody>
      </Card>
    </div>
  )
}

function Preview() {
  const { settings: s } = useSettings()
  return (
    <div className="settings-preview stack">
      <div className="eyebrow">Live preview</div>
      <Card>
        <CardHeader title="Quantum Hub" description={`Running on ${s.brand.host}`} action={<Badge tone="success" dot="live">Online</Badge>} />
        <CardBody className="stack">
          <div className="row" style={{ gap: 10 }}><Avatar name="Cooper" size={32} status="on" /><div><div style={{ fontWeight: 550, fontSize: 'var(--fs-sm)' }}>Cooper</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>Chief of Staff</div></div></div>
          <Field label="Model"><Input value={s.server.model} readOnly className="mono" /></Field>
          <Progress value={62} />
          <div className="row between"><span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Stream tokens</span><Switch checked size="sm" onCheckedChange={() => {}} /></div>
          <div className="row" style={{ gap: 6 }}><Checkbox checked /><span style={{ fontSize: 'var(--fs-sm)' }}>Allow MCP tools</span></div>
        </CardBody>
        <CardFooter><Button variant="ghost" size="sm">Cancel</Button><Button variant="primary" size="sm">Save</Button></CardFooter>
      </Card>
      <Alert tone="warning" title="Storage at 87%">/mnt/red-drive</Alert>
      <div className="row wrap"><Badge>Default</Badge><Badge variant="solid">Solid</Badge><Badge variant="outline">Outline</Badge></div>
    </div>
  )
}

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'appearance'
  const setTab = (id) => setParams({ tab: id }, { replace: true })
  // mobile: the section nav scrolls sideways; keep the active tab visible without moving the page
  const navRef = useRef(null)
  useEffect(() => {
    const nav = navRef.current, btn = nav?.querySelector('[aria-current="true"]')
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return
    const n = nav.getBoundingClientRect(), b = btn.getBoundingClientRect()
    const target = nav.scrollLeft + (b.left - n.left) - (n.width - b.width) / 2
    nav.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [tab])
  const Body = { appearance: Appearance, typography: Typography, layout: LayoutTab, motion: MotionTab, brand: BrandTab, server: ServerTab, access: AccessTab, region: RegionTab, advanced: Advanced, about: AboutTab }[tab]
  return (
    <>
      <PageHeader eyebrow="Preferences" title="Settings" description="Customize color, type, sizing, brand and the AI server connection. Changes apply instantly and are saved in this browser." />
      <div className="settings-layout">
        <nav ref={navRef} className="settings-nav" aria-label="Settings sections">
          {TABS.map((t) => <button key={t.id} aria-current={tab === t.id} onClick={() => setTab(t.id)}><t.icon />{t.label}</button>)}
        </nav>
        <div key={tab} className="qm-fade-in qm-fast" style={{ minWidth: 0 }}><Body /></div>
        <Preview />
      </div>
    </>
  )
}
