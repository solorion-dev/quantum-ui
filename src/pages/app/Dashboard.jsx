import { Link, useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Cpu, Gauge, Zap, MessageSquare, ArrowRight, Server, Plus, Activity, Boxes, Bot, BrainCircuit, Rocket, AlertTriangle, Sparkles, HardDrive } from 'lucide-react'
import { toast } from 'sonner'
import { useSettings } from '../../lib/settings'
import { SERVICES, AGENTS, ACTIVITY, TELEMETRY, USAGE_BY_MODEL, DISKS, DISK_THRESHOLDS, MODELS, statusTone, diskTone } from '../../lib/quantum'
import { PageHeader, Card, CardHeader, CardBody, Stat, Button, Badge, Avatar, Timeline, Progress, ChartTooltip, Segmented, Tooltip, cx } from '../../components/ui'
import { useState } from 'react'

const ACT_ICON = { model: Boxes, alert: AlertTriangle, memory: BrainCircuit, release: Rocket, ops: Activity }

export default function Dashboard() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [range, setRange] = useState('24h')
  const data = range === '24h' ? TELEMETRY : TELEMETRY.slice(-8)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const online = SERVICES.filter((s) => s.status === 'online').length
  const loaded = MODELS.filter((m) => m.loaded)

  return (
    <>
      <PageHeader
        eyebrow={`${settings.brand.org} · ${settings.brand.app}`}
        title={`${greet}, Scott`}
        description={`${settings.brand.app} is running on ${settings.brand.host}. ${online} of ${SERVICES.length} services online, ${loaded.length} models warm.`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/app/tritium')}><Server />{settings.brand.host}</Button>
            <Button variant="primary" onClick={() => navigate('/app/chat')}><MessageSquare />New chat</Button>
          </>
        }
      />

      <div className="grid c4">
        <Stat label="Requests today" value="3,482" delta={12.4} icon={Zap} hint="vs. yesterday" />
        <Stat label="Tokens / sec" value="61.8" delta={4.1} icon={Gauge} hint="p50 · qwen2.5:14b" />
        <Stat label="CPU load" value="34%" delta={-3.2} icon={Cpu} hint="12 cores" />
        <Stat label="Active agents" value={`${AGENTS.filter((a) => a.status !== 'offline').length}/${AGENTS.length}`} icon={Bot} hint="Team Quantum" />
      </div>

      <div className="grid dash" style={{ marginTop: 16 }}>
        <Card className="span-8">
          <CardHeader
            title="Throughput"
            description="Tokens generated per minute across all models"
            action={<Segmented value={range} onValueChange={setRange} options={[{ value: '8h', label: '8h' }, { value: '24h', label: '24h' }]} aria-label="Range" />}
          />
          <CardBody style={{ paddingTop: 12 }}>
            <div style={{ height: 292 }}>
              <ResponsiveContainer>
                <AreaChart data={data} margin={{ left: -18, right: 4, top: 8 }}>
                  <defs>
                    <linearGradient id="g-tok" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="t" tickLine={false} axisLine={false} interval={range === '24h' ? 3 : 1} />
                  <YAxis tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border-strong)' }} />
                  <Area type="monotone" dataKey="tokens" name="Tokens/min" stroke="var(--accent)" strokeWidth={1.75} fill="url(#g-tok)" />
                  <Area type="monotone" dataKey="requests" name="Requests" stroke="var(--fg-subtle)" strokeWidth={1.25} strokeDasharray="4 4" fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card className="span-4">
          <CardHeader title="Services" description="Quantum Hub registry" action={<Badge dot="live" tone="success">{online} up</Badge>} />
          <CardBody style={{ paddingTop: 12 }}>
            <div className="stack" style={{ gap: 2 }}>
              {SERVICES.slice(0, 7).map((s) => (
                <div key={s.id} className="row between" style={{ padding: '7px 0', borderBottom: 'var(--border-w) solid var(--border)' }}>
                  <div className="row" style={{ gap: 10, minWidth: 0 }}>
                    <span className="dot" style={{ color: `var(--${statusTone(s.status) || 'fg-subtle'})` }} />
                    <span className="truncate" style={{ fontSize: 'var(--fs-sm)' }}>{s.name}</span>
                  </div>
                  <span className="mono subtle tnum" style={{ fontSize: 'var(--fs-xs)' }}>{s.latency != null ? `${s.latency} ms` : '—'}</span>
                </div>
              ))}
            </div>
            <Button variant="link" size="sm" style={{ marginTop: 12, paddingLeft: 0 }} onClick={() => navigate('/app/tritium')}>
              View all on {settings.brand.host}<ArrowRight />
            </Button>
          </CardBody>
        </Card>

        <Card className="span-4">
          <CardHeader title="Storage" description={`${settings.brand.host} volumes · warn at ${DISK_THRESHOLDS.warn}%`} action={<HardDrive style={{ width: 16, color: 'var(--fg-subtle)' }} />} />
          <CardBody className="stack" style={{ paddingTop: 14, gap: 16 }}>
            {DISKS.map((d) => {
              const pct = Math.round((d.used / d.size) * 100)
              return (
                <div key={d.mount} className="stack" style={{ gap: 6 }}>
                  <div className="row between" style={{ fontSize: 'var(--fs-xs)' }}>
                    <span><span className="mono">{d.mount}</span> <span className="subtle">· {d.label}</span></span>
                    <span className={cx('tnum', pct >= DISK_THRESHOLDS.warn && 'warning-text')} style={{ fontWeight: 550 }}>{pct}%</span>
                  </div>
                  <Progress value={pct} size="sm" tone={diskTone(pct)} />
                </div>
              )
            })}
          </CardBody>
        </Card>

        <Card className="span-4">
          <CardHeader title="Usage by model" description="Thousand tokens, last 7 days" />
          <CardBody style={{ paddingTop: 8 }}>
            <div style={{ height: 210 }}>
              <ResponsiveContainer>
                <BarChart data={USAGE_BY_MODEL} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="model" width={92} tickLine={false} axisLine={false} />
                  <RTooltip content={<ChartTooltip unit="k" />} cursor={{ fill: 'var(--muted)' }} />
                  <Bar dataKey="tokens" name="Tokens" fill="var(--accent)" radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card className="span-4">
          <CardHeader title="Recent activity" action={<Button variant="ghost" size="sm" onClick={() => navigate('/app/memory')}>All</Button>} />
          <CardBody style={{ paddingTop: 14 }}>
            <Timeline items={ACTIVITY.slice(0, 4).map((a, i) => ({ ...a, icon: ACT_ICON[a.kind], solid: i === 0 }))} />
          </CardBody>
        </Card>

        <Card className="span-7">
          <CardHeader title="Team Quantum" description="Agents registered with the Hub" action={<Button variant="outline" size="sm" onClick={() => navigate('/app/agents')}>Manage</Button>} />
          <CardBody style={{ paddingTop: 10 }}>
            <div className="grid c2" style={{ gap: 4 }}>
              {AGENTS.slice(0, 6).map((a) => (
                <div key={a.id} className="row" style={{ gap: 12, padding: '8px 0' }}>
                  <Avatar name={a.name} size={34} status={a.status === 'offline' ? 'off' : a.status === 'idle' ? 'away' : 'on'} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 550, fontSize: 'var(--fs-sm)' }}>{a.name}</div>
                    <div className="subtle truncate" style={{ fontSize: 'var(--fs-xs)' }}>{a.role} · <span className="mono">{a.model}</span></div>
                  </div>
                  <Badge tone={statusTone(a.status)} variant="outline">{a.status}</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card className="span-5">
          <CardHeader title="Quick actions" />
          <CardBody className="grid c2" style={{ paddingTop: 12, gap: 10 }}>
            {[
              { icon: Sparkles, label: 'Ask Quantum', to: '/app/chat' },
              { icon: Plus, label: 'Load a model', to: '/app/models' },
              { icon: BrainCircuit, label: 'Search memory', to: '/app/memory' },
              { icon: Activity, label: 'Run health check', fn: () => toast.promise(new Promise((r) => setTimeout(r, 1600)), { loading: `Checking ${settings.brand.host}…`, success: 'All critical services healthy', error: 'Check failed' }) }
            ].map((q) => (
              <Card key={q.label} interactive flat as="button" onClick={() => (q.fn ? q.fn() : navigate(q.to))}>
                <div className="stack" style={{ padding: 14, gap: 10 }}>
                  <q.icon style={{ width: 18, height: 18 }} />
                  <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 500 }}>{q.label}</span>
                </div>
              </Card>
            ))}
          </CardBody>
        </Card>
      </div>
    </>
  )
}
