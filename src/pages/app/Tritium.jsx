import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { toast } from 'sonner'
import { RefreshCw, Power, Terminal, Cpu, MemoryStick, HardDrive, Thermometer, MoreHorizontal, RotateCcw, ScrollText, Square } from 'lucide-react'
import { useSettings } from '../../lib/settings'
import { HOST, DISKS, DISK_THRESHOLDS, SERVICES, TELEMETRY, statusTone, diskTone } from '../../lib/quantum'
import { PageHeader, Card, CardHeader, CardBody, Button, Badge, RingMeter, Progress, DescriptionList, ChartTooltip, ChartLegend, Alert, DropdownMenu, AlertDialog, Tabs, CodeBlock, Switch, Tooltip } from '../../components/ui'

function useLive(initial) {
  const [v, setV] = useState(initial)
  useEffect(() => {
    const id = setInterval(() => setV((o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, Math.max(3, Math.min(97, x + (Math.random() - 0.5) * 8))]))), 1800)
    return () => clearInterval(id)
  }, [])
  return v
}

const LOG = `[07:12:04] inference  loaded qwen2.5:14b on cuda:0 (9.0 GB) in 4.1s
[07:10:51] hub        GET /v1/models 200 3ms
[06:58:22] pulsar     WARN /mnt/red-drive usage 87% (warn ≥ 85%)
[06:40:10] hive       embedder healthy · flushed 128 queued writes
[06:39:58] hive       embedder restarted (exit 137 · OOM)
[05:03:00] release    QuantumHub-v2.4-stable promoted from experimental
[03:30:00] cron       prune: freed 41.2 GB on /mnt/fast`

