import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Palette, Type, LayoutGrid, Sparkle, Server, Wrench, Check, Sun, Moon, Monitor, RotateCcw, Upload, Download, Trash2, Plug, Eye, EyeOff, Copy, ImageUp } from 'lucide-react'
import { useSettings, PALETTES, ACCENTS, FONTS, DENSITIES, DEFAULTS } from '../lib/settings'
import { testConnection } from '../lib/quantum'
import { PageHeader, Card, CardHeader, CardBody, CardFooter, Button, Badge, Select, Slider, Switch, Segmented, Field, Input, InputGroup, Textarea, AlertDialog, Alert, Progress, Avatar, Checkbox, CodeBlock, cx } from '../components/ui'
import { BrandMark, HorizonMark, Wordmark } from '../components/brand/Logo'

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'typography', label: 'Typography', icon: Type },
  { id: 'layout', label: 'Layout & sizing', icon: LayoutGrid },
  { id: 'brand', label: 'Brand', icon: Sparkle },
  { id: 'server', label: 'Server', icon: Server },
  { id: 'advanced', label: 'Import / export', icon: Wrench }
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
  const { settings: s, update } = useSettings()
  return (
    <div className="stack lg">
      <SectionCard title="Theme" description="Light, dark or follow your OS." section="appearance">
        <Row label="Mode" stacked>
          <div className="choice-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor]].map(([k, l, I]) => {
              const dark = k === 'dark'
              const bg = dark ? '#151515' : '#fafafa', side = dark ? '#1d1d1d' : '#f0f0f0', line = dark ? '#3a3a3a' : '#d8d8d8', body = dark ? '#1a1a1a' : '#ffffff'
              return (
                <button key={k} className="choice mode-card" aria-pressed={s.mode === k} onClick={() => update({ mode: k })}>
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
      <Row label="Reduce motion" desc="Minimize animations and transitions."><Switch checked={s.reduceMotion} onCheckedChange={(v) => update({ reduceMotion: v })} aria-label="Reduce motion" /></Row>
    </SectionCard>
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
        setSettings({ ...DEFAULTS, ...parsed, brand: { ...DEFAULTS.brand, ...(parsed.brand || {}) }, server: { ...DEFAULTS.server, ...(parsed.server || {}) } })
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
  const Body = { appearance: Appearance, typography: Typography, layout: LayoutTab, brand: BrandTab, server: ServerTab, advanced: Advanced }[tab]
  return (
    <>
      <PageHeader eyebrow="Preferences" title="Settings" description="Customize color, type, sizing, brand and the AI server connection. Changes apply instantly and are saved in this browser." />
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {TABS.map((t) => <button key={t.id} aria-current={tab === t.id} onClick={() => setTab(t.id)}><t.icon />{t.label}</button>)}
        </nav>
        <div key={tab} style={{ animation: 'fade-in var(--dur) var(--ease)', minWidth: 0 }}><Body /></div>
        <Preview />
      </div>
    </>
  )
}
