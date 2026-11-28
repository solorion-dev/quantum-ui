import { useMemo, useState } from 'react'
import { icons } from 'lucide-react'
import { toast } from 'sonner'
import { useSettings, PALETTES } from '../../lib/settings'
import { Demo } from '../Demo'
import { Card, CardBody, Input, InputGroup, Slider, Field, Badge, Button, Segmented } from '../../components/ui'
import { HorizonMark, BrandMark, Wordmark, Lockup } from '../../components/brand/Logo'
import { Search } from 'lucide-react'

const NEUTRALS = ['--bg', '--bg-subtle', '--surface', '--surface-2', '--muted', '--border', '--border-strong', '--fg-subtle', '--fg-muted', '--fg']

function Swatch({ v, label }) {
  return (
    <div>
      <div className="swatch" style={{ background: `var(${v})` }} />
      <div className="swatch-meta"><div className="mono" style={{ fontWeight: 550 }}>{label || v}</div></div>
    </div>
  )
}

export function Colors() {
  const { settings } = useSettings()
  return (
    <>
      <Demo title="Neutral scale" description={`Palette: ${PALETTES[settings.palette].label} — ${PALETTES[settings.palette].note}. Change it in Settings → Appearance.`} stage="col start plain">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
          {NEUTRALS.map((v) => <Swatch key={v} v={v} />)}
        </div>
      </Demo>
      <Demo title="Accent & status" description="Accent defaults to the foreground for a strict monochrome look. Status colors can be muted or fully mono." stage="col start plain">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
          {['--accent', '--accent-soft', '--ring', '--success', '--warning', '--danger', '--info'].map((v) => <Swatch key={v} v={v} />)}
        </div>
      </Demo>
      <Demo title="Contrast in use" stage="plain">
        <div className="grid c3 w-full">
          <Card><CardBody><div className="eyebrow">Surface</div><p style={{ margin: '8px 0 0' }}>Default card on background.</p></CardBody></Card>
          <Card subtle><CardBody><div className="eyebrow">Subtle</div><p style={{ margin: '8px 0 0' }}>Recessed region.</p></CardBody></Card>
          <div className="card" style={{ background: 'var(--fg)', color: 'var(--bg)', border: 0 }}><CardBody><div className="eyebrow" style={{ color: 'inherit', opacity: 0.6 }}>Inverse</div><p style={{ margin: '8px 0 0' }}>High-emphasis block.</p></CardBody></div>
        </div>
      </Demo>
    </>
  )
}

