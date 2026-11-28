import { Suspense, useEffect, useRef, useState } from 'react'
import { PageTransition, Loader, Swap } from '../motion'
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { Collapsible, Dialog as RDialog } from 'radix-ui'
import {
  Search, Sun, Moon, Monitor, Bell, PanelLeft, ChevronRight, LogOut, User, Settings as SettingsIcon, Download, WifiOff,
  RefreshCw, Keyboard, LifeBuoy, Check, LogIn, Trash2, BellOff, Lock, Menu
} from 'lucide-react'
import { useSettings } from '../lib/settings'
import { useI18n } from '../lib/i18n'
import { useAuth, ROLES } from '../lib/auth'
import { useNotifications } from '../lib/notifications'
import { AppVersion } from '../components/system/AppVersion'
import { UpdatePopup } from '../components/system/UpdatePopup'
import { MODULES, FEATURES } from '../app.config'
import { ErrorBoundary } from '../components/system/ErrorBoundary'
import { NAV, PAGES_NAV, KIT_NAV, SETTINGS_NAV, BOTTOM_NAV_ITEMS } from './nav'
import { CATEGORIES, COMPONENTS } from '../kit/meta'
import { BrandMark } from '../components/brand/Logo'
import { Button, Badge, Avatar, Kbd, EmptyState, cx } from '../components/ui/core'
import { Tabs, BottomNav } from '../components/ui/navigation'
import { DropdownMenu, Popover, Tooltip } from '../components/ui/overlays'
import { CommandMenu } from './CommandMenu'
import { usePwa } from '../lib/pwa'
import { toast } from 'sonner'

function NavItem({ item, onNavigate }) {
  const Icon = item.icon
  const { t } = useI18n()
  const { can } = useAuth()
  const locked = item.permission && !can(item.permission)
  return (
    <NavLink to={item.to} end={item.end} className={({ isActive }) => cx('nav-item', isActive && 'active', locked && 'locked')} onClick={onNavigate}>
      <Icon />
      <span className="grow truncate">{item.labelKey ? t(item.labelKey, { default: item.label }) : item.label}</span>
      {locked ? <Lock className="nav-lock" /> : item.badge != null && <span className="nav-badge">{item.badge}</span>}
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
  const { t } = useI18n()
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
        {NAV.map((sec) => (
          <div className="nav-section" key={sec.id}>
            <div className="nav-label">{t(sec.labelKey, { default: sec.label })}</div>
            {sec.items.map((it) => <NavItem key={it.to} item={it} onNavigate={onNavigate} />)}
          </div>
        ))}
        {FEATURES.kit && (
          <div className="nav-section">
            <div className="nav-label">{t('nav.uikit')}</div>
            <KitTree onNavigate={onNavigate} />
          </div>
        )}
        <div className="nav-section">
          <div className="nav-label">{t('nav.pages')}</div>
          {PAGES_NAV.map((it) => <NavItem key={it.to} item={it} onNavigate={onNavigate} />)}
        </div>
      </nav>
      <div className="sidebar-foot">
        <NavItem item={SETTINGS_NAV} onNavigate={onNavigate} />
        <ServerPill />
        <VersionTag onNavigate={onNavigate} />
      </div>
    </>
  )
}