export default function Tritium() {
  const { settings } = useSettings()
  const live = useLive({ cpu: 34, gpu: 51, ram: 62, temp: 58 })
  const [confirm, setConfirm] = useState(false)
  const [auto, setAuto] = useState(true)
  const red = DISKS.find((d) => d.mount === '/mnt/red-drive')
  const redPct = Math.round((red.used / red.size) * 100)

  return (
    <>
      <PageHeader
        eyebrow="Physical host"
        title={settings.brand.host}
        description={`${HOST.cpu} · ${HOST.os}. Hosts the ${settings.brand.app} server and all local services.`}
        actions={
          <>
            <Badge tone="success" dot="live" style={{ height: 32, padding: '0 12px' }}>Online · {HOST.uptime}</Badge>
            <Tooltip content="Refresh"><Button variant="outline" icon aria-label="Refresh" onClick={() => toast('Telemetry refreshed')}><RefreshCw /></Button></Tooltip>
            <Button variant="outline" onClick={() => toast('SSH: ssh scott@' + HOST.hostname)}><Terminal />SSH</Button>
            <Button variant="danger" onClick={() => setConfirm(true)}><Power />Reboot</Button>
          </>
        }
      />

      {redPct >= DISK_THRESHOLDS.warn && (
        <Alert tone="warning" title={`/mnt/red-drive is at ${redPct}%`} action={<Button size="sm" variant="outline" onClick={() => toast.promise(new Promise((r) => setTimeout(r, 1800)), { loading: 'Pruning ComfyUI outputs…', success: 'Freed 118 GB', error: 'Failed' })}>Prune now</Button>} className="mb">
          Above the {DISK_THRESHOLDS.warn}% warning line. Urgent at {DISK_THRESHOLDS.urgent}%, writes stop at {DISK_THRESHOLDS.stop}%.
        </Alert>
      )}

      <div className="grid c4" style={{ marginTop: 16 }}>
        {[
          { k: 'cpu', label: 'CPU', icon: Cpu, sub: HOST.cores },
          { k: 'gpu', label: 'GPU', icon: Cpu, sub: 'RTX · VRAM 61%' },
          { k: 'ram', label: 'Memory', icon: MemoryStick, sub: '79 / 128 GB' },
          { k: 'temp', label: 'Package temp', icon: Thermometer, sub: 'fans 1,240 rpm', unit: '°C' }
        ].map((m) => (
          <Card key={m.k}>
            <CardBody className="row" style={{ gap: 16 }}>
              <RingMeter value={live[m.k]} size={76} label={m.unit ? `${Math.round(live[m.k])}${m.unit}` : undefined} tone={live[m.k] > 85 ? 'danger' : live[m.k] > 70 ? 'warning' : undefined} />
              <div>
                <div className="stat-label"><m.icon />{m.label}</div>
                <div className="subtle" style={{ fontSize: 'var(--fs-xs)', marginTop: 4 }}>{m.sub}</div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid dash" style={{ marginTop: 16 }}>
        <Card className="span-8">
          <CardHeader title="Utilization" description="Last 24 hours" action={<ChartLegend items={[{ label: 'CPU', color: 'var(--accent)' }, { label: 'GPU', color: 'var(--fg-subtle)' }, { label: 'RAM', color: 'var(--border-strong)' }]} />} />
          <CardBody>
            <div style={{ height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={TELEMETRY} margin={{ left: -18, right: 6, top: 6 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="t" tickLine={false} axisLine={false} interval={3} />
                  <YAxis tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                  <RTooltip content={<ChartTooltip unit="%" />} cursor={{ stroke: 'var(--border-strong)' }} />
                  <Line type="monotone" dataKey="cpu" name="CPU" stroke="var(--accent)" strokeWidth={1.75} dot={false} />
                  <Line type="monotone" dataKey="gpu" name="GPU" stroke="var(--fg-subtle)" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="ram" name="RAM" stroke="var(--border-strong)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
        <Card className="span-4">
          <CardHeader title="Hardware" />
          <CardBody>
            <DescriptionList items={[
              ['Hostname', <span className="mono">{HOST.hostname}</span>], ['Address', <span className="mono">{HOST.ip}</span>], ['CPU', HOST.cpu],
              ['GPU', HOST.gpu], ['iGPU', HOST.igpu], ['NPU', HOST.npu], ['OS', HOST.os]
            ]} />
          </CardBody>
        </Card>

        <Card className="span-12">
          <CardHeader title="Services" description="Managed by Quantum Hub on this host" action={<Switch id="auto" size="sm" label="Auto-restart" checked={auto} onCheckedChange={setAuto} />} />
          <CardBody style={{ paddingTop: 12 }}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Service</th><th>Status</th><th>Port</th><th>Version</th><th className="num">Latency</th><th /></tr></thead>
                <tbody>
                  {SERVICES.map((s) => (
                    <tr key={s.id}>
                      <td><div style={{ fontWeight: 550 }}>{s.name}</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{s.desc}</div></td>
                      <td><Badge tone={statusTone(s.status)} dot={s.status === 'online' ? 'live' : true}>{s.status}</Badge></td>
                      <td className="mono">{s.port}</td>
                      <td className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{s.version}</td>
                      <td className="num tnum">{s.latency != null ? `${s.latency} ms` : '—'}</td>
                      <td style={{ width: 44 }}>
                        <DropdownMenu trigger={<Button variant="ghost" size="sm" icon aria-label="Service actions"><MoreHorizontal /></Button>} items={[
                          { label: 'Restart', icon: RotateCcw, onSelect: () => toast.promise(new Promise((r) => setTimeout(r, 1200)), { loading: `Restarting ${s.name}…`, success: `${s.name} restarted`, error: 'Failed' }) },
                          { label: 'View logs', icon: ScrollText },
                          { type: 'sep' },
                          { label: 'Stop', icon: Square, danger: true, onSelect: () => toast(`${s.name} stopped`) }
                        ]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card className="span-6">
          <CardHeader title="Storage" description={`Thresholds: warn ${DISK_THRESHOLDS.warn}% · urgent ${DISK_THRESHOLDS.urgent}% · stop ${DISK_THRESHOLDS.stop}%`} action={<HardDrive style={{ width: 16, color: 'var(--fg-subtle)' }} />} />
          <CardBody className="stack lg">
            {DISKS.map((d) => {
              const pct = Math.round((d.used / d.size) * 100)
              return (
                <div key={d.mount} className="stack sm">
                  <div className="row between" style={{ fontSize: 'var(--fs-sm)' }}>
                    <span><span className="mono" style={{ fontWeight: 550 }}>{d.mount}</span> <span className="subtle">{d.label} · {d.fs}</span></span>
                    <span className="tnum subtle">{(d.used / 1000).toFixed(2)} / {(d.size / 1000).toFixed(0)} TB</span>
                  </div>
                  <Progress value={pct} tone={diskTone(pct)} />
                </div>
              )
            })}
          </CardBody>
        </Card>
        <Card className="span-6">
          <CardHeader title="System log" description="journalctl -f, filtered" />
          <CardBody>
            <Tabs tabs={[
              { value: 'all', label: 'All', content: <CodeBlock code={LOG} lang="log" title="tritium · last 7 entries" /> },
              { value: 'warn', label: 'Warnings', content: <CodeBlock code={LOG.split('\n').filter((l) => /WARN|OOM/.test(l)).join('\n')} lang="log" /> }
            ]} variant="pills" />
          </CardBody>
        </Card>
        <Card className="span-12">
          <CardHeader title="Network" description="Inbound / outbound MB/s" />
          <CardBody>
            <div style={{ height: 160 }}>
              <ResponsiveContainer>
                <AreaChart data={TELEMETRY} margin={{ left: -18, right: 6 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="t" tickLine={false} axisLine={false} interval={2} />
                  <YAxis tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip />} />
                  <Area type="step" dataKey="requests" name="In" stroke="var(--accent)" fill="var(--accent-soft)" />
                  <Area type="step" dataKey="cpu" name="Out" stroke="var(--fg-subtle)" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm} destructive confirmLabel={`Reboot ${settings.brand.host}`}
        title={`Reboot ${settings.brand.host}?`} description={`All ${settings.brand.app} services, loaded models and active agent sessions will stop for about 2 minutes.`}
        onConfirm={() => toast.warning('Reboot scheduled', { description: 'Tritium will restart in 60 seconds.', action: { label: 'Cancel', onClick: () => toast('Reboot cancelled') } })} />
    </>
  )
}
