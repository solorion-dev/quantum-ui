import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, MoreHorizontal, Pause, Play, Settings2, MessageSquare, Trash2, Bot } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AGENTS, MODELS, statusTone } from '../../lib/quantum'
import { PageHeader, Card, CardBody, CardFooter, Button, Badge, Avatar, DropdownMenu, HoverCard, Tabs, Dialog, Field, Input, Select, Textarea, Switch, AlertDialog } from '../../components/ui'

export default function Agents() {
  const [agents, setAgents] = useState(AGENTS)
  const [filter, setFilter] = useState('all')
  const [create, setCreate] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [form, setForm] = useState({ name: '', role: '', model: 'llama3.1:8b', prompt: '', tools: true })
  const navigate = useNavigate()
  const shown = agents.filter((a) => filter === 'all' || (filter === 'active' ? a.status !== 'offline' && a.status !== 'idle' : a.status === filter))
  const setStatus = (id, status) => setAgents((as) => as.map((a) => (a.id === id ? { ...a, status } : a)))

  return (
    <>
      <PageHeader eyebrow="Workspace" title="Agents" description="Team Quantum — the agent fleet registered with Quantum Hub."
        actions={<Button variant="primary" onClick={() => setCreate(true)}><Plus />New agent</Button>} />
      <Tabs value={filter} onValueChange={setFilter} tabs={[
        { value: 'all', label: 'All', count: agents.length },
        { value: 'active', label: 'Active', count: agents.filter((a) => a.status === 'active' || a.status === 'busy').length },
        { value: 'idle', label: 'Idle', count: agents.filter((a) => a.status === 'idle').length },
        { value: 'offline', label: 'Offline', count: agents.filter((a) => a.status === 'offline').length }
      ]} />
      <div className="grid auto" style={{ '--min': '260px', marginTop: 20 }}>
        {shown.map((a) => (
          <Card key={a.id}>
            <CardBody className="stack" style={{ gap: 14 }}>
              <div className="row between top">
                <HoverCard trigger={<span style={{ cursor: 'default' }}><Avatar name={a.name} size={44} status={a.status === 'offline' ? 'off' : a.status === 'idle' ? 'away' : 'on'} /></span>}>
                  <div className="row top" style={{ gap: 12 }}>
                    <Avatar name={a.name} size={40} />
                    <div className="stack sm">
                      <strong>{a.name}</strong>
                      <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{a.role} on {a.team}.</span>
                      <span className="subtle mono" style={{ fontSize: 11 }}>{a.model}</span>
                    </div>
                  </div>
                </HoverCard>
                <DropdownMenu trigger={<Button variant="ghost" size="sm" icon aria-label="Agent actions"><MoreHorizontal /></Button>} items={[
                  { label: 'Message', icon: MessageSquare, onSelect: () => navigate('/app/chat') },
                  a.status === 'offline' ? { label: 'Start', icon: Play, onSelect: () => { setStatus(a.id, 'active'); toast.success(`${a.name} started`) } } : { label: 'Pause', icon: Pause, onSelect: () => { setStatus(a.id, 'idle'); toast(`${a.name} paused`) } },
                  { label: 'Configure', icon: Settings2, onSelect: () => setCreate(true) },
                  { type: 'sep' },
                  { label: 'Retire agent', icon: Trash2, danger: true, onSelect: () => setConfirm(a) }
                ]} />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{a.name}</div>
                <div className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{a.role}</div>
              </div>
              <div className="row wrap" style={{ gap: 6 }}>
                <Badge tone={statusTone(a.status)} dot={a.status === 'active' ? 'live' : true}>{a.status}</Badge>
                <Badge variant="outline">{a.team}</Badge>
              </div>
            </CardBody>
            <CardFooter style={{ justifyContent: 'space-between' }}>
              <span className="mono subtle truncate" style={{ fontSize: 11 }}>{a.model}</span>
              <span className="subtle tnum" style={{ fontSize: 'var(--fs-xs)' }}>{a.tasks} tasks</span>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Dialog open={create} onOpenChange={setCreate} title="New agent" description="Register an agent with Quantum Hub."
        footer={<><Button variant="ghost" onClick={() => setCreate(false)}>Cancel</Button><Button variant="primary" disabled={!form.name} onClick={() => {
          setAgents((as) => [...as, { id: form.name.toLowerCase(), name: form.name, role: form.role || 'Generalist', team: 'Team Quantum', model: form.model, status: 'active', tasks: 0 }])
          setCreate(false); toast.success(`${form.name} joined Team Quantum`); setForm({ ...form, name: '', role: '' })
        }}><Bot />Create agent</Button></>}>
        <div className="stack">
          <div className="grid c2">
            <Field label="Name" htmlFor="ag-name"><Input id="ag-name" placeholder="e.g. Photon" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Role" htmlFor="ag-role"><Input id="ag-role" placeholder="Research" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></Field>
          </div>
          <Field label="Model"><Select value={form.model} onValueChange={(v) => setForm({ ...form, model: v })} options={MODELS.filter((m) => !m.tags.includes('embedding')).map((m) => ({ value: m.id, label: m.id }))} /></Field>
          <Field label="Instructions" hint="Prepended as the system prompt."><Textarea rows={3} value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} placeholder="You are…" /></Field>
          <Switch id="ag-tools" label="Allow MCP tools" description="Grants access to the Quantum Hub tool gateway" checked={form.tools} onCheckedChange={(v) => setForm({ ...form, tools: v })} />
        </div>
      </Dialog>
      <AlertDialog open={!!confirm} onOpenChange={(v) => !v && setConfirm(null)} destructive confirmLabel="Retire"
        title={`Retire ${confirm?.name}?`} description="The agent will be deregistered from Quantum Hub. Its memories remain in The Hive."
        onConfirm={() => { setAgents((as) => as.filter((a) => a.id !== confirm.id)); toast(`${confirm.name} retired`) }} />
    </>
  )
}
