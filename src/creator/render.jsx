/* Renders a page tree with the real kit components — in the editor canvas
   (with selection, drag & drop, toolbars) and in preview (plain). */
import { createContext, useContext, useMemo, useState } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { icons as LUCIDE, ArrowUp, ArrowDown, Copy, Trash2, CornerLeftUp, GripVertical } from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip as RTooltip } from 'recharts'
import {
  Button, Badge, Card, CardHeader, CardBody, CardFooter, Field, Input, InputGroup, Textarea, Select, Checkbox, Switch, RadioGroup, Slider,
  Segmented, DatePicker, Stat, Progress, RingMeter, Avatar, DataTable, DescriptionList, Timeline, Alert, EmptyState, Skeleton, Breadcrumb,
  Accordion, Stepper, Tabs, Separator, CodeBlock, Section, ChartTooltip, SERIES, cx
} from '../components/ui'
import { CATALOG, splitList, splitLines, slug, sampleRows, sampleSeries, axisOf, entranceOf } from './catalog'
import { Reveal } from '../motion'

export const EditorContext = createContext(null)
const useEditor = () => useContext(EditorContext)

export function Icon({ name, ...p }) {
  const C = name && LUCIDE[name]
  return C ? <C {...p} /> : null
}
const iconComp = (name) => (name && LUCIDE[name]) || undefined
const FLEX = { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', between: 'space-between' }

/* stateful leaves so previews are interactive */
function SelectBlock({ p }) {
  const [v, setV] = useState('')
  const options = useMemo(() => splitList(p.options).map((o) => ({ value: slug(o), label: o })), [p.options])
  return <Field label={p.label}><Select value={v || undefined} onValueChange={setV} placeholder={p.placeholder || 'Select…'} options={options} /></Field>
}
function CheckBlock({ p }) { const [v, setV] = useState(!!p.checked); return <Checkbox label={p.label} description={p.description || undefined} checked={v} onCheckedChange={(x) => setV(!!x)} /> }
function SwitchBlock({ p }) { const [v, setV] = useState(!!p.checked); return <Switch label={p.label} description={p.description || undefined} checked={v} onCheckedChange={setV} /> }
function RadioBlock({ p, id }) {
  const options = splitList(p.options).map((o) => ({ value: slug(o), label: o }))
  const [v, setV] = useState(options[0]?.value)
  return <Field label={p.label}><RadioGroup name={`r-${id}`} orientation={p.orientation} value={v} onValueChange={setV} options={options} /></Field>
}
function SliderBlock({ p }) {
  const [v, setV] = useState(Number(p.value))
  return <Field label={p.label} extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{v}</span>}><Slider value={v} min={Number(p.min)} max={Number(p.max)} onValueChange={setV} aria-label={p.label} /></Field>
}
function SegBlock({ p }) {
  const options = splitList(p.options).map((o) => ({ value: slug(o), label: o }))
  const [v, setV] = useState(options[0]?.value)
  return <div><Segmented value={v} onValueChange={setV} options={options} /></div>
}
function DateBlock({ p }) { const [v, setV] = useState(null); return <Field label={p.label}><DatePicker value={v} onChange={setV} /></Field> }

function ChartBlock({ p }) {
  const names = splitList(p.series).length ? splitList(p.series) : ['Value']
  const data = useMemo(() => sampleSeries(p.series, Number(p.points) || 12), [p.series, p.points])
  const kind = p.kind || 'area'
  const C = { area: AreaChart, bar: BarChart, line: LineChart }[kind]
  const axes = [
    <CartesianGrid key="g" stroke="var(--border)" vertical={false} />,
    <XAxis key="x" dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--fg-subtle)" />,
    <YAxis key="y" tickLine={false} axisLine={false} fontSize={12} stroke="var(--fg-subtle)" />,
    <RTooltip key="t" content={<ChartTooltip unit={p.unit ? ' ' + p.unit : ''} />} />
  ]
  return (
    <div style={{ height: Number(p.height) || 220, minWidth: 0 }}>
      <ResponsiveContainer>
        <C data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          {axes}
          {names.map((n, i) => kind === 'bar'
            ? <Bar key={n} dataKey={slug(n)} name={n} fill={SERIES[i % 4]} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            : kind === 'line'
              ? <Line key={n} dataKey={slug(n)} name={n} stroke={SERIES[i % 4]} strokeWidth={2} dot={false} type="monotone" isAnimationActive={false} />
              : <Area key={n} dataKey={slug(n)} name={n} stroke={SERIES[i % 4]} fill={SERIES[i % 4]} fillOpacity={0.12} strokeWidth={2} type="monotone" isAnimationActive={false} />)}
        </C>
      </ResponsiveContainer>
    </div>
  )
}
function TableBlock({ p }) {
  const columns = useMemo(() => splitList(p.columns).map((c) => ({ accessorKey: slug(c), header: c })), [p.columns])
  const data = useMemo(() => sampleRows(p.columns, Number(p.rows) || 5), [p.columns, p.rows])
  return <DataTable key={p.columns + p.pageSize} columns={columns} data={data} pageSize={Number(p.pageSize) || 6} searchable={!!p.searchable} selectable={!!p.selectable} />
}

