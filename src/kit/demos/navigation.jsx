import { useState } from 'react'
import { toast } from 'sonner'
import { Command } from 'cmdk'
import { House, Compass, Plus, Inbox, CircleUser, User, Settings, LogOut, Copy, Scissors, Clipboard, Trash2, Share2, Download, MoreHorizontal, Pencil, FolderOpen, RefreshCw, MessageSquare, Server, Boxes, Search, LayoutDashboard, Bot, Sun, Moon, Archive, Star, Bell, Cpu } from 'lucide-react'
import { Demo } from '../Demo'
import { Tabs, Accordion, Breadcrumb, Pagination, Stepper, DropdownMenu, ContextMenu, Button, Card, CardBody, ScrollArea, Carousel, PanelGroup, Panel, ResizeHandle, Separator, Badge, Kbd, Avatar, Stat, BottomNav, Segmented, Switch, Field } from '../../components/ui'
import { HorizonMark } from '../../components/brand/Logo'
import { MEMORIES, AGENTS } from '../../lib/quantum'

export function TabsDemo() {
  return (
    <>
      <Demo title="Underline" stage="col start plain">
        <div className="w-full">
          <Tabs tabs={[
            { value: 'overview', label: 'Overview', content: <p className="muted" style={{ margin: 0 }}>Service overview — health, version and uptime.</p> },
            { value: 'logs', label: 'Logs', count: 12, content: <p className="muted" style={{ margin: 0 }}>Streaming logs from the service.</p> },
            { value: 'config', label: 'Config', content: <p className="muted" style={{ margin: 0 }}>Environment and runtime options.</p> },
            { value: 'disabled', label: 'Disabled', disabled: true, content: null }
          ]} />
        </div>
      </Demo>
      <Demo title="Pills with icons" stage="col start plain">
        <div className="w-full">
          <Tabs variant="pills" tabs={[
            { value: 'chat', label: 'Chat', icon: MessageSquare, content: <p className="muted" style={{ margin: 0 }}>Conversations</p> },
            { value: 'models', label: 'Models', icon: Boxes, content: <p className="muted" style={{ margin: 0 }}>Model library</p> },
            { value: 'host', label: 'Host', icon: Server, content: <p className="muted" style={{ margin: 0 }}>Tritium</p> }
          ]} />
        </div>
      </Demo>
    </>
  )
}

export function AccordionDemo() {
  const items = [
    { title: 'What is Quantum?', content: 'Quantum is Solorion’s local AI server — a hub, model runtime, memory system and agent fleet.' },
    { title: 'What is Tritium?', content: 'Tritium is the physical machine that hosts Quantum: a Ryzen AI workstation with an RTX GPU, an iGPU and an NPU.' },
    { title: 'Can I connect my own server?', content: 'Yes. Any OpenAI-compatible endpoint (Ollama, LM Studio, llama.cpp, vLLM) works — set it in Settings → Server.' },
    { title: 'Is everything open source?', content: 'Every component here uses MIT/ISC/OFL-licensed libraries: Radix UI, Lucide, Sonner, Vaul, cmdk, TanStack, Recharts and more.' }
  ]
  return (
    <>
      <Demo title="Single (collapsible)" stage="col"><div className="mid" style={{ margin: '0 auto' }}><Accordion items={items} defaultValue="0" /></div></Demo>
      <Demo title="Multiple" stage="col"><div className="mid" style={{ margin: '0 auto' }}><Accordion type="multiple" items={items.slice(0, 3)} defaultValue={['0', '1']} /></div></Demo>
    </>
  )
}

export function BreadcrumbDemo() {
  return (
    <Demo title="Breadcrumb" stage="col">
      <div className="stack" style={{ alignItems: 'center' }}>
        <Breadcrumb items={[{ label: 'Quantum', to: '/app' }, { label: 'Tritium', to: '/app/tritium' }, { label: 'Services' }]} />
        <Breadcrumb items={[{ label: 'Kit', to: '/kit' }, { label: 'Navigation', to: '/kit' }, { label: 'Breadcrumb' }]} />
      </div>
    </Demo>
  )
}