export function Typography() {
  const { settings } = useSettings()
  const scale = [['4xl', 'Display'], ['3xl', 'Page title'], ['2xl', 'Heading 1'], ['xl', 'Heading 2'], ['lg', 'Heading 3'], ['md', 'Body large'], ['sm', 'Body small'], ['xs', 'Caption']]
  return (
    <>
      <Demo title="Type scale" description={`Base ${settings.fontSize}px × ratio ${settings.headingScale}. Families: ${settings.fontSans.replace(' Variable', '')} / ${settings.fontHeading.replace(' Variable', '')} / ${settings.fontMono.replace(' Variable', '')}.`} stage="col start plain">
        <div className="stack" style={{ gap: 0 }}>
          {scale.map(([k, l], i) => (
            <div key={k} className="token-row">
              <span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>--fs-{k}</span>
              <span className="truncate" style={{ fontSize: `var(--fs-${k})`, fontFamily: i < 5 ? 'var(--font-heading)' : undefined, fontWeight: i < 5 ? 'var(--heading-weight)' : 400, letterSpacing: i < 3 ? '-0.02em' : undefined, lineHeight: 1.2 }}>
                {i < 5 ? 'Light, from home' : 'Quantum runs locally on Tritium.'}
              </span>
              <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{l}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Text styles" stage="col start plain">
        <div className="stack" style={{ maxWidth: 640 }}>
          <div className="eyebrow">Eyebrow label</div>
          <h2 style={{ margin: 0 }}>Solorion builds private, local-first AI.</h2>
          <p className="muted" style={{ margin: 0 }}>Quantum is the server; Tritium is the machine it lives on. Muted body text sits a step back from primary content, and <span className="subtle">subtle text</span> steps back further.</p>
          <p style={{ margin: 0 }}>Inline <code className="code-inline">code</code>, <strong>strong</strong>, <em>emphasis</em>, <a href="#" onClick={(e) => e.preventDefault()}>a link</a> and tabular numbers <span className="tnum mono">1,234.50</span>.</p>
          <blockquote style={{ margin: 0, paddingLeft: 16, borderLeft: '2px solid var(--fg)', fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-lg)' }}>“Sol points to home… light and astronomy.”</blockquote>
        </div>
      </Demo>
    </>
  )
}

export function Icons() {
  const [q, setQ] = useState('')
  const [size, setSize] = useState(20)
  const [stroke, setStroke] = useState(1.75)
  const all = useMemo(() => Object.keys(icons), [])
  const list = useMemo(() => all.filter((n) => n.toLowerCase().includes(q.toLowerCase())).slice(0, 180), [all, q])
  return (
    <Demo title={`Lucide · ${all.length.toLocaleString()} icons`} description="Click an icon to copy its import." stage="col start plain"
      controls={<>
        <div style={{ width: 280 }}><InputGroup icon={Search}><Input placeholder="Search icons…" value={q} onChange={(e) => setQ(e.target.value)} size="sm" /></InputGroup></div>
        <Field label={`Size · ${size}px`}><div style={{ width: 160 }}><Slider value={size} min={12} max={40} onValueChange={setSize} /></div></Field>
        <Field label={`Stroke · ${stroke}`}><div style={{ width: 160 }}><Slider value={stroke} min={0.75} max={3} step={0.25} onValueChange={setStroke} /></div></Field>
      </>}>
      <div className="icon-grid">
        {list.map((n) => {
          const I = icons[n]
          return (
            <button key={n} className="icon-cell" onClick={() => { navigator.clipboard?.writeText(`import { ${n} } from 'lucide-react'`); toast.success(`Copied ${n}`) }}>
              <I size={size} strokeWidth={stroke} />
              <span className="truncate" style={{ maxWidth: '100%' }}>{n}</span>
            </button>
          )
        })}
      </div>
      {list.length === 180 && <p className="subtle" style={{ fontSize: 'var(--fs-xs)', textAlign: 'center' }}>Showing first 180 — refine your search.</p>}
    </Demo>
  )
}

export function Spacing() {
  return (
    <>
      <Demo title="Spacing scale" description="Multiples of --u (4px × density). Switch density in Settings → Layout." stage="col start plain">
        <div className="stack" style={{ gap: 10 }}>
          {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
            <div key={n} className="row" style={{ gap: 16 }}>
              <span className="mono subtle" style={{ width: 70, fontSize: 'var(--fs-xs)' }}>u × {n}</span>
              <div style={{ height: 12, width: `calc(var(--u) * ${n})`, background: 'var(--fg)', borderRadius: 2 }} />
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Radius" stage="plain">
        {[['--radius-sm', 'sm'], ['--radius', 'base'], ['--radius-lg', 'lg'], ['--radius-full', 'full']].map(([v, l]) => (
          <div key={v} className="stack sm" style={{ alignItems: 'center' }}>
            <div style={{ width: 84, height: 84, border: '1.5px solid var(--fg)', borderRadius: `var(${v})`, background: 'var(--surface)' }} />
            <span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{l}</span>
          </div>
        ))}
      </Demo>
      <Demo title="Control heights" stage="plain">
        {['sm', 'md', 'lg'].map((s) => <Button key={s} variant="outline" size={s === 'md' ? undefined : s}>--ctl-{s}</Button>)}
      </Demo>
    </>
  )
}

export function Elevation() {
  return (
    <Demo title="Shadows & surfaces" description="Shadow style is set in Settings → Layout (none / subtle / soft)." stage="plain">
      <div className="grid c4 w-full">
        {[['none', 'none'], ['sm', 'var(--shadow-sm)'], ['md', 'var(--shadow-md)'], ['lg', 'var(--shadow-lg)']].map(([l, sh]) => (
          <div key={l} className="card" style={{ boxShadow: sh, height: 120, display: 'grid', placeItems: 'center' }}>
            <span className="mono subtle">shadow-{l}</span>
          </div>
        ))}
      </div>
    </Demo>
  )
}

export function Brand() {
  const { settings } = useSettings()
  const [tone, setTone] = useState('dark')
  const dark = tone === 'dark'
  const panel = { background: dark ? '#141414' : '#FCFBF7', color: dark ? '#FCFBF7' : '#363636', borderRadius: 'var(--radius-lg)', padding: 36, display: 'grid', placeItems: 'center', minHeight: 180, border: 'var(--border-w) solid var(--border)' }
  return (
    <>
      <Demo title="Horizon Disc" description="A disc bisected by the horizon, with a four-point star as negative space. Rendered in currentColor." stage="plain">
        {[16, 24, 32, 48, 72, 112].map((s) => <HorizonMark key={s} size={s} />)}
      </Demo>
      <Demo title="Lockups" description="Brand finals ship in dark and light sets: stacked, horizontal, wordmark-only and mark-only." stage="col plain"
        controls={<Segmented value={tone} onValueChange={setTone} options={[{ value: 'dark', label: 'Dark set' }, { value: 'light', label: 'Light set' }]} />}>
        <div className="grid c2 w-full">
          <div style={panel}><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}><HorizonMark size={72} /><Wordmark size={18}>SOLORION</Wordmark></div></div>
          <div style={panel}><div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><HorizonMark size={40} /><Wordmark size={22}>SOLORION</Wordmark></div></div>
          <div style={panel}><Wordmark size={28}>SOLORION</Wordmark></div>
          <div style={panel}><HorizonMark size={88} /></div>
        </div>
      </Demo>
      <Demo title="Naming system" stage="plain">
        <div className="grid c3 w-full">
          {[
            ['Organization', settings.brand.org, 'Parent org. Sol + Orion — home and the stars.'],
            ['AI server', settings.brand.app, 'The local AI platform, hub and agent fleet.'],
            ['Physical host', settings.brand.host, 'The machine that runs Quantum.']
          ].map(([k, v, d]) => (
            <Card key={k}><CardBody><div className="eyebrow">{k}</div><div style={{ fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-heading)', fontWeight: 600, margin: '8px 0 6px' }}>{v}</div><div className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{d}</div></CardBody></Card>
          ))}
        </div>
      </Demo>
      <Demo title="Current app mark" description="Upload your official logo in Settings → Brand to replace the built-in mark everywhere." stage="plain">
        <Lockup size={34} />
        <BrandMark size={56} />
        <Badge variant="outline">{settings.brand.logo ? 'Custom logo' : 'Built-in Horizon Disc'}</Badge>
      </Demo>
    </>
  )
}