function TabsBlock({ p, node, kids, editing }) {
  const labels = splitList(p.tabs)
  const n = Math.max(labels.length, (node.children || []).length, 1)
  const items = Array.from({ length: n }, (_, i) => ({ value: String(i), label: labels[i] || `Tab ${i + 1}` }))
  if (editing) {
    // Editor: show every panel so all children are reachable.
    return (
      <div className="cr-tabs-edit">
        <div className={cx('tabs-list', p.variant === 'pills' && 'pills')}>{items.map((t, i) => <span key={i} className="tabs-trigger" data-state={i === 0 ? 'active' : undefined}>{t.label}</span>)}</div>
        {items.map((t, i) => (
          <div key={i} className="cr-tab-panel" data-label={t.label}>{kids?.[i] ?? <div className="cr-tab-empty">Drop a block here for “{t.label}”</div>}</div>
        ))}
        {kids?.slice(n)}
      </div>
    )
  }
  return <Tabs variant={p.variant === 'pills' ? 'pills' : undefined} tabs={items.map((t, i) => ({ ...t, content: kids?.[i] ?? null }))} />
}

/* ---------------- renderers ---------------- */
const R = {
  Page: (p, kids) => <div className="cr-page" data-bg={p.background !== 'none' ? p.background : undefined} style={{ maxWidth: p.maxWidth, padding: p.padding, gap: p.gap }}>{kids}</div>,
  Section: (p, kids) => <Section title={p.title || undefined} description={p.description || undefined} style={{ marginTop: 0 }}><div className="stack" style={{ gap: p.gap }}>{kids}</div></Section>,
  Stack: (p, kids) => <div className="cr-stack" data-dir={p.direction} style={{ gap: p.gap, alignItems: FLEX[p.align], justifyContent: FLEX[p.justify], flexWrap: p.wrap ? 'wrap' : 'nowrap' }}>{kids}</div>,
  Grid: (p, kids) => <div className="cr-grid" style={{ '--cols': p.columns, gap: p.gap }}>{kids}</div>,
  Card: (p, kids) => {
    const btns = splitList(p.footer)
    return (
      <Card>
        {(p.title || p.description) && <CardHeader title={p.title || undefined} description={p.description || undefined} />}
        <CardBody className="stack" style={{ gap: p.gap }}>{kids}</CardBody>
        {btns.length > 0 && <CardFooter>{btns.map((b, i) => <Button key={i} size="sm" variant={i === btns.length - 1 ? 'primary' : 'ghost'}>{b}</Button>)}</CardFooter>}
      </Card>
    )
  },
  Separator: (p) => <Separator label={p.label || undefined} />,
  Spacer: (p) => <div style={{ height: Number(p.size) || 24 }} className="cr-spacer" />,
  Heading: (p) => {
    const Tag = `h${p.level || 2}`
    const h = <Tag className={`cr-h${p.level || 2}`} style={{ textAlign: p.align !== 'start' ? p.align : undefined }}>{p.text}</Tag>
    return p.eyebrow ? <div style={{ textAlign: p.align !== 'start' ? p.align : undefined }}><div className="eyebrow">{p.eyebrow}</div>{h}</div> : h
  },
  Text: (p) => <p className="cr-text" data-tone={p.tone} data-size={p.size} style={{ textAlign: p.align !== 'start' ? p.align : undefined }}>{String(p.text).split('\n').map((l, i, a) => <span key={i}>{l}{i < a.length - 1 && <br />}</span>)}</p>,
  Image: (p) => (p.src ? <img src={p.src} alt={p.label} className="cr-img" style={{ height: Number(p.height) }} /> : <div className="cr-img placeholder" role="img" aria-label={p.label} style={{ height: Number(p.height) }}>{p.label}</div>),
  Code: (p) => <CodeBlock code={p.code} lang={p.lang} title={p.title || undefined} />,
  Button: (p) => {
    const inner = <>{p.icon && <Icon name={p.icon} />}{p.label}</>
    return p.href ? <a href={p.href} className={cx('btn', p.variant, p.size !== 'md' && p.size, p.block && 'block')}>{inner}</a>
      : <Button variant={p.variant} size={p.size !== 'md' ? p.size : undefined} block={p.block}>{inner}</Button>
  },
  Badge: (p) => <span><Badge tone={p.tone !== 'default' ? p.tone : undefined} variant={p.variant !== 'soft' ? p.variant : undefined} dot={p.dot || undefined}>{p.text}</Badge></span>,
  Input: (p, _k, node) => {
    const input = <Input id={`in-${node.id}`} type={p.inputType} placeholder={p.placeholder} />
    return <Field label={p.label || undefined} hint={p.hint || undefined} htmlFor={`in-${node.id}`}>{p.icon ? <InputGroup icon={iconComp(p.icon)}>{input}</InputGroup> : input}</Field>
  },
  Textarea: (p, _k, node) => <Field label={p.label || undefined} htmlFor={`ta-${node.id}`}><Textarea id={`ta-${node.id}`} rows={Number(p.rows)} placeholder={p.placeholder} /></Field>,
  Select: (p) => <SelectBlock p={p} />,
  Checkbox: (p) => <CheckBlock key={String(p.checked)} p={p} />,
  Switch: (p) => <SwitchBlock key={String(p.checked)} p={p} />,
  Radio: (p, _k, node) => <RadioBlock key={p.options} p={p} id={node.id} />,
  Slider: (p) => <SliderBlock key={`${p.value}-${p.min}-${p.max}`} p={p} />,
  Segmented: (p) => <SegBlock key={p.options} p={p} />,
  DatePicker: (p) => <DateBlock p={p} />,
  Stat: (p) => <Stat label={p.label} value={p.value} delta={p.delta === 0 || p.delta == null ? undefined : Number(p.delta)} hint={p.hint || undefined} icon={iconComp(p.icon)} />,
  Progress: (p) => (
    <div className="stack sm">
      <div className="row between"><span className="label">{p.label}</span><span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{p.value}%</span></div>
      <Progress value={Number(p.value)} tone={p.tone !== 'default' ? p.tone : undefined} />
    </div>
  ),
  Ring: (p) => <div><RingMeter value={Number(p.value)} label={p.label} sub={p.sub || undefined} size={Number(p.size)} /></div>,
  Avatar: (p) => (
    <div className="row" style={{ gap: 10 }}>
      <Avatar name={p.name} size={Number(p.size)} status={p.status !== 'none' ? p.status : undefined} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 550 }}>{p.name}</div>
        {p.subtitle && <div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>{p.subtitle}</div>}
      </div>
    </div>
  ),
  Table: (p) => <TableBlock p={p} />,
  Chart: (p) => <ChartBlock p={p} />,
  List: (p) => <DescriptionList items={splitLines(p.items, ':').map(([k, ...v]) => [k, v.join(':').trim()])} />,
  Timeline: (p) => <Timeline items={splitLines(p.items).map(([title, time, body]) => ({ title, time, body }))} />,
  Alert: (p) => <Alert tone={p.tone} title={p.title || undefined}>{p.text}</Alert>,
  Empty: (p) => <EmptyState icon={iconComp(p.icon)} title={p.title} action={p.action ? <Button variant="primary">{p.action}</Button> : undefined}>{p.text}</EmptyState>,
  Skeleton: (p) => <div className="stack sm">{Array.from({ length: Number(p.lines) || 3 }, (_, i, a) => <Skeleton key={i} w={i === a.length - 1 ? '60%' : '100%'} />)}</div>,
  Breadcrumb: (p) => <Breadcrumb items={splitList(p.items).map((label) => ({ label }))} />,
  Accordion: (p) => <Accordion items={splitLines(p.items).map(([title, content]) => ({ title, content }))} />,
  Steps: (p) => <Stepper current={Number(p.current) || 0} steps={splitList(p.steps).map((label) => ({ label }))} />
}

