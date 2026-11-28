import { useEffect, useMemo, useState } from 'react'
import { AreaChart, Area, LineChart, Line, BarChart, Bar, RadialBarChart, RadialBar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, PolarAngleAxis } from 'recharts'
import { toast } from 'sonner'
import { Zap, Cpu, Gauge, Bot, MoreHorizontal, Inbox, SearchX, ServerOff, Rocket, GitBranch, AlertTriangle, Boxes, Settings, MessageSquare, Heart, Share2 } from 'lucide-react'
import { Demo } from '../Demo'
import { Card, CardHeader, CardBody, CardFooter, Button, Badge, Avatar, DataTable, DescriptionList, Stat, Timeline, CodeBlock, Kbd, Progress, RingMeter, Skeleton, Spinner, DotsLoader, EmptyState, DropdownMenu, ChartTooltip, ChartLegend, Segmented, Switch, Field } from '../../components/ui'
import { AGENTS, MODELS, TELEMETRY, USAGE_BY_MODEL, DISKS, statusTone, diskTone, HOST } from '../../lib/quantum'

export function CardDemo() {
  return (
    <>
      <Demo title="Anatomy" stage="col" code={`<Card>\n  <CardHeader title="Quantum Hub" description="Gateway & registry" action={…} />\n  <CardBody>…</CardBody>\n  <CardFooter>…</CardFooter>\n</Card>`}>
        <Card className="narrow" style={{ margin: '0 auto' }}>
          <CardHeader title="Quantum Hub" description="Gateway, auth & service registry" action={<DropdownMenu trigger={<Button variant="ghost" size="sm" icon aria-label="More"><MoreHorizontal /></Button>} items={[{ label: 'Restart' }, { label: 'View logs' }]} />} />
          <CardBody><DescriptionList items={[['Version', 'QuantumHub-v2.4-stable'], ['Port', '8780'], ['Uptime', '18d 6h']]} /></CardBody>
          <CardFooter><Button variant="ghost" size="sm">Logs</Button><Button variant="primary" size="sm">Open</Button></CardFooter>
        </Card>
      </Demo>
      <Demo title="Variants" stage="plain">
        <div className="grid c3 w-full">
          <Card><CardBody><strong>Default</strong><p className="muted" style={{ margin: '6px 0 0', fontSize: 'var(--fs-sm)' }}>Surface + border + subtle shadow.</p></CardBody></Card>
          <Card subtle><CardBody><strong>Subtle</strong><p className="muted" style={{ margin: '6px 0 0', fontSize: 'var(--fs-sm)' }}>Recessed, for secondary info.</p></CardBody></Card>
          <Card interactive onClick={() => toast('Card clicked')}><CardBody><strong>Interactive</strong><p className="muted" style={{ margin: '6px 0 0', fontSize: 'var(--fs-sm)' }}>Hover lifts. Click me.</p></CardBody></Card>
        </div>
      </Demo>
      <Demo title="Media card" stage="col">
        <Card className="narrow" style={{ margin: '0 auto', overflow: 'hidden' }}>
          <div style={{ height: 150, background: 'linear-gradient(180deg, var(--fg) 0 53%, var(--bg) 53% 60%, var(--fg-muted) 60%)', position: 'relative' }} />
          <CardBody>
            <div className="eyebrow">Nebula · Release</div>
            <div className="card-title" style={{ marginTop: 6 }}>NebulaStudio-v3.1-experimental</div>
            <p className="muted" style={{ fontSize: 'var(--fs-sm)', margin: '6px 0 0' }}>New canvas tools, faster ComfyUI handoff and a refreshed timeline.</p>
          </CardBody>
          <CardFooter style={{ justifyContent: 'space-between' }}>
            <div className="avatar-stack">{AGENTS.slice(0, 3).map((a) => <Avatar key={a.id} name={a.name} size={26} />)}</div>
            <div className="row" style={{ gap: 2 }}><Button variant="ghost" size="sm" icon aria-label="Like"><Heart /></Button><Button variant="ghost" size="sm" icon aria-label="Share"><Share2 /></Button></div>
          </CardFooter>
        </Card>
      </Demo>
    </>
  )
}

