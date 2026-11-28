import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Download, Play, Square, MoreHorizontal, Trash2, Info, Copy, Cpu, LayoutGrid, List, Search, Boxes } from 'lucide-react'
import { MODELS } from '../../lib/quantum'
import { useSettings } from '../../lib/settings'
import { PageHeader, Card, CardBody, Button, Badge, DropdownMenu, DataTable, Segmented, Input, InputGroup, Dialog, Field, Select, Stepper, Progress, Sheet, DescriptionList, EmptyState, Tooltip } from '../../components/ui'

function PullDialog({ open, onOpenChange }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('qwen2.5:7b')
  const [device, setDevice] = useState('rtx')
  const [pct, setPct] = useState(0)
  const start = () => {
    setStep(2)
    let p = 0
    const id = setInterval(() => {
      p += 7 + Math.random() * 12
      setPct(Math.min(100, p))
      if (p >= 100) { clearInterval(id); setStep(3) }
    }, 220)
  }
  const close = (v) => { onOpenChange(v); if (!v) setTimeout(() => { setStep(0); setPct(0) }, 200) }
  return (
    <Dialog open={open} onOpenChange={close} title="Pull a model" description="Download a model to Tritium and register it with Quantum." size="lg"
      footer={
        step === 0 ? <><Button variant="ghost" onClick={() => close(false)}>Cancel</Button><Button variant="primary" onClick={() => setStep(1)}>Continue</Button></> :
        step === 1 ? <><Button variant="ghost" onClick={() => setStep(0)}>Back</Button><Button variant="primary" onClick={start}><Download />Pull model</Button></> :
        step === 2 ? <Button variant="secondary" disabled>Downloading…</Button> :
        <Button variant="primary" onClick={() => { close(false); toast.success(`${name} is ready`, { description: `Loaded on ${device.toUpperCase()}` }) }}>Done</Button>
      }>
      <div className="stack lg">
        <Stepper current={step} steps={[{ label: 'Choose' }, { label: 'Configure' }, { label: 'Download' }, { label: 'Ready' }]} />
        {step === 0 && (
          <Field label="Model tag" hint="Any tag from your registry, e.g. llama3.1:8b, mistral:7b-instruct">
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mono" />
          </Field>
        )}
        {step === 1 && (
          <div className="grid c2">
            <Field label="Device"><Select value={device} onValueChange={setDevice} options={[{ value: 'rtx', label: 'RTX (discrete GPU)' }, { value: 'igpu', label: 'Radeon 890M (iGPU)' }, { value: 'npu', label: 'XDNA 2 NPU' }, { value: 'cpu', label: 'CPU only' }]} /></Field>
            <Field label="Quantization"><Select value="q4" onValueChange={() => {}} options={[{ value: 'q4', label: 'Q4_K_M (recommended)' }, { value: 'q5', label: 'Q5_K_M' }, { value: 'q8', label: 'Q8_0' }, { value: 'f16', label: 'F16' }]} /></Field>
          </div>
        )}
        {step >= 2 && (
          <div className="stack sm">
            <div className="row between" style={{ fontSize: 'var(--fs-sm)' }}><span className="mono">{name}</span><span className="tnum muted">{Math.round(pct)}%</span></div>
            <Progress value={pct} striped={step === 2} />
            <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{step === 2 ? 'Pulling layers from registry…' : 'Verified sha256 · registered with Quantum Hub'}</span>
          </div>
        )}
      </div>
    </Dialog>
  )
}