/* ---------------- tree view ---------------- */
export function NodeView({ node, editing = false, isRoot = false }) {
  const def = CATALOG[node.type]
  if (!def) return null
  let kids = null
  if (def.container) {
    kids = (node.children || []).map((c) => <NodeView key={c.id} node={c} editing={editing} />)
    if (editing && kids.length === 0 && node.type !== 'Tabs') kids = [<EndZone key="__end" parentId={node.id} label={isRoot ? 'Drag components here, pick a template, or ask the AI' : undefined} />]
    if (editing && node.type === 'Tabs') {
      const labels = splitList(node.props.tabs)
      if ((node.children || []).length < Math.max(labels.length, 1)) kids = [...kids, <EndZone key="__end" parentId={node.id} compact />]
    }
  }
  const block = node.type === 'Tabs'
    ? <TabsBlock p={node.props} node={node} kids={kids} editing={editing} />
    : R[node.type]?.(node.props, kids, node)
  const entrance = entranceOf(node)
  // keyed by preset so changing it in the inspector replays the animation
  const content = entrance ? <Reveal key={entrance} preset={entrance} className="cr-motion">{block}</Reveal> : block
  if (!editing) return content
  return <Frame node={node} isRoot={isRoot} container={def.container}>{content}</Frame>
}

function Frame({ node, isRoot, container, children }) {
  const ed = useEditor()
  const inDrag = ed.dragIds.has(node.id)
  const drag = useDraggable({ id: `node:${node.id}`, data: { kind: 'move', id: node.id, type: node.type }, disabled: isRoot })
  const drop = useDroppable({ id: `node:${node.id}`, data: { id: node.id }, disabled: isRoot || inDrag })
  const setRef = (el) => { drag.setNodeRef(el); drop.setNodeRef(el) }
  const selected = ed.selectedId === node.id
  const ind = ed.indicator?.targetId === node.id ? ed.indicator : null
  const { role, tabIndex, ...dragAttrs } = drag.attributes
  return (
    <div ref={setRef} {...(isRoot ? {} : drag.listeners)} {...dragAttrs}
      className={cx('cr-node', isRoot && 'cr-root', !container && 'cr-leaf', container && 'cr-container', selected && 'selected', drag.isDragging && 'dragging', ind && `drop-${ind.position} axis-${ind.axis}`)}
      data-label={CATALOG[node.type].label}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); ed.select(node.id) }}
      onDoubleClick={(e) => { e.stopPropagation(); ed.focusInspector?.() }}>
      {children}
      {selected && !isRoot && <Toolbar node={node} />}
    </div>
  )
}

