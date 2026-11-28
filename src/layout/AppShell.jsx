import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { Collapsible, Dialog as RDialog } from 'radix-ui'
import {
  Search, Sun, Moon, Monitor, Bell, PanelLeft, ChevronRight, LogOut, User, Settings as SettingsIcon, Download, WifiOff,
  RefreshCw, Keyboard, LifeBuoy, Check
} from 'lucide-react'
import { useSettings } from '../lib/settings'
import { WORKSPACE_NAV, PAGES_NAV, KIT_NAV, SETTINGS_NAV } from './nav'
import { CATEGORIES, COMPONENTS } from '../kit/meta'
import { BrandMark } from '../components/brand/Logo'
import { Button, Badge, Avatar, Kbd, cx } from '../components/ui/core'
import { DropdownMenu, Popover, Tooltip } from '../components/ui/overlays'
import { CommandMenu } from './CommandMenu'
import { usePwa } from '../lib/pwa'
import { toast } from 'sonner'

function NavItem({ item, onNavigate }) {
  const Icon = item.icon
  return (
    <NavLink to={item.to} end={item.end} className={({ isActive }) => cx('nav-item', isActive && 'active')} onClick={onNavigate}>
      <Icon />
      <span className="grow truncate">{item.label}</span>
      {item.badge && <span className="nav-badge">{item.badge}</span>}
    </NavLink>
  )
}

function KitTree({ onNavigate }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(() => {
    const cur = COMPONENTS.find((c) => pathname === `/kit/${c.slug}`)
    return cur ? { [cur.cat]: true } : {}
  })
  return (
    <div className="stack" style={{ gap: 1 }}>
      <NavItem item={{ ...KIT_NAV, end: true, badge: COMPONENTS.length }} onNavigate={onNavigate} />
      {CATEGORIES.map((cat) => {
        const items = COMPONENTS.filter((c) => c.cat === cat.id)
        return (
          <Collapsible.Root key={cat.id} open={!!open[cat.id]} onOpenChange={(v) => setOpen((o) => ({ ...o, [cat.id]: v }))}>
            <Collapsible.Trigger className="nav-group-trigger">
              <ChevronRight className="chev" />
              <span className="grow">{cat.label}</span>
              <span className="subtle tnum">{items.length}</span>
            </Collapsible.Trigger>
            <Collapsible.Content className="nav-sub">
              {items.map((c) => (
                <NavLink key={c.slug} to={`/kit/${c.slug}`} className={({ isActive }) => cx('nav-subitem', isActive && 'active')} onClick={onNavigate}>
                  {c.name}
                </NavLink>
              ))}
            </Collapsible.Content>
          </Collapsible.Root>
        )
      })}
    </div>
  )
}

export function SidebarContent({ onNavigate }) {
  const { settings } = useSettings()
  return (
    <>
      <Link to="/app" className="sidebar-brand" onClick={onNavigate}>
        <BrandMark size={26} />
        <div className="stack" style={{ gap: 0 }}>
          <span className="sidebar-brand-name">{settings.brand.app}</span>
          <span className="sidebar-brand-sub">{settings.brand.org} · {settings.brand.host}</span>
        </div>
      </Link>
      <nav className="sidebar-scroll">
        <div className="nav-section">
          <div className="nav-label">Workspace</div>
          {WORKSPACE_NAV.map((it) => <NavItem key={it.to} item={it} onNavigate={onNavigate} />)}
        </div>
        <div className="nav-section">
          <div className="nav-label">UI kit</div>
          <KitTree onNavigate={onNavigate} />
        </div>
        <div className="nav-section">
          <div className="nav-label">Pages</div>
          {PAGES_NAV.map((it) => <NavItem key={it.to} item={it} onNavigate={onNavigate} />)}
        </div>
      </nav>
      <div className="sidebar-foot">
        <NavItem item={SETTINGS_NAV} onNavigate={onNavigate} />
        <ServerPill />
      </div>
    </>
  )
}

