import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Download, Trash2, ArrowRight, Mail, Search, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Settings, Star, Eye, EyeOff, Globe, Server, Cpu, Zap, Loader, Sun, Moon, Monitor, Bot, Check } from 'lucide-react'
import { Demo } from '../Demo'
import { Button, Badge, Toggle, Segmented, Field, Input, InputGroup, Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, OtpInput, Calendar, DatePicker, FileDrop, Card, CardHeader, CardBody, CardFooter, Kbd, cx } from '../../components/ui'
import { MODELS } from '../../lib/quantum'

/* Actions ------------------------------------------------------------ */
export function ButtonDemo() {
  const [variant, setVariant] = useState('primary')
  const [size, setSize] = useState('md')
  const [loading, setLoading] = useState(false)
  return (
    <>
      <Demo title="Playground" stage="" controls={<>
        <Field label="Variant"><Select value={variant} onValueChange={setVariant} options={['primary', 'secondary', 'outline', 'ghost', 'link', 'danger'].map((v) => ({ value: v, label: v }))} /></Field>
        <Field label="Size"><Segmented value={size} onValueChange={setSize} options={[{ value: 'sm', label: 'S' }, { value: 'md', label: 'M' }, { value: 'lg', label: 'L' }]} /></Field>
        <Field label="Loading"><Switch checked={loading} onCheckedChange={setLoading} /></Field>
      </>} code={`<Button variant="${variant}"${size !== 'md' ? ` size="${size}"` : ''}${loading ? ' loading' : ''}>Deploy model</Button>`}>
        <Button variant={variant} size={size === 'md' ? undefined : size} loading={loading}>{!loading && <Zap />}Deploy model</Button>
      </Demo>
      <Demo title="Variants" code={`<Button variant="primary">Primary</Button>\n<Button variant="secondary">Secondary</Button>\n<Button variant="outline">Outline</Button>\n<Button variant="ghost">Ghost</Button>\n<Button variant="link">Link</Button>\n<Button variant="danger">Danger</Button>`}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="danger">Danger</Button>
      </Demo>
      <Demo title="With icons & shapes">
        <Button variant="primary"><Plus />New chat</Button>
        <Button variant="outline">Continue<ArrowRight /></Button>
        <Button variant="secondary" pill><Download />Download</Button>
        <Button variant="outline" icon aria-label="Settings"><Settings /></Button>
        <Button variant="ghost" icon aria-label="Star"><Star /></Button>
        <Button variant="danger" icon aria-label="Delete"><Trash2 /></Button>
      </Demo>
      <Demo title="States">
        <Button variant="primary" disabled>Disabled</Button>
        <Button variant="outline" disabled>Disabled</Button>
        <Button variant="primary" loading>Saving</Button>
        <Button variant="secondary" onClick={() => toast.promise(new Promise((r) => setTimeout(r, 1500)), { loading: 'Working…', success: 'Done', error: 'Failed' })}>Async action</Button>
      </Demo>
      <Demo title="Block" stage="col"><div className="narrow stack" style={{ margin: '0 auto' }}><Button variant="primary" block>Sign in to Quantum</Button><Button variant="outline" block><Globe />Continue with SSO</Button></div></Demo>
    </>
  )
}

export function ToggleDemo() {
  const [fmt, setFmt] = useState(['bold'])
  const [align, setAlign] = useState('left')
  const [mode, setMode] = useState('system')
  const [pinned, setPinned] = useState(false)
  return (
    <>
      <Demo title="Toggle" code={`<Toggle pressed={pinned} onPressedChange={setPinned}><Star /></Toggle>`}>
        <Toggle pressed={pinned} onPressedChange={setPinned} aria-label="Pin"><Star style={{ fill: pinned ? 'currentColor' : 'none' }} /></Toggle>
        <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{pinned ? 'Pinned' : 'Not pinned'}</span>
      </Demo>
      <Demo title="Multiple selection" description="Text formatting">
        <Segmented type="multiple" value={fmt} onValueChange={setFmt} aria-label="Formatting" options={[{ value: 'bold', label: 'Bold', icon: Bold, iconOnly: true }, { value: 'italic', label: 'Italic', icon: Italic, iconOnly: true }, { value: 'underline', label: 'Underline', icon: Underline, iconOnly: true }]} />
        <span style={{ fontWeight: fmt.includes('bold') ? 700 : 400, fontStyle: fmt.includes('italic') ? 'italic' : 'normal', textDecoration: fmt.includes('underline') ? 'underline' : 'none' }}>Preview text</span>
      </Demo>
      <Demo title="Single selection">
        <Segmented value={align} onValueChange={setAlign} aria-label="Align" options={[{ value: 'left', label: 'Left', icon: AlignLeft, iconOnly: true }, { value: 'center', label: 'Center', icon: AlignCenter, iconOnly: true }, { value: 'right', label: 'Right', icon: AlignRight, iconOnly: true }]} />
        <Segmented value={mode} onValueChange={setMode} options={[{ value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor }]} />
      </Demo>
      <Demo title="Full width" stage="col"><div className="mid" style={{ margin: '0 auto' }}><Segmented block value={mode} onValueChange={setMode} options={[{ value: 'light', label: 'Day' }, { value: 'dark', label: 'Night' }, { value: 'system', label: 'Auto' }]} /></div></Demo>
    </>
  )
}