export function PaginationDemo() {
  const [p, setP] = useState(4)
  const [q, setQ] = useState(1)
  return (
    <>
      <Demo title="Many pages"><Pagination page={p} total={24} onChange={setP} /></Demo>
      <Demo title="Few pages"><Pagination page={q} total={4} onChange={setQ} /></Demo>
    </>
  )
}

export function StepperDemo() {
  const [s, setS] = useState(1)
  const steps = [{ label: 'Connect', description: 'Point at Tritium' }, { label: 'Choose model', description: 'Pick a default' }, { label: 'Agents', description: 'Enable the fleet' }, { label: 'Done', description: 'Start chatting' }]
  return (
    <Demo title="Onboarding" stage="col">
      <div className="mid stack lg" style={{ margin: '0 auto' }}>
        <Stepper steps={steps} current={s} />
        <div className="row end">
          <Button variant="ghost" disabled={s === 0} onClick={() => setS(s - 1)}>Back</Button>
          <Button variant="primary" onClick={() => (s < steps.length - 1 ? setS(s + 1) : (toast.success('Setup complete'), setS(0)))}>{s < steps.length - 1 ? 'Next' : 'Finish'}</Button>
        </div>
      </div>
    </Demo>
  )
}

export function DropdownDemo() {
  const [show, setShow] = useState({ status: true, activity: false })
  const [sort, setSort] = useState('recent')
  return (
    <Demo title="Menus" description="Icons, shortcuts, checkboxes, radio items and submenus.">
      <DropdownMenu align="start" trigger={<Button variant="outline"><Avatar name="Scott Venable" size={20} />Account</Button>} items={[
        { type: 'label', label: 'scott@solorion.dev' },
        { label: 'Profile', icon: User, shortcut: '⇧⌘P' },
        { label: 'Settings', icon: Settings, shortcut: '⌘,' },
        { label: 'Notifications', icon: Bell },
        { type: 'sep' },
        { label: 'Sign out', icon: LogOut, danger: true, onSelect: () => toast('Signed out') }
      ]} />
      <DropdownMenu align="start" trigger={<Button variant="outline">View options</Button>} items={[
        { type: 'label', label: 'Show' },
        { type: 'check', label: 'Status bar', checked: show.status, onCheckedChange: (v) => setShow({ ...show, status: v }) },
        { type: 'check', label: 'Activity', checked: show.activity, onCheckedChange: (v) => setShow({ ...show, activity: v }) },
        { type: 'sep' },
        { type: 'label', label: 'Sort by' },
        { type: 'radio', value: sort, onValueChange: setSort, options: [{ value: 'recent', label: 'Most recent' }, { value: 'name', label: 'Name' }, { value: 'size', label: 'Size' }] }
      ]} />
      <DropdownMenu trigger={<Button variant="ghost" icon aria-label="More"><MoreHorizontal /></Button>} items={[
        { label: 'Rename', icon: Pencil },
        { label: 'Duplicate', icon: Copy, shortcut: '⌘D' },
        { type: 'sub', label: 'Share', icon: Share2, items: [{ label: 'Copy link' }, { label: 'Send to agent…' }, { label: 'Export as Markdown', icon: Download }] },
        { label: 'Archive', icon: Archive },
        { type: 'sep' },
        { label: 'Delete', icon: Trash2, danger: true, shortcut: '⌫' }
      ]} />
    </Demo>
  )
}

