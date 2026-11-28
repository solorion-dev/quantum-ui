import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Palette, Type, Shapes, Ruler, Layers, Sparkle, MousePointerClick, ToggleLeft, TextCursorInput, ChevronsUpDown, ListFilter, SquareCheck, CircleDot,
  ToggleRight, SlidersHorizontal, KeyRound, CalendarDays, Upload, ClipboardList, Square, Tag, CircleUser, Table, List, TrendingUp, BarChart3, GitCommitVertical,
  Code2, Loader, RectangleHorizontal, Inbox, AlertCircle, BellRing, AppWindow, ShieldAlert, PanelRight, PanelBottom, MessageSquareDashed, MessageCircle,
  IdCard, FolderKanban, ChevronDown, ChevronRight, MoreHorizontal, ListOrdered, Menu, MousePointer2, Command, PanelLeft, Columns2, ScrollText, GalleryHorizontal, Minus, Search, Scale,
  Wand2, Timer, ScrollText as ScrollIcon, Layers2, Pilcrow, Hash, Pointer, Sparkles, LoaderCircle, ArrowRightLeft,
  ShieldCheck, Database, Bell, Languages, Lock, Bug, BadgeInfo, PanelBottomOpen
} from 'lucide-react'
import { Stagger } from '../motion'
import { COMPONENTS, CATEGORIES, LIBS } from '../kit/meta'
import { useSettings } from '../lib/settings'
import { PageHeader, Card, Input, InputGroup, Badge, Button } from '../components/ui'
import { HorizonMark } from '../components/brand/Logo'

const ICONS = {
  colors: Palette, typography: Type, icons: Shapes, spacing: Ruler, elevation: Layers, brand: Sparkle, button: MousePointerClick, toggle: ToggleLeft,
  input: TextCursorInput, select: ChevronsUpDown, combobox: ListFilter, checkbox: SquareCheck, radio: CircleDot, switch: ToggleRight, slider: SlidersHorizontal,
  otp: KeyRound, 'date-picker': CalendarDays, 'file-upload': Upload, form: ClipboardList, card: Square, badge: Tag, avatar: CircleUser, table: Table, list: List,
  stat: TrendingUp, chart: BarChart3, timeline: GitCommitVertical, code: Code2, progress: Loader, skeleton: RectangleHorizontal, empty: Inbox, alert: AlertCircle,
  toast: BellRing, dialog: AppWindow, 'alert-dialog': ShieldAlert, sheet: PanelRight, drawer: PanelBottom, popover: MessageSquareDashed, tooltip: MessageCircle,
  'hover-card': IdCard, tabs: FolderKanban, accordion: ChevronDown, breadcrumb: ChevronRight, pagination: MoreHorizontal, stepper: ListOrdered, dropdown: Menu,
  'context-menu': MousePointer2, command: Command, sidebar: PanelLeft, resizable: Columns2, 'scroll-area': ScrollText, carousel: GalleryHorizontal, separator: Minus, 'bottom-nav': PanelBottomOpen,
  validation: ShieldCheck, data: Database, notifications: Bell, i18n: Languages, access: Lock, errors: Bug, version: BadgeInfo,
  'motion-presets': Wand2, 'motion-tokens': Timer, 'motion-scroll': ScrollIcon, 'motion-presence': Layers2, 'motion-text': Pilcrow, 'motion-numbers': Hash,
  'motion-interaction': Pointer, 'motion-effects': Sparkles, 'motion-loaders': LoaderCircle, 'motion-transitions': ArrowRightLeft
}

export default function KitIndex() {
  const { settings } = useSettings()
  const [q, setQ] = useState('')
  const list = useMemo(() => COMPONENTS.filter((c) => (c.name + c.desc + c.slug).toLowerCase().includes(q.toLowerCase())), [q])
  const libs = [...new Set(COMPONENTS.map((c) => c.lib))].map((k) => LIBS[k])

  return (
    <>
      <div className="kit-hero">
        <div className="row between top wrap" style={{ gap: 32 }}>
          <div style={{ maxWidth: 620 }}>
            <div className="eyebrow">{settings.brand.org} · {settings.brand.app} UI kit</div>
            <h1 style={{ fontSize: 'var(--fs-4xl)', margin: '10px 0 0', letterSpacing: '-0.03em', lineHeight: 1.05 }}>Every component,<br />one quiet system.</h1>
            <p className="muted" style={{ margin: '14px 0 0', fontSize: 'var(--fs-md)' }}>
              {COMPONENTS.length} components across {CATEGORIES.length} groups, each with live demos and code. Built on free, open-source libraries and themed entirely by CSS variables — tune them in Settings.
            </p>
            <div className="row wrap" style={{ marginTop: 22 }}>
              <Link to="/kit/button" className="btn primary">Start exploring</Link>
              <Link to="/settings" className="btn outline">Customize theme</Link>
            </div>
          </div>
          <HorizonMark size={150} style={{ opacity: 0.92 }} />
        </div>
      </div>

      <div className="row between wrap" style={{ margin: '32px 0 8px' }}>
        <div style={{ width: 320, maxWidth: '100%' }}>
          <InputGroup icon={Search}><Input placeholder={`Filter ${COMPONENTS.length} components…`} value={q} onChange={(e) => setQ(e.target.value)} /></InputGroup>
        </div>
        <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{list.length} shown</span>
      </div>

      {CATEGORIES.map((cat) => {
        const items = list.filter((c) => c.cat === cat.id)
        if (!items.length) return null
        return (
          <section key={cat.id} id={cat.id} className="section" style={{ marginTop: 32 }}>
            <div className="section-title"><h2 style={{ fontSize: 'var(--fs-lg)' }}>{cat.label}</h2><span className="subtle tnum" style={{ fontSize: 'var(--fs-xs)' }}>{items.length}</span></div>
            <Stagger trigger="view" preset="fade-up" interval={40} className="grid auto" style={{ '--min': '220px' }}>
              {items.map((c) => {
                const I = ICONS[c.slug] || Square
                return (
                  <Link key={c.slug} to={`/kit/${c.slug}`} className="card interactive kit-tile">
                    <div className="kit-tile-preview"><I size={26} strokeWidth={1.4} /></div>
                    <div className="row between"><span className="kit-tile-name">{c.name}</span><span className="subtle" style={{ fontSize: 10 }}>{LIBS[c.lib].name.split(' ')[0]}</span></div>
                    <span className="kit-tile-desc">{c.desc}</span>
                  </Link>
                )
              })}
            </Stagger>
          </section>
        )
      })}

      <section className="section">
        <div className="section-title"><div><h2 style={{ fontSize: 'var(--fs-lg)' }}>Open-source credits</h2><p>Every dependency is free to use commercially.</p></div></div>
        <Card>
          <div className="table-wrap" style={{ border: 0 }}>
            <table className="table">
              <thead><tr><th>Library</th><th>License</th><th /></tr></thead>
              <tbody>
                {[...libs, LIBS.markdown, LIBS.dnd].filter((l, i, a) => a.indexOf(l) === i).map((l) => (
                  <tr key={l.name}>
                    <td style={{ fontWeight: 550 }}>{l.name}</td>
                    <td><Badge variant="outline"><Scale style={{ width: 11 }} />{l.license}</Badge></td>
                    <td className="num">{l.url && <a href={l.url} target="_blank" rel="noreferrer" className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{l.url.replace('https://', '')}</a>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </>
  )
}