/* Forms -------------------------------------------------------------- */
export function InputDemo() {
  const [show, setShow] = useState(false)
  const [email, setEmail] = useState('scott@solorion')
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
  return (
    <>
      <Demo title="Text field" stage="col" code={`<Field label="Server name" hint="Shown in the sidebar.">\n  <Input placeholder="Quantum" />\n</Field>`}>
        <div className="narrow stack" style={{ margin: '0 auto' }}>
          <Field label="Server name" hint="Shown in the sidebar and page titles." htmlFor="i1"><Input id="i1" placeholder="Quantum" /></Field>
        </div>
      </Demo>
      <Demo title="Icons, add-ons & actions" stage="col">
        <div className="narrow stack" style={{ margin: '0 auto' }}>
          <InputGroup icon={Search}><Input placeholder="Search…" /></InputGroup>
          <div className="row" style={{ gap: 0 }}><span className="input-addon">https://</span><Input placeholder="mcp.solorion.dev" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }} /></div>
          <InputGroup icon={Server} right={<Button variant="ghost" size="sm" icon aria-label={show ? 'Hide' : 'Show'} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button>}>
            <Input type={show ? 'text' : 'password'} defaultValue="sk-quantum-local-0000" className="mono" />
          </InputGroup>
        </div>
      </Demo>
      <Demo title="Validation" stage="col">
        <div className="narrow stack" style={{ margin: '0 auto' }}>
          <Field label="Email" htmlFor="i2" error={!valid ? 'Enter a valid email address.' : undefined} hint={valid ? 'Looks good.' : undefined}>
            <InputGroup icon={Mail}><Input id="i2" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!valid} /></InputGroup>
          </Field>
          <Field label="Disabled"><Input disabled value="tritium.local" /></Field>
        </div>
      </Demo>
      <Demo title="Sizes" stage="col"><div className="narrow stack" style={{ margin: '0 auto' }}><Input size="sm" placeholder="Small" /><Input placeholder="Default" /><Input size="lg" placeholder="Large" /></div></Demo>
      <Demo title="Textarea" stage="col"><div className="mid" style={{ margin: '0 auto' }}><Field label="System prompt" hint="Prepended to every conversation."><Textarea rows={4} defaultValue="You are Quantum, the local AI assistant hosted by Solorion on the Tritium server." /></Field></div></Demo>
    </>
  )
}

export function SelectDemo() {
  const [v, setV] = useState('llama3.1:8b')
  const [region, setRegion] = useState('rtx')
  return (
    <>
      <Demo title="Basic" stage="col" code={`<Select value={v} onValueChange={setV} options={[\n  { value: 'llama3.1:8b', label: 'llama3.1:8b' },\n  …\n]} />`}>
        <div className="narrow" style={{ margin: '0 auto' }}>
          <Field label="Default model"><Select value={v} onValueChange={setV} options={MODELS.slice(0, 6).map((m) => ({ value: m.id, label: m.id, hint: m.params }))} /></Field>
        </div>
      </Demo>
      <Demo title="Groups & icons" stage="col">
        <div className="narrow" style={{ margin: '0 auto' }}>
          <Field label="Device"><Select value={region} onValueChange={setRegion} groups={[
            { label: 'Accelerators', options: [{ value: 'rtx', label: 'RTX (discrete)', icon: Zap }, { value: 'igpu', label: 'Radeon 890M', icon: Cpu }, { value: 'npu', label: 'XDNA 2 NPU', icon: Cpu }] },
            { label: 'Fallback', options: [{ value: 'cpu', label: 'CPU only', icon: Cpu }, { value: 'remote', label: 'Remote (disabled)', disabled: true, icon: Globe }] }
          ]} /></Field>
        </div>
      </Demo>
    </>
  )
}

export function ComboboxDemo() {
  const [v, setV] = useState('')
  return (
    <Demo title="Searchable model picker" description="Type to filter; Enter to select." code={`<Combobox value={v} onChange={setV} options={models} placeholder="Choose a model…" />`}>
      <Combobox value={v} onChange={setV} placeholder="Choose a model…" searchPlaceholder="Search models…" options={MODELS.map((m) => ({ value: m.id, label: m.id, hint: m.device }))} />
      {v && <Badge variant="outline">selected: {v}</Badge>}
    </Demo>
  )
}