export default function Models() {
  const { settings, update } = useSettings()
  const [models, setModels] = useState(MODELS)
  const [view, setView] = useState('grid')
  const [q, setQ] = useState('')
  const [pull, setPull] = useState(false)
  const [detail, setDetail] = useState(null)

  const toggle = (id) => {
    setModels((ms) => ms.map((m) => (m.id === id ? { ...m, loaded: !m.loaded } : m)))
    const m = models.find((x) => x.id === id)
    toast(m.loaded ? `Unloaded ${id}` : `Loaded ${id}`, { description: m.loaded ? `Freed ${m.size} GB` : `${m.device} · ${m.size} GB` })
  }
  const remove = (id) => { setModels((ms) => ms.filter((m) => m.id !== id)); toast(`Removed ${id}`, { action: { label: 'Undo', onClick: () => setModels(MODELS) } }) }
  const menu = (m) => [
    { label: m.loaded ? 'Unload' : 'Load', icon: m.loaded ? Square : Play, onSelect: () => toggle(m.id) },
    { label: 'Set as chat default', icon: Cpu, onSelect: () => { update({ server: { model: m.id } }); toast.success(`${m.id} is now the default`) } },
    { label: 'Details', icon: Info, onSelect: () => setDetail(m) },
    { label: 'Copy tag', icon: Copy, shortcut: '⌘C', onSelect: () => navigator.clipboard?.writeText(m.id) },
    { type: 'sep' },
    { label: 'Delete', icon: Trash2, danger: true, onSelect: () => remove(m.id) }
  ]
  const filtered = useMemo(() => models.filter((m) => (m.id + m.family + m.tags.join(' ')).toLowerCase().includes(q.toLowerCase())), [models, q])
  const vram = models.filter((m) => m.loaded && m.device === 'RTX').reduce((a, m) => a + m.size, 0)

  const columns = useMemo(() => [
    { accessorKey: 'id', header: 'Model', cell: ({ row }) => <div><div className="mono" style={{ fontWeight: 550 }}>{row.original.id}</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{row.original.family}</div></div> },
    { accessorKey: 'params', header: 'Params' },
    { accessorKey: 'quant', header: 'Quant', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'size', header: 'Size', meta: { align: 'right' }, cell: ({ getValue }) => <span className="tnum">{getValue()} GB</span> },
    { accessorKey: 'device', header: 'Device', cell: ({ getValue }) => <Badge square>{getValue()}</Badge> },
    { accessorKey: 'loaded', header: 'Status', cell: ({ getValue }) => getValue() ? <Badge tone="success" dot="live">Loaded</Badge> : <Badge variant="outline">Idle</Badge> },
    { id: 'actions', header: '', enableSorting: false, cell: ({ row }) => <span onClick={(e) => e.stopPropagation()}><DropdownMenu trigger={<Button variant="ghost" size="sm" icon aria-label="Actions"><MoreHorizontal /></Button>} items={menu(row.original)} /></span> }
  ], [models]) // eslint-disable-line

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Models"
        description={`Local models available to ${settings.brand.app} on ${settings.brand.host}. ${vram.toFixed(1)} GB of RTX VRAM in use.`}
        actions={<Button variant="primary" onClick={() => setPull(true)}><Download />Pull model</Button>}
      />
      <div className="row between wrap" style={{ marginBottom: 16 }}>
        <div style={{ width: 300, maxWidth: '100%' }}>
          <InputGroup icon={Search}><Input placeholder="Search models, families, tags…" value={q} onChange={(e) => setQ(e.target.value)} /></InputGroup>
        </div>
        <Segmented value={view} onValueChange={setView} aria-label="View" options={[{ value: 'grid', label: 'Grid', icon: LayoutGrid, iconOnly: true }, { value: 'table', label: 'Table', icon: List, iconOnly: true }]} />
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={Boxes} title="No models match" action={<Button onClick={() => setQ('')}>Clear search</Button>}>Try a different name or tag.</EmptyState></Card>
      ) : view === 'grid' ? (
        <div className="grid auto" style={{ '--min': '270px' }}>
          {filtered.map((m) => (
            <Card key={m.id} interactive onClick={() => setDetail(m)}>
              <CardBody className="stack" style={{ gap: 14 }}>
                <div className="row between top">
                  <div style={{ minWidth: 0 }}>
                    <div className="mono truncate" style={{ fontWeight: 600 }}>{m.id}</div>
                    <div className="subtle" style={{ fontSize: 'var(--fs-xs)', marginTop: 2 }}>{m.family} · {m.params} · {m.quant}</div>
                  </div>
                  <span onClick={(e) => e.stopPropagation()}><DropdownMenu trigger={<Button variant="ghost" size="sm" icon aria-label="Actions"><MoreHorizontal /></Button>} items={menu(m)} /></span>
                </div>
                <div className="row wrap" style={{ gap: 6 }}>
                  {m.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
                  {settings.server.model === m.id && <Badge variant="solid">default</Badge>}
                </div>
                <div className="row between" style={{ fontSize: 'var(--fs-xs)', paddingTop: 12, borderTop: 'var(--border-w) solid var(--border)' }}>
                  <span className="subtle">{m.size} GB · {(m.ctx / 1024).toFixed(0)}k ctx · {m.device}</span>
                  <Tooltip content={m.loaded ? 'Unload from memory' : 'Load into memory'}>
                    <Button size="sm" variant={m.loaded ? 'secondary' : 'outline'} onClick={(e) => { e.stopPropagation(); toggle(m.id) }}>
                      {m.loaded ? <><span className="dot live" style={{ color: 'var(--success)' }} />Loaded</> : <><Play />Load</>}
                    </Button>
                  </Tooltip>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <Card><DataTable columns={columns} data={filtered} searchable={false} onRowClick={setDetail} /></Card>
      )}

      <PullDialog open={pull} onOpenChange={setPull} />
      <Sheet open={!!detail} onOpenChange={(v) => !v && setDetail(null)} title={detail?.id} description={detail?.family}
        footer={detail && <><Button variant="outline" onClick={() => { update({ server: { model: detail.id } }); toast.success('Default model updated') }}>Set default</Button><Button variant="primary" onClick={() => { toggle(detail.id); setDetail(null) }}>{models.find((m) => m.id === detail.id)?.loaded ? 'Unload' : 'Load'}</Button></>}>
        {detail && (
          <div className="stack lg">
            <DescriptionList items={[
              ['Parameters', detail.params], ['Quantization', <span className="mono">{detail.quant}</span>], ['Size on disk', `${detail.size} GB`],
              ['Context', `${detail.ctx.toLocaleString()} tokens`], ['Device', detail.device], ['Tags', detail.tags.join(', ')],
              ['Endpoint', <span className="mono" style={{ fontSize: 'var(--fs-xs)' }}>{settings.server.baseUrl}</span>]
            ]} />
          </div>
        )}
      </Sheet>
    </>
  )
}