export function ContextMenuDemo() {
  return (
    <Demo title="Right-click the area" stage="col">
      <ContextMenu items={[
        { label: 'Open', icon: FolderOpen },
        { label: 'Refresh', icon: RefreshCw, shortcut: '⌘R' },
        { type: 'sep' },
        { label: 'Cut', icon: Scissors, shortcut: '⌘X' },
        { label: 'Copy', icon: Copy, shortcut: '⌘C' },
        { label: 'Paste', icon: Clipboard, shortcut: '⌘V', disabled: true },
        { type: 'sep' },
        { label: 'Add to favorites', icon: Star },
        { label: 'Move to trash', icon: Trash2, danger: true }
      ]}>
        <div className="mid" style={{ margin: '0 auto', height: 180, border: '1.5px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', display: 'grid', placeItems: 'center', color: 'var(--fg-subtle)', background: 'var(--surface)', userSelect: 'none' }}>
          Right-click (or long-press) here
        </div>
      </ContextMenu>
    </Demo>
  )
}

export function CommandDemo() {
  return (
    <Demo title="Inline command list" description="The global palette opens with ⌘K / Ctrl K from anywhere." stage="col">
      <div className="mid" style={{ margin: '0 auto' }}>
        <Command className="cmdk inline">
          <div className="cmdk-input-wrap"><Search /><Command.Input placeholder="Search…" /></div>
          <Command.List style={{ maxHeight: 280 }}>
            <Command.Empty>No results.</Command.Empty>
            <Command.Group heading="Navigate">
              <Command.Item onSelect={() => toast('Overview')}><LayoutDashboard />Overview</Command.Item>
              <Command.Item onSelect={() => toast('Chat')}><MessageSquare />Chat<span className="shortcut"><Kbd>G</Kbd> <Kbd>C</Kbd></span></Command.Item>
              <Command.Item onSelect={() => toast('Agents')}><Bot />Agents</Command.Item>
              <Command.Item onSelect={() => toast('Tritium')}><Cpu />Tritium</Command.Item>
            </Command.Group>
            <Command.Group heading="Theme">
              <Command.Item onSelect={() => toast('Light')}><Sun />Light</Command.Item>
              <Command.Item onSelect={() => toast('Dark')}><Moon />Dark</Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Try the real one: <Kbd>⌘</Kbd> <Kbd>K</Kbd></span>
        </div>
      </div>
    </Demo>
  )
}

const BN_ITEMS = [
  { value: 'home', label: 'Home', icon: House },
  { value: 'explore', label: 'Explore', icon: Compass },
  { value: 'chat', label: 'Chat', icon: MessageSquare },
  { value: 'inbox', label: 'Inbox', icon: Inbox },
  { value: 'me', label: 'Profile', icon: CircleUser }
]
const BN_CODE = `import { BottomNav } from '../components/ui'
import { House, Compass, MessageSquare, Inbox, CircleUser } from 'lucide-react'

// Router links: the active tab follows the URL
<BottomNav items={[
  { to: '/app', label: 'Home', icon: House, end: true },
  { to: '/app/explore', label: 'Explore', icon: Compass },
  { to: '/app/chat', label: 'Chat', icon: MessageSquare, badge: 3 },
  { to: '/app/inbox', label: 'Inbox', icon: Inbox, dot: true },
  { to: '/app/me', label: 'Profile', icon: CircleUser }
]} hideOnScroll />

// Or controlled, without the router
<BottomNav value={tab} onValueChange={setTab} labels="active" variant="floating" items={[…]} />`