/** Automatic version line: links to Settings → About and shows "Update" when a newer build is deployed. */
function VersionTag({ onNavigate }) {
  const { settings } = useSettings()
  const pwa = usePwa()
  return <AppVersion variant="tag" as={Link} to="/settings?tab=about" onClick={onNavigate} name={settings.brand.app} showDev={false} updateAvailable={pwa.needRefresh} />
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
  const { settings, setMode } = useSettings()
  const navigate = useNavigate()
  const btn = useRef(null)
  const Icon = settings.mode === 'dark' ? Moon : settings.mode === 'light' ? Sun : Monitor
  return (
    <DropdownMenu
      trigger={<Button ref={btn} variant="ghost" icon aria-label="Theme"><Swap swapKey={settings.mode} enter="rotate-in" exit="rotate-out" duration={300} exitDuration={160}><Icon style={{ display: 'block' }} /></Swap></Button>}
      items={[
        { type: 'label', label: 'Appearance' },
        // wait for the menu to close so the reveal starts from the theme button
        { type: 'radio', value: settings.mode, onValueChange: (v) => setTimeout(() => setMode(v, btn.current), 120), options: [
          { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }
        ] },
        { type: 'sep' },
        { label: 'Customize theme…', icon: SettingsIcon, onSelect: () => navigate('/settings?tab=appearance') }
      ]}
    />
  )
}

function Notifications() {
  const { items, unread, markRead, markAllRead, remove, clear } = useNotifications()
  const { t, format } = useI18n()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('all')
  const list = tab === 'unread' ? items.filter((n) => !n.read) : items
  const toneColor = { warning: 'var(--warning)', danger: 'var(--danger)', success: 'var(--success)', info: 'var(--accent)' }
  return (
    <Popover align="end" width={360} open={open} onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" icon aria-label={`${t('notif.title')} · ${t('notif.unread', { count: unread })}`} style={{ position: 'relative' }}>
          <Bell />
          {unread > 0 && <span className="notif-dot" />}
        </Button>
      }>
      <div className="row between" style={{ marginBottom: 8 }}>
        <strong style={{ fontSize: 'var(--fs-sm)' }}>{t('notif.title')}</strong>
        <div className="row" style={{ gap: 2 }}>
          <Tooltip content={t('notif.markAll')}><Button variant="ghost" size="sm" icon aria-label={t('notif.markAll')} onClick={markAllRead} disabled={!unread}><Check /></Button></Tooltip>
          <Tooltip content={t('notif.clear')}><Button variant="ghost" size="sm" icon aria-label={t('notif.clear')} onClick={clear} disabled={!items.length}><Trash2 /></Button></Tooltip>
        </div>
      </div>
      <Tabs value={tab} onValueChange={setTab} tabs={[{ value: 'all', label: t('notif.all'), count: items.length }, { value: 'unread', label: t('notif.unread', { count: unread }) }]} />
      <div className="notif-list">
        {list.length === 0 && <div className="notif-empty"><BellOff /><span>{t('notif.empty')}</span></div>}
        {list.map((n) => (
          <div key={n.id} className={cx('notif-row', !n.read && 'unread')} role="button" tabIndex={0}
            onClick={() => { markRead(n.id); if (n.href) { setOpen(false); navigate(n.href) } }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.click()}>
            <span className="dot" style={{ color: n.read ? 'transparent' : toneColor[n.tone] || 'var(--accent)', marginTop: 7 }} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 500, fontSize: 'var(--fs-sm)' }}>{n.title}</div>
              {n.body && <div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{n.body}</div>}
              <div className="subtle mono" style={{ fontSize: 10.5, marginTop: 3 }}>{[n.source, format.relative(n.time)].filter(Boolean).join(' · ')}</div>
            </div>
            <button className="notif-x" aria-label="Dismiss" onClick={(e) => { e.stopPropagation(); remove(n.id) }}>×</button>
          </div>
        ))}
      </div>
    </Popover>
  )
}

