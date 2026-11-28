import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2, Settings, Bell, Info, Calendar as CalIcon, Rocket, Power, User, MapPin, Link as LinkIcon, HelpCircle, Bold, Copy, Share2, Plus } from 'lucide-react'
import { Demo } from '../Demo'
import { Alert, Button, Dialog, DialogClose, AlertDialog, Sheet, Drawer, DrawerClose, Popover, PopoverClose, Tooltip, HoverCard, Field, Input, Select, Switch, Avatar, Badge, Slider, Kbd } from '../../components/ui'
import { MODELS } from '../../lib/quantum'

export function AlertDemo() {
  return (
    <Demo title="Tones" stage="col">
      <div className="mid stack" style={{ margin: '0 auto' }}>
        <Alert tone="info" title="Demo mode is on">Replies are simulated. Connect a server in Settings → Server.</Alert>
        <Alert tone="success" title="Model loaded">qwen2.5:14b is warm on the RTX.</Alert>
        <Alert tone="warning" title="Storage above 85%" action={<Button size="sm" variant="outline">Prune</Button>}>/mnt/red-drive on Tritium is at 87%.</Alert>
        <Alert tone="danger" title="Embedder crashed">The Hive embedder exited with code 137 (OOM).</Alert>
        <Alert tone="inverse" title="Release available" icon={Rocket}>QuantumHub-v2.5-experimental is ready to try.</Alert>
      </div>
    </Demo>
  )
}

export function ToastDemo() {
  return (
    <>
      <Demo title="Types" code={`toast('Event')\ntoast.success('Saved')\ntoast.error('Failed')\ntoast.promise(p, { loading, success, error })`}>
        <Button variant="outline" onClick={() => toast('Model unloaded', { description: 'Freed 9.0 GB of VRAM' })}>Default</Button>
        <Button variant="outline" onClick={() => toast.success('Settings saved')}>Success</Button>
        <Button variant="outline" onClick={() => toast.warning('Storage above 85%')}>Warning</Button>
        <Button variant="outline" onClick={() => toast.error('Connection failed', { description: 'tritium.local:11434 refused' })}>Error</Button>
        <Button variant="outline" onClick={() => toast.info('Demo mode is on')}>Info</Button>
      </Demo>
      <Demo title="Actions & async">
        <Button variant="outline" onClick={() => toast('Memory deleted', { action: { label: 'Undo', onClick: () => toast.success('Restored') } })}>With action</Button>
        <Button variant="outline" onClick={() => toast.promise(new Promise((r, j) => setTimeout(() => (Math.random() > 0.3 ? r() : j()), 1800)), { loading: 'Pulling llama3.2:3b…', success: 'Model ready', error: 'Pull failed — try again' })}>Promise</Button>
        <Button variant="outline" onClick={() => { const id = toast.loading('Rebooting Tritium…'); setTimeout(() => toast.success('Tritium is back online', { id }), 2200) }}>Loading → done</Button>
      </Demo>
    </>
  )
}

export function DialogDemo() {
  return (
    <>
      <Demo title="Form dialog" code={`<Dialog trigger={<Button>Edit</Button>} title="Edit server" footer={…}>\n  …\n</Dialog>`}>
        <Dialog trigger={<Button variant="primary"><Settings />Edit server</Button>} title="Edit server" description="Connection details for Quantum on Tritium."
          footer={<><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><DialogClose asChild><Button variant="primary" onClick={() => toast.success('Saved')}>Save changes</Button></DialogClose></>}>
          <div className="stack">
            <Field label="Base URL"><Input defaultValue="http://tritium.local:11434/v1" className="mono" /></Field>
            <Field label="Default model"><Select value="llama3.1:8b" onValueChange={() => {}} options={MODELS.slice(0, 5).map((m) => ({ value: m.id, label: m.id }))} /></Field>
            <Switch id="dlg-s" label="Stream tokens" checked onCheckedChange={() => {}} />
          </div>
        </Dialog>
        <Dialog size="lg" trigger={<Button variant="outline">Large</Button>} title="Release notes" description="QuantumHub-v2.4-stable">
          <div className="stack muted" style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.7 }}>
            <p style={{ margin: 0 }}>• New service registry with health probes and auto-restart.</p>
            <p style={{ margin: 0 }}>• MCP gateway key TTL capped at 90 days.</p>
            <p style={{ margin: 0 }}>• OpenAI-compatible proxy now streams with server-sent events.</p>
          </div>
        </Dialog>
      </Demo>
    </>
  )
}