function PhoneFrame({ children, scrollRef, height = 440 }) {
  return (
    <div className="bn-phone" style={{ height }}>
      <div className="bn-phone-screen" ref={scrollRef}>{children}</div>
    </div>
  )
}
function PhoneContent({ title, rows = 6 }) {
  return (
    <div className="bn-phone-content">
      <div className="bn-phone-title">{title}</div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="bn-phone-row">
          <Avatar name={['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Linus T', 'Katherine J', 'Edsger D', 'Barbara L', 'Ken T'][i % 8]} size={32} />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="bn-phone-line" style={{ width: `${60 + ((i * 17) % 30)}%` }} />
            <div className="bn-phone-line subtle" style={{ width: `${35 + ((i * 23) % 40)}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function BottomNavDemo() {
  const [tab, setTab] = useState('home')
  const [labels, setLabels] = useState('always')
  const [variant, setVariant] = useState('bar')
  const [badges, setBadges] = useState(true)
  const [count, setCount] = useState(5)
  const [scroller, setScroller] = useState(null)
  const [tab2, setTab2] = useState('home')
  const items = (n) => BN_ITEMS.slice(0, n).map((it) => ({ ...it, badge: badges && it.value === 'chat' ? 3 : undefined, dot: badges && it.value === 'inbox' }))
  const current = BN_ITEMS.find((i) => i.value === tab)
  return (
    <>
      <Demo title="Playground" description="Tap the tabs: the indicator slides between them. On phones the real app shows this bar below 760px." code={BN_CODE} stage="col"
        controls={<>
          <Field label="Labels"><Segmented value={labels} onValueChange={setLabels} options={[{ value: 'always', label: 'Always' }, { value: 'active', label: 'Active' }, { value: 'none', label: 'Icons' }]} /></Field>
          <Field label="Style"><Segmented value={variant} onValueChange={setVariant} options={[{ value: 'bar', label: 'Bar' }, { value: 'floating', label: 'Floating' }]} /></Field>
          <Field label="Tabs"><Segmented value={String(count)} onValueChange={(v) => { setCount(Number(v)); if (BN_ITEMS.findIndex((i) => i.value === tab) >= Number(v)) setTab('home') }} options={[{ value: '3', label: '3' }, { value: '4', label: '4' }, { value: '5', label: '5' }]} /></Field>
          <Switch checked={badges} onCheckedChange={setBadges} label="Badges" />
        </>}>
        <PhoneFrame>
          <PhoneContent title={current?.label} rows={4} />
          <div className="bn-phone-dock">
            <BottomNav position="static" value={tab} onValueChange={setTab} labels={labels} variant={variant} items={items(count)} label="Demo tabs" />
          </div>
        </PhoneFrame>
      </Demo>
      <Demo title="Hide on scroll" description="Scroll the screen: the bar slides away while you scroll down and comes back as soon as you scroll up or reach the end." stage="col">
        <PhoneFrame scrollRef={setScroller}>
          <PhoneContent title="Activity" rows={16} />
          <div className="bn-phone-dock sticky">
            <BottomNav position="static" value={tab2} onValueChange={setTab2} hideOnScroll={scroller || false} items={BN_ITEMS.slice(0, 4)} label="Scrolling demo tabs" />
          </div>
        </PhoneFrame>
      </Demo>
    </>
  )
}

export function SidebarDemo() {
  const [active, setActive] = useState('Overview')
  const items = [['Overview', LayoutDashboard], ['Chat', MessageSquare], ['Models', Boxes], ['Agents', Bot], ['Tritium', Server]]
  return (
    <Demo title="App shell (miniature)" description="The real shell collapses into a sheet below 960px." stage="col plain tight">
      <div className="card" style={{ display: 'flex', height: 340, overflow: 'hidden' }}>
        <div className="sidebar" style={{ width: 200 }}>
          <div className="sidebar-brand" style={{ height: 52 }}><HorizonMark size={22} /><span className="sidebar-brand-name">Quantum</span></div>
          <div style={{ padding: 8 }} className="stack sm">
            {items.map(([l, I]) => <button key={l} className={`nav-item${active === l ? ' active' : ''}`} onClick={() => setActive(l)}><I />{l}</button>)}
          </div>
        </div>
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div className="topbar" style={{ height: 52 }}><strong style={{ fontSize: 'var(--fs-sm)' }}>{active}</strong><div className="grow" /><Avatar name="Scott Venable" size={26} /></div>
          <div style={{ padding: 20 }} className="grid c2"><Stat label="Requests" value="3,482" delta={12} /><Stat label="Agents" value="7/8" /></div>
        </div>
      </div>
    </Demo>
  )
}

/* Layout ----------------------------------------------------------- */
export function ResizableDemo() {
  return (
    <>
      <Demo title="Horizontal split" stage="col plain tight">
        <div className="card" style={{ height: 300, overflow: 'hidden' }}>
          <PanelGroup direction="horizontal">
            <Panel defaultSize={28} minSize={15}><div className="center" style={{ height: '100%', background: 'var(--bg-subtle)' }}><span className="muted">Conversations</span></div></Panel>
            <ResizeHandle />
            <Panel minSize={30}>
              <PanelGroup direction="vertical">
                <Panel defaultSize={65}><div className="center" style={{ height: '100%' }}><span className="muted">Chat</span></div></Panel>
                <ResizeHandle direction="vertical" />
                <Panel><div className="center" style={{ height: '100%', background: 'var(--bg-subtle)' }}><span className="muted">Inspector</span></div></Panel>
              </PanelGroup>
            </Panel>
          </PanelGroup>
        </div>
      </Demo>
    </>
  )
}

export function ScrollAreaDemo() {
  return (
    <Demo title="Scroll area" stage="">
      <Card style={{ width: 280 }}>
        <ScrollArea height={260}>
          <div style={{ padding: '12px 16px' }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Memories</div>
            {MEMORIES.slice(0, 24).map((m) => <div key={m.id} style={{ padding: '8px 0', borderBottom: 'var(--border-w) solid var(--border)', fontSize: 'var(--fs-sm)' }}>{m.title}</div>)}
          </div>
        </ScrollArea>
      </Card>
      <Card style={{ width: 320 }}>
        <ScrollArea height={120}>
          <div className="row" style={{ padding: 16, gap: 12, width: 'max-content' }}>
            {AGENTS.map((a) => <div key={a.id} className="stack sm" style={{ alignItems: 'center', width: 64 }}><Avatar name={a.name} size={40} /><span style={{ fontSize: 11 }}>{a.name}</span></div>)}
          </div>
        </ScrollArea>
      </Card>
    </Demo>
  )
}

export function CarouselDemo() {
  const slides = [
    ['Quantum Hub', 'Gateway, auth & registry', 'linear-gradient(180deg, var(--fg) 0 53%, var(--bg) 53% 60%, var(--fg) 60%)'],
    ['The Hive', 'Shared fleet memory', 'radial-gradient(circle at 50% 120%, var(--fg-muted), var(--fg) 70%)'],
    ['Nebula', 'Studio & creative tools', 'conic-gradient(from 200deg at 70% 40%, var(--fg), var(--fg-muted), var(--fg))'],
    ['Tritium', 'The machine at home', 'repeating-linear-gradient(90deg, var(--fg) 0 18px, var(--fg-muted) 18px 19px)'],
    ['Eclipse', 'Web portal', 'radial-gradient(circle at 40% 50%, var(--fg) 30%, var(--fg-subtle) 31%, var(--fg) 34%)']
  ]
  return (
    <Demo title="Embla carousel" description="Swipe, drag or use the arrows." stage="col plain tight">
      <Carousel slides={slides.map(([t, d, bg]) => (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 180, background: bg }} />
          <div style={{ padding: 16 }}><strong>{t}</strong><div className="muted" style={{ fontSize: 'var(--fs-sm)' }}>{d}</div></div>
        </div>
      ))} slideBasis="min(360px, 85%)" />
    </Demo>
  )
}

export function SeparatorDemo() {
  return (
    <Demo title="Separators" stage="col">
      <div className="narrow stack" style={{ margin: '0 auto' }}>
        <div><strong>Quantum</strong><div className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Local AI server by Solorion.</div></div>
        <Separator />
        <div className="row" style={{ height: 20, gap: 12, fontSize: 'var(--fs-sm)' }}>
          <span>Docs</span><Separator orientation="vertical" /><span>Source</span><Separator orientation="vertical" /><span>Status</span>
        </div>
        <Separator label="or continue with" />
        <Button variant="outline" block>Passkey</Button>
      </div>
    </Demo>
  )
}