function Topbar({ onMenu, onSearch }) {
  const navigate = useNavigate()
  const { canInstall, install, offline } = usePwa()
  const { t } = useI18n()
  const { user, role, signOut } = useAuth()
  return (
    <header className="topbar">
      <Button variant="ghost" icon className="menu-btn" aria-label="Open navigation" onClick={onMenu}><PanelLeft /></Button>
      <button className="search-trigger" onClick={onSearch}>
        <Search />
        <span className="grow truncate">{t('topbar.search')}</span>
        <span className="row" style={{ gap: 3 }}><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      </button>
      <div className="grow" />
      {offline && <Badge tone="warning" dot><WifiOff style={{ width: 12 }} />{t('topbar.offline')}</Badge>}
      {canInstall && (
        <Tooltip content={t('topbar.installHint')}>
          <Button variant="outline" size="sm" onClick={install}><Download />{t('topbar.install')}</Button>
        </Tooltip>
      )}
      <ThemeToggle />
      <Notifications />
      {user ? (
        <DropdownMenu
          trigger={<button className="avatar-btn" aria-label="Account"><Avatar name={user.name} size={30} status="on" /></button>}
          items={[
            { type: 'label', label: user.email },
            { type: 'label', label: t('account.role', { role: ROLES[role]?.label || role }) },
            { type: 'sep' },
            { label: t('account.profile'), icon: User, onSelect: () => navigate('/settings?tab=access') },
            { label: t('account.settings'), icon: SettingsIcon, shortcut: '⌘,', onSelect: () => navigate('/settings') },
            { label: t('account.shortcuts'), icon: Keyboard, onSelect: onSearch },
            { label: t('account.help'), icon: LifeBuoy, onSelect: () => navigate('/kit') },
            { type: 'sep' },
            { label: t('account.signout'), icon: LogOut, danger: true, onSelect: async () => { await signOut(); toast(t('auth.signedOut')); navigate('/signin') } }
          ]}
        />
      ) : (
        <Button variant="primary" size="sm" onClick={() => navigate('/signin')}><LogIn />{t('account.signin')}</Button>
      )}
    </header>
  )
}

/** Mobile tab bar: BOTTOM_NAV destinations + "More" (opens the drawer, active on every other route). */
function MobileTabBar({ onMore, moreOpen }) {
  const { pathname } = useLocation()
  const { t } = useI18n()
  const { can } = useAuth()
  const items = BOTTOM_NAV_ITEMS.filter((it) => !it.permission || can(it.permission))
  if (!items.length) return null
  const matches = (it) => (it.end ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + '/'))
  const elsewhere = !items.some(matches)
  return (
    <BottomNav className="app-bottom-nav" label={t('nav.primary', { default: 'Primary' })} hideOnScroll
      items={[
        ...items.map((it) => ({ to: it.to, end: it.end, icon: it.icon, label: it.labelKey ? t(it.labelKey, { default: it.label }) : it.label })),
        { value: '__more', icon: Menu, label: t('nav.more', { default: 'More' }), active: moreOpen || elsewhere, onClick: onMore }
      ]} />
  )
}

export default function AppShell() {
  const [mobileNav, setMobileNav] = useState(false)
  const [cmd, setCmd] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { t } = useI18n()
  const { settings } = useSettings()
  const fullBleed = MODULES.some((m) => m.fullBleed && pathname.startsWith(m.path))
  // full-bleed modules (Creator) need the whole screen, so they skip the tab bar
  const showTabBar = !fullBleed && BOTTOM_NAV_ITEMS.length > 0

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
      setTimeout(() => toast(t('welcome.title', { app: settings.brand.app }), { description: t('welcome.desc') }), 600)
    }
  }, [])

  return (
    <div className={cx('shell', showTabBar && 'has-bottom-nav')}>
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
        <UpdatePopup />
        <main className={cx('main', fullBleed && 'full-bleed')}>
          <div className={cx('page', fullBleed && 'full')}>
            <ErrorBoundary name="page" resetKeys={[pathname]}>
              <Suspense fallback={<div className="center qm-fade-in qm-delay-2" style={{ minHeight: '50vh' }}><Loader variant="horizon" size="lg" label="Loading page" /></div>}>
                <PageTransition transitionKey={pathname}><Outlet /></PageTransition>
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
      {showTabBar && <MobileTabBar onMore={() => setMobileNav(true)} moreOpen={mobileNav} />}
      <CommandMenu open={cmd} onOpenChange={setCmd} />
    </div>
  )
}