function ServerPill() {
  const { settings } = useSettings()
  const demo = settings.server.demoMode
  return (
    <Link to="/settings?tab=server" className="server-pill">
      <span className={cx('dot', !demo && 'live')} style={{ color: demo ? 'var(--warning)' : 'var(--success)' }} />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="truncate" style={{ fontWeight: 500 }}>{settings.brand.app} server</div>
        <div className="truncate subtle mono" style={{ fontSize: 11 }}>{demo ? 'demo mode' : settings.server.baseUrl.replace(/^https?:\/\//, '')}</div>
      </div>
    </Link>
  )
}

function ThemeToggle() {
  const { settings, update } = useSettings()
  const navigate = useNavigate()
  const Icon = settings.mode === 'dark' ? Moon : settings.mode === 'light' ? Sun : Monitor
  return (
    <DropdownMenu
      trigger={<Button variant="ghost" icon aria-label="Theme"><Icon /></Button>}
      items={[
        { type: 'label', label: 'Appearance' },
        { type: 'radio', value: settings.mode, onValueChange: (v) => update({ mode: v }), options: [
          { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }
        ] },
        { type: 'sep' },
        { label: 'Customize theme…', icon: SettingsIcon, onSelect: () => navigate('/settings?tab=appearance') }
      ]}
    />
  )
}

const NOTIFS = [
  { t: 'Storage warning', d: '/mnt/red-drive reached 87% on Tritium', time: '6m', unread: true },
  { t: 'Release promoted', d: 'QuantumHub-v2.4-stable is live', time: '2h', unread: true },
  { t: 'Hive embedder restarted', d: '128 queued memories imported', time: '3h' }
]
function Notifications() {
  const [items, setItems] = useState(NOTIFS)
  const unread = items.filter((n) => n.unread).length
  return (
    <Popover align="end" width={340}
      trigger={
        <Button variant="ghost" icon aria-label="Notifications" style={{ position: 'relative' }}>
          <Bell />
          {unread > 0 && <span className="notif-dot" />}
        </Button>
      }>
      <div className="row between" style={{ marginBottom: 10 }}>
        <strong style={{ fontSize: 'var(--fs-sm)' }}>Notifications</strong>
        <Button variant="link" size="sm" onClick={() => setItems(items.map((n) => ({ ...n, unread: false })))}><Check style={{ width: 13 }} />Mark all read</Button>
      </div>
      <div className="stack" style={{ gap: 2, margin: '0 -8px' }}>
        {items.map((n, i) => (
          <div key={i} className="notif-row">
            <span className="dot" style={{ color: n.unread ? 'var(--accent)' : 'transparent', marginTop: 7 }} />
            <div className="grow">
              <div style={{ fontWeight: 500, fontSize: 'var(--fs-sm)' }}>{n.t}</div>
              <div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{n.d}</div>
            </div>
            <span className="subtle mono" style={{ fontSize: 11 }}>{n.time}</span>
          </div>
        ))}
      </div>
    </Popover>
  )
}

function Topbar({ onMenu, onSearch }) {
  const navigate = useNavigate()
  const { canInstall, install, offline } = usePwa()
  return (
    <header className="topbar">
      <Button variant="ghost" icon className="menu-btn" aria-label="Open navigation" onClick={onMenu}><PanelLeft /></Button>
      <button className="search-trigger" onClick={onSearch}>
        <Search />
        <span className="grow">Search pages, components, actions…</span>
        <span className="row" style={{ gap: 3 }}><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      </button>
      <div className="grow" />
      {offline && <Badge tone="warning" dot><WifiOff style={{ width: 12 }} />Offline</Badge>}
      {canInstall && (
        <Tooltip content="Install as an app">
          <Button variant="outline" size="sm" onClick={install}><Download />Install</Button>
        </Tooltip>
      )}
      <ThemeToggle />
      <Notifications />
      <DropdownMenu
        trigger={<button className="avatar-btn" aria-label="Account"><Avatar name="Scott Venable" size={30} status="on" /></button>}
        items={[
          { type: 'label', label: 'scott@solorion.dev' },
          { label: 'Profile', icon: User, onSelect: () => navigate('/settings?tab=brand') },
          { label: 'Settings', icon: SettingsIcon, shortcut: '⌘,', onSelect: () => navigate('/settings') },
          { label: 'Keyboard shortcuts', icon: Keyboard, onSelect: onSearch },
          { label: 'Help & docs', icon: LifeBuoy, onSelect: () => navigate('/kit') },
          { type: 'sep' },
          { label: 'Sign out', icon: LogOut, danger: true, onSelect: () => navigate('/signin') }
        ]}
      />
    </header>
  )
}

function UpdateBanner() {
  const { needRefresh, update, dismiss } = usePwa()
  if (!needRefresh) return null
  return (
    <div className="update-banner">
      <RefreshCw style={{ width: 15 }} />
      <span className="grow">A new version of Quantum is available.</span>
      <Button size="sm" variant="ghost" onClick={dismiss}>Later</Button>
      <Button size="sm" variant="primary" onClick={update}>Reload</Button>
    </div>
  )
}

export default function AppShell() {
  const [mobileNav, setMobileNav] = useState(false)
  const [cmd, setCmd] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => { document.querySelector('.main')?.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd((v) => !v) }
      if ((e.metaKey || e.ctrlKey) && e.key === ',') { e.preventDefault(); navigate('/settings') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])
  useEffect(() => {
    const once = sessionStorage.getItem('q.welcome')
    if (!once) {
      sessionStorage.setItem('q.welcome', '1')
      setTimeout(() => toast('Welcome to Quantum', { description: 'Press ⌘K to jump anywhere. Customize everything in Settings.' }), 600)
    }
  }, [])

  return (
    <div className="shell">
      <aside className="sidebar"><SidebarContent /></aside>
      <RDialog.Root open={mobileNav} onOpenChange={setMobileNav}>
        <RDialog.Portal>
          <RDialog.Overlay className="overlay" />
          <RDialog.Content className="sheet left mobile-nav">
            <RDialog.Title className="sr-only">Navigation</RDialog.Title>
            <RDialog.Description className="sr-only">Main navigation</RDialog.Description>
            <div className="sidebar mobile"><SidebarContent onNavigate={() => setMobileNav(false)} /></div>
          </RDialog.Content>
        </RDialog.Portal>
      </RDialog.Root>
      <div className="main-col">
        <Topbar onMenu={() => setMobileNav(true)} onSearch={() => setCmd(true)} />
        <UpdateBanner />
        <main className="main">
          <div className="page"><Suspense fallback={<div className="center" style={{ minHeight: '50vh' }}><span className="spinner lg" /></div>}><Outlet /></Suspense></div>
        </main>
      </div>
      <CommandMenu open={cmd} onOpenChange={setCmd} />
    </div>
  )
}