function Toolbar({ node }) {
  const ed = useEditor()
  const stop = (fn) => (e) => { e.stopPropagation(); e.preventDefault(); fn() }
  return (
    <div className="cr-toolbar" onPointerDown={(e) => e.stopPropagation()}>
      <span className="cr-toolbar-label"><GripVertical />{CATALOG[node.type].label}</span>
      <button title="Select parent (Esc)" onClick={stop(() => ed.selectParent(node.id))}><CornerLeftUp /></button>
      <button title="Move up (Alt+↑)" onClick={stop(() => ed.shift(node.id, -1))}><ArrowUp /></button>
      <button title="Move down (Alt+↓)" onClick={stop(() => ed.shift(node.id, 1))}><ArrowDown /></button>
      <button title="Duplicate (Ctrl+D)" onClick={stop(() => ed.duplicate(node.id))}><Copy /></button>
      <button title="Delete (Del)" className="danger" onClick={stop(() => ed.remove(node.id))}><Trash2 /></button>
    </div>
  )
}

function EndZone({ parentId, label, compact }) {
  const ed = useEditor()
  const disabled = ed.dragIds.has(parentId)
  const { setNodeRef, isOver } = useDroppable({ id: `end:${parentId}`, data: { parentId }, disabled })
  return (
    <div ref={setNodeRef} className={cx('cr-endzone', isOver && 'over', compact && 'compact')}>
      {label || (compact ? '+ panel' : 'Drop blocks here')}
    </div>
  )
}

export { axisOf }