export function CheckboxDemo() {
  const [items, setItems] = useState({ memory: true, mail: true, calendar: false })
  const all = Object.values(items).every(Boolean)
  const some = Object.values(items).some(Boolean)
  return (
    <>
      <Demo title="With label & description" stage="col">
        <div className="narrow stack" style={{ margin: '0 auto' }}>
          <Checkbox id="cb-all" checked={all ? true : some ? 'indeterminate' : false} onCheckedChange={(c) => setItems({ memory: !!c, mail: !!c, calendar: !!c })} label="All MCP tool groups" description="Grant every tool group to this agent." />
          <div className="stack" style={{ paddingLeft: 28 }}>
            {Object.keys(items).map((k) => <Checkbox key={k} id={`cb-${k}`} checked={items[k]} onCheckedChange={(c) => setItems({ ...items, [k]: !!c })} label={k[0].toUpperCase() + k.slice(1)} />)}
          </div>
        </div>
      </Demo>
      <Demo title="States"><Checkbox checked={false} /><Checkbox checked /><Checkbox checked="indeterminate" /><Checkbox disabled /><Checkbox disabled checked /></Demo>
    </>
  )
}

export function RadioDemo() {
  const [v, setV] = useState('stable')
  const [plan, setPlan] = useState('balanced')
  return (
    <>
      <Demo title="Release channel" stage="col" code={`<RadioGroup value={v} onValueChange={setV} options={[…]} />`}>
        <div className="narrow" style={{ margin: '0 auto' }}>
          <RadioGroup name="ch" value={v} onValueChange={setV} options={[
            { value: 'stable', label: 'Stable', description: 'Production-ready releases.' },
            { value: 'experimental', label: 'Experimental', description: 'Preview features, may change.' },
            { value: 'development', label: 'Development', description: 'Nightly builds from main.' }
          ]} />
        </div>
      </Demo>
      <Demo title="Horizontal"><RadioGroup name="h" orientation="horizontal" value={v} onValueChange={setV} options={[{ value: 'stable', label: 'Stable' }, { value: 'experimental', label: 'Experimental' }, { value: 'development', label: 'Development' }]} /></Demo>
      <Demo title="Card style" stage="col">
        <div className="grid c3 mid" style={{ margin: '0 auto' }}>
          {[['fast', 'Fast', '3B · iGPU'], ['balanced', 'Balanced', '8B · RTX'], ['quality', 'Quality', '14B · RTX']].map(([k, l, d]) => (
            <button key={k} className="choice" aria-pressed={plan === k} onClick={() => setPlan(k)}>
              <span className="choice-name">{l}{plan === k && <Check />}</span>
              <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{d}</span>
            </button>
          ))}
        </div>
      </Demo>
    </>
  )
}

export function SwitchDemo() {
  const [s, setS] = useState({ stream: true, demo: false, tel: true })
  return (
    <>
      <Demo title="Settings list" stage="col">
        <Card className="narrow" style={{ margin: '0 auto' }}>
          <CardBody className="stack lg">
            <Switch id="sw1" label="Stream tokens" description="Render replies as they generate." checked={s.stream} onCheckedChange={(v) => setS({ ...s, stream: v })} />
            <Switch id="sw2" label="Demo mode" description="Use simulated replies." checked={s.demo} onCheckedChange={(v) => setS({ ...s, demo: v })} />
            <Switch id="sw3" label="Share telemetry with Hub" checked={s.tel} onCheckedChange={(v) => setS({ ...s, tel: v })} />
          </CardBody>
        </Card>
      </Demo>
      <Demo title="Sizes & states"><Switch checked /><Switch size="sm" checked /><Switch /><Switch disabled /><Switch disabled checked /></Demo>
    </>
  )
}

export function SliderDemo() {
  const [t, setT] = useState(0.7)
  const [r, setR] = useState([2048, 16384])
  const [vol, setVol] = useState(60)
  return (
    <>
      <Demo title="Temperature" stage="col" code={`<Slider value={t} min={0} max={2} step={0.05} onValueChange={setT} />`}>
        <div className="narrow" style={{ margin: '0 auto' }}>
          <Field label="Temperature" extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{t.toFixed(2)}</span>}><Slider value={t} min={0} max={2} step={0.05} onValueChange={setT} /></Field>
          <div className="row between subtle" style={{ fontSize: 11, marginTop: 6 }}><span>Precise</span><span>Creative</span></div>
        </div>
      </Demo>
      <Demo title="Range" stage="col">
        <div className="narrow" style={{ margin: '0 auto' }}>
          <Field label="Context window" extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{r[0].toLocaleString()} – {r[1].toLocaleString()}</span>}><Slider value={r} min={512} max={32768} step={512} onValueChange={setR} /></Field>
        </div>
      </Demo>
      <Demo title="Plain" stage="col"><div className="narrow" style={{ margin: '0 auto' }}><Slider value={vol} onValueChange={setVol} /></div></Demo>
    </>
  )
}