export function BadgeDemo() {
  return (
    <>
      <Demo title="Variants" code={`<Badge>Default</Badge>\n<Badge variant="solid">Solid</Badge>\n<Badge variant="outline">Outline</Badge>`}>
        <Badge>Default</Badge><Badge variant="solid">Solid</Badge><Badge variant="outline">Outline</Badge><Badge square>Square</Badge><Badge mono>v2.4.0</Badge>
      </Demo>
      <Demo title="Status"><Badge tone="success" dot="live">Online</Badge><Badge tone="warning" dot>Degraded</Badge><Badge tone="danger" dot>Offline</Badge><Badge tone="info" dot>Busy</Badge><Badge dot>Idle</Badge></Demo>
      <Demo title="Release naming" description="AppName-vX.x-status"><Badge variant="solid">QuantumHub-v2.4-stable</Badge><Badge variant="outline">Hive-v1.3-experimental</Badge><Badge variant="outline" tone="warning">Eclipse-v1.3-development</Badge></Demo>
    </>
  )
}

export function AvatarDemo() {
  return (
    <>
      <Demo title="Sizes & fallback" code={`<Avatar name="Scott Venable" size={40} status="on" />`}>
        {[24, 32, 40, 56, 72].map((s) => <Avatar key={s} name="Scott Venable" size={s} />)}
        <Avatar name="Quantum" size={40} square />
      </Demo>
      <Demo title="Presence"><Avatar name="Cooper" size={44} status="on" /><Avatar name="Ion" size={44} status="away" /><Avatar name="Neutrino" size={44} status="off" /></Demo>
      <Demo title="Stack"><div className="avatar-stack">{AGENTS.map((a) => <Avatar key={a.id} name={a.name} size={34} />)}</div><span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{AGENTS.length} agents</span></Demo>
    </>
  )
}

export function TableDemo() {
  const [striped, setStriped] = useState(false)
  const [selectable, setSelectable] = useState(true)
  const columns = useMemo(() => [
    { accessorKey: 'id', header: 'Model', cell: ({ getValue }) => <span className="mono" style={{ fontWeight: 550 }}>{getValue()}</span> },
    { accessorKey: 'family', header: 'Family' },
    { accessorKey: 'params', header: 'Params' },
    { accessorKey: 'size', header: 'Size', meta: { align: 'right' }, cell: ({ getValue }) => <span className="tnum">{getValue()} GB</span> },
    { accessorKey: 'device', header: 'Device', cell: ({ getValue }) => <Badge square>{getValue()}</Badge> },
    { accessorKey: 'loaded', header: 'Status', cell: ({ getValue }) => (getValue() ? <Badge tone="success" dot>Loaded</Badge> : <Badge variant="outline">Idle</Badge>) }
  ], [])
  return (
    <Demo title="TanStack Table" description="Click headers to sort; type to filter; select rows." stage="col start plain tight"
      controls={<><Switch id="ts" size="sm" label="Striped" checked={striped} onCheckedChange={setStriped} /><Switch id="tsel" size="sm" label="Selectable" checked={selectable} onCheckedChange={setSelectable} /></>}>
      <div className="w-full"><DataTable columns={columns} data={MODELS} pageSize={5} striped={striped} selectable={selectable} toolbar={({ selected }) => selected > 0 && <Button size="sm" variant="outline" onClick={() => toast(`${selected} selected`)}>Act on {selected}</Button>} /></div>
    </Demo>
  )
}

export function ListDemo() {
  return (
    <Demo title="Host specs" stage="col">
      <Card className="mid" style={{ margin: '0 auto' }}><CardHeader title="Tritium" description="Physical host" /><CardBody><DescriptionList items={[['CPU', HOST.cpu], ['Cores', HOST.cores], ['GPU', HOST.gpu], ['NPU', HOST.npu], ['OS', HOST.os], ['Hostname', <span className="mono">{HOST.hostname}</span>]]} /></CardBody></Card>
    </Demo>
  )
}

function Spark({ k = 'tokens' }) {
  return (
    <div style={{ height: 40, marginTop: 12 }}>
      <ResponsiveContainer><AreaChart data={TELEMETRY}><Area type="monotone" dataKey={k} stroke="var(--accent)" fill="var(--accent-soft)" strokeWidth={1.5} /></AreaChart></ResponsiveContainer>
    </div>
  )
}
export function StatDemo() {
  return (
    <>
      <Demo title="KPI tiles" stage="plain"><div className="grid c4 w-full">
        <Stat label="Requests" value="3,482" delta={12.4} icon={Zap} hint="vs yesterday" />
        <Stat label="Tokens / sec" value="61.8" delta={4.1} icon={Gauge} />
        <Stat label="CPU" value="34%" delta={-3.2} icon={Cpu} />
        <Stat label="Agents" value="7/8" icon={Bot} hint="Team Quantum" />
      </div></Demo>
      <Demo title="With sparkline" stage="plain"><div className="grid c3 w-full">
        <Stat label="Throughput" value="1.08k" delta={6.2} hint="tok/min"><Spark /></Stat>
        <Stat label="Requests" value="182" delta={-2.4} hint="/hour"><Spark k="requests" /></Stat>
        <Stat label="GPU" value="51%" delta={8} hint="RTX"><Spark k="gpu" /></Stat>
      </div></Demo>
    </>
  )
}