export function AlertDialogDemo() {
  return (
    <Demo title="Confirm destructive action">
      <AlertDialog trigger={<Button variant="danger"><Trash2 />Delete model</Button>} destructive confirmLabel="Delete" title="Delete deepseek-r1:14b?" description="This removes 9.0 GB from Tritium. You can pull it again later." onConfirm={() => toast('Model deleted')} />
      <AlertDialog trigger={<Button variant="outline"><Power />Reboot host</Button>} title="Reboot Tritium?" description="All services will be unavailable for about two minutes." confirmLabel="Reboot" onConfirm={() => toast.warning('Reboot scheduled')} />
    </Demo>
  )
}

export function SheetDemo() {
  return (
    <Demo title="Side panels">
      <Sheet trigger={<Button variant="outline">Open right</Button>} title="Notification settings" description="Choose what Pulsar alerts you about."
        footer={<Button variant="primary" onClick={() => toast.success('Saved')}>Save</Button>}>
        <div className="stack lg">
          <Switch id="sh1" label="Storage warnings" description="At 85%, 90% and 95%" checked onCheckedChange={() => {}} />
          <Switch id="sh2" label="Service health" checked onCheckedChange={() => {}} />
          <Switch id="sh3" label="Release announcements" checked={false} onCheckedChange={() => {}} />
        </div>
      </Sheet>
      <Sheet side="left" trigger={<Button variant="outline">Open left</Button>} title="Filters"><p className="muted">Left-anchored sheet for navigation or filters.</p></Sheet>
    </Demo>
  )
}

export function DrawerDemo() {
  const [t, setT] = useState(0.7)
  return (
    <Demo title="Bottom drawer" description="Drag the handle down to dismiss.">
      <Drawer trigger={<Button variant="primary">Open drawer</Button>} title="Generation settings" description="Applies to this conversation only.">
        <div className="stack lg">
          <Field label="Temperature" extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{t.toFixed(2)}</span>}><Slider value={t} min={0} max={2} step={0.05} onValueChange={setT} /></Field>
          <Switch id="dr-s" label="Stream tokens" checked onCheckedChange={() => {}} />
          <div className="row end"><DrawerClose asChild><Button variant="ghost">Cancel</Button></DrawerClose><DrawerClose asChild><Button variant="primary">Apply</Button></DrawerClose></div>
        </div>
      </Drawer>
    </Demo>
  )
}

export function PopoverDemo() {
  return (
    <Demo title="Popover">
      <Popover arrow width={300} trigger={<Button variant="outline"><Settings />Dimensions</Button>}>
        <div className="stack">
          <strong style={{ fontSize: 'var(--fs-sm)' }}>Image size</strong>
          <div className="grid c2"><Field label="Width"><Input size="sm" defaultValue="1024" /></Field><Field label="Height"><Input size="sm" defaultValue="1024" /></Field></div>
          <div className="row end"><PopoverClose asChild><Button size="sm" variant="primary">Apply</Button></PopoverClose></div>
        </div>
      </Popover>
      <Popover side="top" trigger={<Button variant="ghost" icon aria-label="Help"><HelpCircle /></Button>}>
        <p style={{ margin: 0, fontSize: 'var(--fs-sm)' }} className="muted">Popovers hold rich, interactive content.</p>
      </Popover>
    </Demo>
  )
}

export function TooltipDemo() {
  return (
    <Demo title="Tooltips" description="Hover or focus the buttons.">
      <Tooltip content="Copy"><Button variant="outline" icon aria-label="Copy"><Copy /></Button></Tooltip>
      <Tooltip content="Share" side="bottom"><Button variant="outline" icon aria-label="Share"><Share2 /></Button></Tooltip>
      <Tooltip content="New chat" kbd="⌘N"><Button variant="outline" icon aria-label="New"><Plus /></Button></Tooltip>
      <Tooltip content="Bold" kbd="⌘B" side="right"><Button variant="outline" icon aria-label="Bold"><Bold /></Button></Tooltip>
    </Demo>
  )
}

export function HoverCardDemo() {
  return (
    <Demo title="Profile preview">
      <span className="muted">Assigned to </span>
      <HoverCard trigger={<a href="#" onClick={(e) => e.preventDefault()} style={{ fontWeight: 550 }}>@cooper</a>}>
        <div className="row top" style={{ gap: 14 }}>
          <Avatar name="Cooper" size={44} status="on" />
          <div className="stack sm">
            <div><strong>Cooper</strong> <Badge variant="outline">Executive</Badge></div>
            <span className="muted" style={{ fontSize: 'var(--fs-sm)' }}>Chief of Staff. Coordinates the fleet and owns the solorion.dev migration.</span>
            <span className="subtle row" style={{ fontSize: 'var(--fs-xs)', gap: 6 }}><CalIcon style={{ width: 12 }} />Active since Oct 2026</span>
          </div>
        </div>
      </HoverCard>
    </Demo>
  )
}