export function OtpDemo() {
  const [v, setV] = useState('')
  return (
    <Demo title="Verification code" description="Try pasting 123456." stage="col" code={`<OtpInput value={v} onChange={setV} onComplete={verify} />`}>
      <div className="stack" style={{ alignItems: 'center' }}>
        <OtpInput value={v} onChange={setV} onComplete={(c) => (c === '123456' ? toast.success('Device verified') : toast.error('Invalid code', { description: 'Hint: 123456' }))} />
        <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>Enter the code shown on Tritium’s console.</span>
      </div>
    </Demo>
  )
}

export function DatePickerDemo() {
  const [d, setD] = useState(new Date(2026, 10, 28))
  const [range, setRange] = useState({ from: new Date(2026, 10, 20), to: new Date(2026, 10, 28) })
  const [single, setSingle] = useState()
  return (
    <>
      <Demo title="Calendar" code={`<Calendar mode="single" selected={d} onSelect={setD} />`}>
        <Card><CardBody style={{ padding: 12 }}><Calendar mode="single" selected={d} onSelect={setD} defaultMonth={d} /></CardBody></Card>
      </Demo>
      <Demo title="Date picker"><DatePicker value={single} onChange={setSingle} /></Demo>
      <Demo title="Range picker" description="Filter logs by period"><DatePicker mode="range" value={range} onChange={setRange} /></Demo>
    </>
  )
}

export function FileUploadDemo() {
  return (
    <Demo title="Dropzone" description="Files stay in the browser in this demo." stage="col">
      <div className="mid" style={{ margin: '0 auto' }}><FileDrop onFiles={(f) => f.length && toast(`${f.length} file(s) ready`)} /></div>
    </Demo>
  )
}

export function FormDemo() {
  const [f, setF] = useState({ name: '', role: '', model: '', channel: 'stable', tools: true, terms: false, notes: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.name.trim()) er.name = 'Name is required.'
    else if (!/^[A-Za-z][\w-]{1,23}$/.test(f.name)) er.name = '2–24 characters, letters first.'
    if (!f.model) er.model = 'Pick a model.'
    if (!f.terms) er.terms = 'Required.'
    setErrors(er)
    if (Object.keys(er).length) return toast.error('Please fix the highlighted fields')
    setSaving(true)
    setTimeout(() => { setSaving(false); toast.success(`${f.name} registered`, { description: `${f.model} · ${f.channel}` }) }, 1200)
  }
  return (
    <Demo title="Register an agent" description="Client-side validation, composed entirely from kit components." stage="col">
      <form onSubmit={submit} className="mid" style={{ margin: '0 auto' }} noValidate>
        <Card>
          <CardHeader title="New agent" description="Agents join Team Quantum and can call Hub tools." />
          <CardBody className="stack lg">
            <div className="grid c2">
              <Field label="Name" htmlFor="fn" error={errors.name}><Input id="fn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Photon" aria-invalid={!!errors.name} /></Field>
              <Field label="Role" htmlFor="fr" hint="Optional"><Input id="fr" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="Research" /></Field>
            </div>
            <Field label="Model" error={errors.model}><Select value={f.model} onValueChange={(v) => setF({ ...f, model: v })} placeholder="Choose a model" options={MODELS.slice(0, 7).map((m) => ({ value: m.id, label: m.id }))} /></Field>
            <Field label="Channel"><RadioGroup name="fch" orientation="horizontal" value={f.channel} onValueChange={(v) => setF({ ...f, channel: v })} options={[{ value: 'stable', label: 'Stable' }, { value: 'experimental', label: 'Experimental' }]} /></Field>
            <Field label="Notes"><Textarea rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
            <Switch id="ftools" label="Allow MCP tools" checked={f.tools} onCheckedChange={(v) => setF({ ...f, tools: v })} />
            <div className="stack sm">
              <Checkbox id="fterms" checked={f.terms} onCheckedChange={(v) => setF({ ...f, terms: !!v })} label="I confirm this agent follows the Solorion agent policy" />
              {errors.terms && <span className="error" style={{ color: 'var(--danger)', fontSize: 'var(--fs-xs)', paddingLeft: 28 }}>{errors.terms}</span>}
            </div>
          </CardBody>
          <CardFooter>
            <Button type="button" variant="ghost" onClick={() => { setF({ name: '', role: '', model: '', channel: 'stable', tools: true, terms: false, notes: '' }); setErrors({}) }}>Reset</Button>
            <Button type="submit" variant="primary" loading={saving}>{!saving && <Bot />}Register agent</Button>
          </CardFooter>
        </Card>
      </form>
    </Demo>
  )
}