export function ChartDemo() {
  const [type, setType] = useState('area')
  const pie = USAGE_BY_MODEL.map((u, i) => ({ ...u, fill: ['var(--fg)', 'var(--fg-muted)', 'var(--fg-subtle)', 'var(--border-strong)', 'var(--border)'][i] }))
  return (
    <>
      <Demo title="Time series" stage="col plain tight" controls={<Segmented value={type} onValueChange={setType} options={[{ value: 'area', label: 'Area' }, { value: 'line', label: 'Line' }, { value: 'bar', label: 'Bar' }]} />}>
        <div className="w-full">
          <ChartLegend items={[{ label: 'CPU', color: 'var(--accent)' }, { label: 'GPU', color: 'var(--fg-subtle)' }]} />
          <div style={{ height: 280, marginTop: 8 }}>
            <ResponsiveContainer>
              {type === 'area' ? (
                <AreaChart data={TELEMETRY} margin={{ left: -18, right: 6, top: 6 }}>
                  <CartesianGrid vertical={false} /><XAxis dataKey="t" tickLine={false} axisLine={false} interval={3} /><YAxis tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip unit="%" />} />
                  <Area type="monotone" dataKey="cpu" name="CPU" stroke="var(--accent)" fill="var(--accent-soft)" strokeWidth={1.75} />
                  <Area type="monotone" dataKey="gpu" name="GPU" stroke="var(--fg-subtle)" fill="transparent" strokeWidth={1.5} />
                </AreaChart>
              ) : type === 'line' ? (
                <LineChart data={TELEMETRY} margin={{ left: -18, right: 6, top: 6 }}>
                  <CartesianGrid vertical={false} /><XAxis dataKey="t" tickLine={false} axisLine={false} interval={3} /><YAxis tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip unit="%" />} />
                  <Line type="monotone" dataKey="cpu" name="CPU" stroke="var(--accent)" strokeWidth={1.75} dot={false} />
                  <Line type="monotone" dataKey="gpu" name="GPU" stroke="var(--fg-subtle)" strokeWidth={1.5} dot={false} strokeDasharray="4 3" />
                </LineChart>
              ) : (
                <BarChart data={TELEMETRY.slice(-12)} margin={{ left: -18, right: 6, top: 6 }}>
                  <CartesianGrid vertical={false} /><XAxis dataKey="t" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip unit="%" />} cursor={{ fill: 'var(--muted)' }} />
                  <Bar dataKey="cpu" name="CPU" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="gpu" name="GPU" fill="var(--border-strong)" radius={[3, 3, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </Demo>
      <Demo title="Radial & donut" stage="plain">
        <div className="grid c2 w-full">
          <Card><CardHeader title="VRAM" description="RTX" /><CardBody><div style={{ height: 200 }}>
            <ResponsiveContainer><RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ v: 61 }]} startAngle={90} endAngle={-270}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} /><RadialBar dataKey="v" fill="var(--accent)" background={{ fill: 'var(--muted)' }} cornerRadius={20} />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 26, fontWeight: 600, fill: 'var(--fg)' }}>61%</text>
            </RadialBarChart></ResponsiveContainer>
          </div></CardBody></Card>
          <Card><CardHeader title="Tokens by model" /><CardBody><div style={{ height: 200 }}>
            <ResponsiveContainer><PieChart><RTooltip content={<ChartTooltip unit="k" />} />
              <Pie data={pie} dataKey="tokens" nameKey="model" innerRadius={52} outerRadius={84} paddingAngle={2} stroke="var(--surface)">{pie.map((p) => <Cell key={p.model} fill={p.fill} />)}</Pie>
            </PieChart></ResponsiveContainer>
          </div></CardBody></Card>
        </div>
      </Demo>
    </>
  )
}

export function TimelineDemo() {
  return (
    <Demo title="Activity" stage="col">
      <Card className="mid" style={{ margin: '0 auto' }}><CardBody>
        <Timeline items={[
          { title: 'QuantumHub-v2.4-stable released', time: '05:03', body: 'Promoted from experimental after a 48h soak.', icon: Rocket, solid: true },
          { title: 'Branch merged', time: 'Yesterday', body: 'experimental → stable', icon: GitBranch },
          { title: 'Storage warning', time: 'Yesterday', body: '/mnt/red-drive crossed 85%', icon: AlertTriangle },
          { title: 'Model pulled', time: 'Nov 24', body: 'qwen2.5:14b · Q4_K_M · 9.0 GB', icon: Boxes },
          { title: 'Organization named Solorion', time: 'Oct 18', body: 'Sol + Orion — home and the stars.' }
        ]} />
      </CardBody></Card>
    </Demo>
  )
}

export function CodeDemo() {
  return (
    <>
      <Demo title="Code block" stage="col">
        <div className="mid" style={{ margin: '0 auto' }}><CodeBlock title="chat.js" code={`// Talk to Quantum on Tritium (OpenAI-compatible)
const res = await fetch('http://tritium.local:11434/v1/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ model: 'llama3.1:8b', messages })
})
export default res`} /></div>
      </Demo>
      <Demo title="Inline & keyboard">
        <span>Run <code className="code-inline">npm run dev</code> then press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to open the palette, or <Kbd>⌘</Kbd> <Kbd>,</Kbd> for settings.</span>
      </Demo>
    </>
  )
}

export function ProgressDemo() {
  const [v, setV] = useState(32)
  useEffect(() => { const id = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 4)), 400); return () => clearInterval(id) }, [])
  return (
    <>
      <Demo title="Linear" stage="col">
        <div className="mid stack lg" style={{ margin: '0 auto' }}>
          <Progress value={v} />
          <Progress value={64} size="sm" />
          <Progress value={72} size="lg" striped />
          <Progress indeterminate />
        </div>
      </Demo>
      <Demo title="Threshold-aware storage" description="Warn at 85%, urgent at 90% — Tritium policy." stage="col">
        <div className="mid stack lg" style={{ margin: '0 auto' }}>
          {DISKS.map((d) => { const pct = Math.round((d.used / d.size) * 100); return (
            <div key={d.mount} className="stack sm"><div className="row between" style={{ fontSize: 'var(--fs-sm)' }}><span className="mono">{d.mount}</span><span className="tnum">{pct}%</span></div><Progress value={pct} tone={diskTone(pct)} /></div>
          ) })}
        </div>
      </Demo>
      <Demo title="Ring meters"><RingMeter value={v} /><RingMeter value={51} size={72} sub="GPU" /><RingMeter value={88} size={72} tone="warning" sub="Disk" /><RingMeter value={96} size={72} tone="danger" sub="Temp" /></Demo>
    </>
  )
}

export function SkeletonDemo() {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <Demo title="Content placeholder" stage="col" controls={<Switch id="sk" size="sm" label="Loading" checked={loading} onCheckedChange={setLoading} />}>
        <Card className="narrow" style={{ margin: '0 auto' }}><CardBody>
          {loading ? (
            <div className="row top" style={{ gap: 14 }}><Skeleton w={44} h={44} r="50%" /><div className="stack sm grow"><Skeleton w="60%" h={14} /><Skeleton w="90%" h={11} /><Skeleton w="75%" h={11} /></div></div>
          ) : (
            <div className="row top" style={{ gap: 14 }}><Avatar name="Cooper" size={44} /><div><strong>Cooper</strong><div className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Chief of Staff · coordinating the dsect → solorion migration.</div></div></div>
          )}
        </CardBody></Card>
      </Demo>
      <Demo title="Loaders"><Spinner /><Spinner size="lg" /><DotsLoader /><Button variant="primary" loading>Loading</Button></Demo>
    </>
  )
}

export function EmptyDemo() {
  return (
    <Demo title="Empty states" stage="plain">
      <div className="grid c3 w-full">
        <Card><EmptyState icon={Inbox} title="No conversations yet" action={<Button variant="primary" size="sm"><MessageSquare />Start a chat</Button>}>Your chats with Quantum will appear here.</EmptyState></Card>
        <Card><EmptyState icon={SearchX} title="No results" action={<Button size="sm">Clear filters</Button>}>Nothing matches “quasar”.</EmptyState></Card>
        <Card><EmptyState icon={ServerOff} title="Server unreachable" action={<Button variant="outline" size="sm"><Settings />Check settings</Button>}>Couldn’t connect to tritium.local.</EmptyState></Card>
      </div>
    </Demo>
  )
}
