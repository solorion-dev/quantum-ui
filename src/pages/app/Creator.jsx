/* ------------------------------------------------------------------ */
/*  Frontend Creator — visual page builder with AI assist.              */
/*  Left: blocks & layers · Center: live canvas · Right: inspector / AI */
/* ------------------------------------------------------------------ */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, useDraggable, MeasuringStrategy } from '@dnd-kit/core'
import { toast } from 'sonner'
import {
  Undo2, Redo2, Monitor, Tablet, Smartphone, Eye, PencilRuler, Code2, Download, Upload, Copy, Plus, FolderOpen, Trash2, LayoutTemplate,
  ExternalLink, Sparkles, SlidersHorizontal, Blocks, ListTree, Search, PanelLeft, PanelRight, Wand2, Square as SquareIcon, Send, StopCircle,
  ChevronDown, Package, CornerDownLeft, FileJson, Boxes
} from 'lucide-react'
import { useSettings } from '../../lib/settings'
import {
  Button, Badge, Input, InputGroup, Textarea, Select, Switch, Segmented, Field, Tooltip, DropdownMenu, Sheet, Dialog, Tabs, CodeBlock, Kbd, Alert, Separator, cx
} from '../../components/ui'
import { CATALOG, CATEGORIES, TYPES, ICONS, isContainer, axisOf, ENTRANCE_PROP } from '../../creator/catalog'
import {
  createNode, emptyDoc, findNode, findParent, pathTo, subtreeIds, insertNode, moveNode, removeNode, updateProps, duplicateNode, shiftNode,
  replaceNode, countNodes, normalizeDoc, stripIds
} from '../../creator/tree'
import { NodeView, EditorContext, Icon } from '../../creator/render'
import { generateJSX, componentName } from '../../creator/codegen'
import { TEMPLATES } from '../../creator/templates'
import { runAI, SUGGESTIONS } from '../../creator/ai'
import { loadProjects, saveProjects, currentProjectId, setCurrentProjectId, makeProject, exportBundle } from '../../creator/store'

/* ================================================================== */
/*  Project manager (wrapper)                                          */
/* ================================================================== */
export default function Creator() {
  const [projects, setProjects] = useState(() => {
    const l = loadProjects()
    if (l.length) return l
    const first = [makeProject(TEMPLATES.find((t) => t.id === 'dashboard').build())]
    saveProjects(first)
    return first
  })
  const [currentId, setCurrentId] = useState(() => {
    const c = currentProjectId()
    return projects.some((p) => p.id === c) ? c : projects[0].id
  })
  useEffect(() => { setCurrentProjectId(currentId) }, [currentId])
  const project = projects.find((p) => p.id === currentId) || projects[0]

  const commit = useCallback((list) => { setProjects(list); saveProjects(list) }, [])
  const ops = useMemo(() => ({
    save: (id, doc) => setProjects((list) => { const next = list.map((p) => (p.id === id ? { ...p, doc, name: doc.name, updatedAt: Date.now() } : p)); saveProjects(next); return next }),
    create: (doc) => { const p = makeProject(doc); commit([p, ...loadProjects()]); setCurrentId(p.id); return p },
    open: (id) => setCurrentId(id),
    duplicate: (id) => { const src = loadProjects().find((p) => p.id === id); if (!src) return; const p = makeProject({ ...structuredClone(src.doc), name: `${src.name} copy` }); commit([p, ...loadProjects()]); setCurrentId(p.id) },
    remove: (id) => {
      const rest = loadProjects().filter((p) => p.id !== id)
      const next = rest.length ? rest : [makeProject(emptyDoc())]
      commit(next); setCurrentId(next[0].id)
    }
  }), [commit])

  return <Editor key={project.id} project={project} projects={projects} ops={ops} />
}

/* ================================================================== */
/*  History                                                            */
/* ================================================================== */
function useHistory(initial) {
  const [h, setH] = useState({ past: [], present: initial, future: [], key: null, at: 0 })
  const set = useCallback((updater, coalesceKey) => {
    setH((s) => {
      const next = typeof updater === 'function' ? updater(s.present) : updater
      if (next === s.present) return s
      const now = Date.now()
      if (coalesceKey && coalesceKey === s.key && now - s.at < 900) return { ...s, present: next, at: now }
      return { past: [...s.past.slice(-79), s.present], present: next, future: [], key: coalesceKey || null, at: now }
    })
  }, [])
  const undo = useCallback(() => setH((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future], key: null, at: 0 } : s)), [])
  const redo = useCallback(() => setH((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1), key: null, at: 0 } : s)), [])
  return { doc: h.present, set, undo, redo, canUndo: h.past.length > 0, canRedo: h.future.length > 0 }
}

/* deepest droppable under the pointer wins */
function deepestPointer({ droppableContainers, droppableRects, pointerCoordinates }) {
  if (!pointerCoordinates) return []
  const { x, y } = pointerCoordinates
  let best = null
  for (const c of droppableContainers) {
    if (c.disabled) continue
    const r = droppableRects.get(c.id)
    if (!r || x < r.left || x > r.right || y < r.top || y > r.bottom) continue
    const area = r.width * r.height
    if (!best || area < best.area) best = { id: c.id, area, c }
  }
  return best ? [{ id: best.id, data: { droppableContainer: best.c, value: best.area } }] : []
}

const DEVICES = { desktop: { w: '100%', icon: Monitor, label: 'Desktop' }, tablet: { w: 820, icon: Tablet, label: 'Tablet · 820' }, mobile: { w: 390, icon: Smartphone, label: 'Mobile · 390' } }
const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest?.('[role="dialog"],[role="listbox"],[role="menu"]'))
const download = (name, text, type = 'text/plain') => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* ================================================================== */
/*  Editor                                                             */
/* ================================================================== */
function Editor({ project, projects, ops }) {
  const { settings } = useSettings()
  const { doc, set, undo, redo, canUndo, canRedo } = useHistory(project.doc)
  const [selectedId, setSelectedId] = useState('root')
  const [leftTab, setLeftTab] = useState('blocks')
  const [rightTab, setRightTab] = useState('inspect')
  const [device, setDevice] = useState('desktop')
  const [mode, setMode] = useState('edit')
  const [codeOpen, setCodeOpen] = useState(false)
  const [tplOpen, setTplOpen] = useState(false)
  const [panels, setPanels] = useState({ left: false, right: false }) // drawer mode (narrow)
  const [docked, setDocked] = useState({ left: true, right: true })   // docked mode (wide)
  const [narrow, setNarrow] = useState(false)
  const shellRef = useRef(null)
  useEffect(() => {
    const el = shellRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 900))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const togglePanel = (side) => narrow
    ? setPanels((p) => ({ left: false, right: false, [side]: !p[side] }))
    : setDocked((d) => ({ ...d, [side]: !d[side] }))
  const [active, setActive] = useState(null)
  const [indicator, setIndicator] = useState(null)
  const fileRef = useRef(null)
  const root = doc.root
  const selected = findNode(root, selectedId) || root

  // autosave
  useEffect(() => { const t = setTimeout(() => ops.save(project.id, doc), 300); return () => clearTimeout(t) }, [doc, ops, project.id])
  useEffect(() => { if (!findNode(root, selectedId)) setSelectedId('root') }, [root, selectedId])

  /* ---- actions ---- */
  const setRoot = useCallback((fn, key) => set((d) => { const r = typeof fn === 'function' ? fn(d.root) : fn; return r === d.root ? d : { ...d, root: r } }, key), [set])
  const actions = useMemo(() => ({
    select: (id) => setSelectedId(id),
    selectParent: (id) => { const p = findParent(root, id); if (p) setSelectedId(p.id) },
    remove: (id) => { if (id === 'root') return; const p = findParent(root, id); setRoot((r) => removeNode(r, id)); setSelectedId(p?.id || 'root') },
    duplicate: (id) => { if (id === 'root') return; let nid; setRoot((r) => { const res = duplicateNode(r, id); nid = res.id; return res.root }); setTimeout(() => nid && setSelectedId(nid)) },
    shift: (id, d) => setRoot((r) => shiftNode(r, id, d)),
    setProps: (id, patch, key) => setRoot((r) => updateProps(r, id, patch), key),
    wrap: (id, type) => {
      if (id === 'root') return
      const w = createNode(type, type === 'Card' ? { title: '' } : type === 'Section' ? { title: 'Section' } : {})
      setRoot((r) => { const n = findNode(r, id); return replaceNode(r, id, { ...w, children: [n] }) })
      setSelectedId(w.id)
    }
  }), [root, setRoot])

  const addBlock = useCallback((type) => {
    const node = createNode(type)
    setRoot((r) => {
      const sel = findNode(r, selectedId) || r
      if (isContainer(sel.type)) return insertNode(r, sel.id, sel.children.length, node)
      const parent = findParent(r, sel.id) || r
      return insertNode(r, parent.id, parent.children.findIndex((c) => c.id === sel.id) + 1, node)
    })
    setSelectedId(node.id)
    setPanels({ left: false, right: false })
  }, [selectedId, setRoot])

  const setDocName = (name) => set((d) => ({ ...d, name, root: { ...d.root, props: { ...d.root.props, title: name } } }), 'name')

  /* ---- keyboard ---- */
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'z' && !isTyping(document.activeElement)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return }
      if (mod && e.key.toLowerCase() === 'y' && !isTyping(document.activeElement)) { e.preventDefault(); redo(); return }
      if (mode !== 'edit' || isTyping(document.activeElement)) return
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId !== 'root') { e.preventDefault(); actions.remove(selectedId) }
      else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); actions.duplicate(selectedId) }
      else if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); actions.shift(selectedId, -1) }
      else if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); actions.shift(selectedId, 1) }
      else if (e.key === 'Escape') actions.selectParent(selectedId)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, selectedId, actions, undo, redo])

  /* ---- drag & drop ---- */
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const dragIds = useMemo(() => (active?.kind === 'move' ? subtreeIds(findNode(root, active.id)) : new Set()), [active, root])
  const computeIndicator = (e) => {
    const { over, activatorEvent, delta } = e
    if (!over) return null
    const id = String(over.id)
    if (id.startsWith('end:')) { const pid = id.slice(4); return { targetId: pid, parentId: pid, position: 'inside', axis: 'y' } }
    const nid = id.slice(5)
    const parent = findParent(root, nid)
    if (!parent) return null
    const axis = axisOf(parent)
    const px = (activatorEvent?.clientX ?? 0) + delta.x, py = (activatorEvent?.clientY ?? 0) + delta.y
    const r = over.rect
    const target = findNode(root, nid)
    if (target && isContainer(target.type) && target.type !== 'Tabs') {
      // middle band of a container → append inside it
      const edge = Math.min(18, (axis === 'x' ? r.width : r.height) * 0.25)
      const inBand = axis === 'x' ? px > r.left + edge && px < r.right - edge : py > r.top + edge && py < r.bottom - edge
      if (inBand) return { targetId: nid, parentId: nid, position: 'inside', axis: axisOf(target) }
    }
    const before = axis === 'x' ? px < r.left + r.width / 2 : py < r.top + r.height / 2
    return { targetId: nid, parentId: parent.id, position: before ? 'before' : 'after', axis }
  }
  const onDragMove = (e) => {
    const ind = computeIndicator(e)
    setIndicator((prev) => (prev?.targetId === ind?.targetId && prev?.position === ind?.position ? prev : ind))
  }
  const onDragEnd = (e) => {
    const ind = computeIndicator(e)
    const a = active
    setActive(null); setIndicator(null)
    if (!ind || !a) return
    const parent = findNode(root, ind.parentId)
    if (!parent) return
    const index = ind.position === 'inside' ? parent.children.length : parent.children.findIndex((c) => c.id === ind.targetId) + (ind.position === 'after' ? 1 : 0)
    if (a.kind === 'new') {
      const node = createNode(a.type)
      setRoot((r) => insertNode(r, ind.parentId, index, node))
      setSelectedId(node.id)
    } else {
      setRoot((r) => moveNode(r, a.id, ind.parentId, index))
      setSelectedId(a.id)
    }
  }

  /* ---- AI apply ---- */
  const applyAI = useCallback((res) => {
    set(() => res.doc)
    setSelectedId(res.focus || 'root')
  }, [set])

  /* ---- import / export ---- */
  const jsx = useMemo(() => (codeOpen ? generateJSX(doc, { importBase: '../../components/ui' }) : ''), [codeOpen, doc])
  const importFile = async (f) => {
    if (!f) return
    try {
      const json = JSON.parse(await f.text())
      if (json.kind === 'quantum-creator-bundle') { json.pages.forEach((p) => ops.create(normalizeDoc(p.doc, p.name))); toast.success(`Imported ${json.pages.length} pages`); return }
      ops.create(normalizeDoc(json, f.name.replace(/\.json$/, '')))
      toast.success('Page imported')
    } catch (e) { toast.error('Could not import', { description: e.message }) }
  }
  const exportItems = [
    { type: 'label', label: 'This page' },
    { label: 'Download React (.jsx)', icon: Code2, onSelect: () => download(`${componentName(doc.name)}.jsx`, generateJSX(doc, { importBase: '../../components/ui' })) },
    { label: 'Copy React code', icon: Copy, onSelect: () => { navigator.clipboard?.writeText(generateJSX(doc, { importBase: '../../components/ui' })); toast.success('JSX copied') } },
    { label: 'Download page JSON', icon: FileJson, onSelect: () => download(`${componentName(doc.name)}.json`, JSON.stringify({ name: doc.name, root: stripIds(doc.root) }, null, 2), 'application/json') },
    { type: 'sep' },
    { type: 'label', label: 'All pages' },
    { label: 'Export bundle for create-app', icon: Package, onSelect: () => { download(`${settings.brand.app.toLowerCase()}-pages.json`, JSON.stringify(exportBundle(projects, settings.brand), null, 2), 'application/json'); toast('Bundle saved', { description: 'npm run create-app -- my-app --pages ./pages.json' }) } },
    { label: 'Import JSON…', icon: Upload, onSelect: () => fileRef.current?.click() }
  ]
  const projectItems = [
    { type: 'label', label: 'Projects' },
    ...projects.slice(0, 12).map((p) => ({ label: p.name, icon: p.id === project.id ? CornerDownLeft : FolderOpen, onSelect: () => ops.open(p.id) })),
    { type: 'sep' },
    { label: 'New blank page', icon: Plus, onSelect: () => ops.create(emptyDoc()) },
    { label: 'New from template…', icon: LayoutTemplate, onSelect: () => setTplOpen(true) },
    { label: 'Duplicate this page', icon: Copy, onSelect: () => ops.duplicate(project.id) },
    { label: 'Delete this page', icon: Trash2, danger: true, onSelect: () => { ops.remove(project.id); toast('Page deleted') } }
  ]

  const editorCtx = useMemo(() => ({ selectedId, dragIds, indicator, ...actions, focusInspector: () => setRightTab('inspect') }), [selectedId, dragIds, indicator, actions])
  const W = DEVICES[device].w

  return (
    <DndContext sensors={sensors} collisionDetection={deepestPointer} measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={(e) => setActive(e.active.data.current)} onDragMove={onDragMove} onDragEnd={onDragEnd} onDragCancel={() => { setActive(null); setIndicator(null) }}>
      <div ref={shellRef} className={cx('creator', narrow ? 'narrow' : 'docked', narrow && panels.left && 'show-left', narrow && panels.right && 'show-right', !narrow && !docked.left && 'hide-left', !narrow && !docked.right && 'hide-right')}>
        {/* ---------- top bar ---------- */}
        <div className="cr-topbar">
          <Tooltip content="Toggle blocks & layers"><Button variant="ghost" icon size="sm" aria-label="Toggle blocks panel" aria-pressed={narrow ? panels.left : docked.left} onClick={() => togglePanel('left')}><PanelLeft /></Button></Tooltip>
          <div className="cr-title">
            <Wand2 className="subtle" />
            <input className="cr-name" value={doc.name} onChange={(e) => setDocName(e.target.value)} aria-label="Page name" />
            <DropdownMenu align="start" trigger={<Button variant="ghost" size="sm" icon aria-label="Projects"><ChevronDown /></Button>} items={projectItems} />
          </div>
          <div className="row" style={{ gap: 2 }}>
            <Tooltip content="Undo" kbd="⌘Z"><Button variant="ghost" icon size="sm" onClick={undo} disabled={!canUndo} aria-label="Undo"><Undo2 /></Button></Tooltip>
            <Tooltip content="Redo" kbd="⇧⌘Z"><Button variant="ghost" icon size="sm" onClick={redo} disabled={!canRedo} aria-label="Redo"><Redo2 /></Button></Tooltip>
          </div>
          <div className="grow" />
          <Segmented value={device} onValueChange={setDevice} aria-label="Device" options={Object.entries(DEVICES).map(([k, d]) => ({ value: k, label: d.label, icon: d.icon, iconOnly: true }))} />
          <Segmented value={mode} onValueChange={setMode} aria-label="Mode" options={[{ value: 'edit', label: 'Edit', icon: PencilRuler }, { value: 'preview', label: 'Preview', icon: Eye }]} />
          <div className="grow" />
          <Tooltip content="Templates"><Button variant="ghost" size="sm" icon aria-label="Templates" onClick={() => setTplOpen(true)}><LayoutTemplate /></Button></Tooltip>
          <Tooltip content="View code"><Button variant="ghost" size="sm" icon aria-label="View code" onClick={() => setCodeOpen(true)}><Code2 /></Button></Tooltip>
          <DropdownMenu trigger={<Button variant="outline" size="sm"><Download />Export</Button>} items={exportItems} />
          <Tooltip content="Open full-page preview"><a className="btn primary sm" href={`/preview/${project.id}`} target="_blank" rel="noreferrer"><ExternalLink />Preview</a></Tooltip>
          <Tooltip content="Toggle inspector & AI"><Button variant="ghost" icon size="sm" aria-label="Toggle inspector panel" aria-pressed={narrow ? panels.right : docked.right} onClick={() => togglePanel('right')}><PanelRight /></Button></Tooltip>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = '' }} />
        </div>

        {/* ---------- left ---------- */}
        <aside className="cr-left">
          <Tabs value={leftTab} onValueChange={setLeftTab} className="cr-tabs" tabs={[
            { value: 'blocks', label: 'Blocks', icon: Blocks, content: <Palette onAdd={addBlock} /> },
            { value: 'layers', label: 'Layers', icon: ListTree, count: countNodes(root) - 1, content: <Layers root={root} selectedId={selectedId} onSelect={setSelectedId} /> }
          ]} />
        </aside>

        {/* ---------- canvas ---------- */}
        <div className="cr-canvas-wrap" onClick={() => mode === 'edit' && setSelectedId('root')}>
          <div className={cx('cr-canvas', mode === 'edit' ? 'editing' : 'previewing', active && 'dragging-any')} style={{ width: W, maxWidth: '100%' }} data-device={device}>
            <EditorContext.Provider value={editorCtx}>
              <NodeView node={root} editing={mode === 'edit'} isRoot />
            </EditorContext.Provider>
          </div>
        </div>

        {/* ---------- right ---------- */}
        <aside className="cr-right">
          <Tabs value={rightTab} onValueChange={setRightTab} className="cr-tabs" tabs={[
            { value: 'inspect', label: 'Inspect', icon: SlidersHorizontal, content: <Inspector key={selected.id} node={selected} root={root} doc={doc} actions={actions} onSelect={setSelectedId} setDocName={setDocName} /> },
            { value: 'ai', label: 'AI assist', icon: Sparkles, content: <AIPanel doc={doc} selected={selected} onApply={applyAI} /> }
          ]} />
        </aside>
      </div>

      <DragOverlay dropAnimation={null}>
        {active && (
          <div className="cr-drag-chip">
            <Icon name={CATALOG[active.type]?.icon} />{CATALOG[active.type]?.label}
          </div>
        )}
      </DragOverlay>

      <TemplatesDialog open={tplOpen} onOpenChange={setTplOpen} onPick={(t) => { ops.create(t.build()); setTplOpen(false); toast.success(`Created “${t.name}”`) }} />
      <CodeSheet open={codeOpen} onOpenChange={setCodeOpen} doc={doc} jsx={jsx} />
    </DndContext>
  )
}

/* ================================================================== */
/*  Palette                                                            */
/* ================================================================== */
function Palette({ onAdd }) {
  const [q, setQ] = useState('')
  const list = TYPES.filter((t) => !q || `${t} ${CATALOG[t].label} ${CATALOG[t].hint || ''}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="cr-palette">
      <InputGroup icon={Search}><Input size="sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search blocks…" /></InputGroup>
      <p className="cr-help">Drag onto the canvas, or click to add inside / after the selection.</p>
      {CATEGORIES.map((c) => {
        const items = list.filter((t) => CATALOG[t].category === c.id)
        if (!items.length) return null
        return (
          <div key={c.id} className="cr-pal-group">
            <div className="cr-pal-label">{c.label}</div>
            <div className="cr-pal-grid">{items.map((t) => <PaletteItem key={t} type={t} onAdd={onAdd} />)}</div>
          </div>
        )
      })}
      {!list.length && <p className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>No blocks match “{q}”.</p>}
    </div>
  )
}
function PaletteItem({ type, onAdd }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: `new:${type}`, data: { kind: 'new', type } })
  const def = CATALOG[type]
  return (
    <button ref={setNodeRef} {...listeners} {...attributes} className={cx('cr-pal-item', isDragging && 'dragging')} onClick={() => onAdd(type)} title={def.hint || def.label}>
      <Icon name={def.icon} /><span>{def.label}</span>
    </button>
  )
}

/* ================================================================== */
/*  Layers                                                             */
/* ================================================================== */
const summary = (n) => { const p = n.props || {}; return p.text || p.label || p.title || p.name || p.columns || p.tabs || '' }
function Layers({ root, selectedId, onSelect }) {
  const rows = []
  const rec = (n, d) => { rows.push([n, d]); n.children?.forEach((c) => rec(c, d + 1)) }
  rec(root, 0)
  return (
    <div className="cr-layers">
      {rows.map(([n, d]) => (
        <button key={n.id} className={cx('cr-layer', n.id === selectedId && 'active')} style={{ paddingLeft: 8 + d * 14 }} onClick={() => onSelect(n.id)}>
          <Icon name={CATALOG[n.type]?.icon} />
          <span className="cr-layer-type">{CATALOG[n.type]?.label}</span>
          <span className="cr-layer-sum truncate">{String(summary(n)).split('\n')[0]}</span>
        </button>
      ))}
    </div>
  )
}

/* ================================================================== */
/*  Inspector                                                          */
/* ================================================================== */
const ICON_OPTIONS = ICONS.map((n) => ({ value: n || 'none', label: n || 'None', icon: n ? (props) => <Icon name={n} {...props} /> : undefined }))

function PropField({ def, value, onChange }) {
  switch (def.type) {
    case 'textarea': return <Textarea rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    case 'number': return <Input type="number" size="sm" value={value ?? ''} min={def.min} max={def.max} step={def.step} onChange={(e) => onChange(e.target.value === '' ? def.min ?? 0 : Number(e.target.value))} />
    case 'boolean': return <Switch checked={!!value} onCheckedChange={onChange} size="sm" />
    case 'icon': return <Select size="sm" value={value || 'none'} onValueChange={(v) => onChange(v === 'none' ? '' : v)} options={ICON_OPTIONS.some((o) => o.value === (value || 'none')) ? ICON_OPTIONS : [...ICON_OPTIONS, { value, label: value }]} />
    case 'select':
      return def.options.length <= 3 && def.options.every((o) => o.label.length <= 9)
        ? <Segmented value={String(value)} onValueChange={onChange} options={def.options} />
        : <Select size="sm" value={String(value)} onValueChange={onChange} options={def.options} />
    default: return <Input size="sm" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  }
}

function Inspector({ node, root, actions, onSelect, setDocName, doc }) {
  const def = CATALOG[node.type]
  const path = pathTo(root, node.id)
  const isRoot = node.id === 'root'
  return (
    <div className="cr-inspector">
      <div className="cr-path">
        {path.map((p, i) => (
          <span key={p.id} className="row" style={{ gap: 2 }}>
            {i > 0 && <span className="subtle">/</span>}
            <button onClick={() => onSelect(p.id)} className={cx(p.id === node.id && 'current')}>{CATALOG[p.type].label}</button>
          </span>
        ))}
      </div>
      <div className="cr-insp-head">
        <div className="cr-insp-icon"><Icon name={def.icon} /></div>
        <div className="grow" style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600 }}>{def.label}</div>
          <div className="subtle mono" style={{ fontSize: 11 }}>{isRoot ? `${countNodes(root) - 1} blocks` : `#${node.id}`}</div>
        </div>
        {!isRoot && (
          <div className="row" style={{ gap: 0 }}>
            <Tooltip content="Duplicate"><Button variant="ghost" size="sm" icon onClick={() => actions.duplicate(node.id)} aria-label="Duplicate"><Copy /></Button></Tooltip>
            <Tooltip content="Delete"><Button variant="ghost" size="sm" icon onClick={() => actions.remove(node.id)} aria-label="Delete"><Trash2 /></Button></Tooltip>
          </div>
        )}
      </div>
      {def.hint && <p className="cr-help">{def.hint}</p>}
      <div className="cr-fields">
        {isRoot && <Field label="Page name"><Input size="sm" value={doc.name} onChange={(e) => setDocName(e.target.value)} /></Field>}
        {[...def.props, ...(isRoot ? [] : [ENTRANCE_PROP])].filter((p) => !(isRoot && p.key === 'title')).map((p) => (
          <div key={p.key} className={cx('cr-field', p.type === 'boolean' && 'inline')}>
            <label className="label">{p.label}</label>
            <PropField def={p} value={node.props[p.key] ?? (p === ENTRANCE_PROP ? 'none' : undefined)} onChange={(v) => actions.setProps(node.id, { [p.key]: v }, `${node.id}.${p.key}`)} />
            {p.hint && p.type !== 'boolean' && <span className="cr-hint">{p.hint}</span>}
          </div>
        ))}
      </div>
      {!isRoot && (
        <>
          <Separator />
          <div className="cr-field">
            <label className="label">Wrap in</label>
            <div className="row wrap" style={{ gap: 6 }}>
              {['Stack', 'Card', 'Grid', 'Section'].map((t) => <Button key={t} variant="outline" size="sm" onClick={() => actions.wrap(node.id, t)}><Icon name={CATALOG[t].icon} />{t}</Button>)}
            </div>
          </div>
        </>
      )}
      <div className="cr-shortcuts">
        <span><Kbd>Del</Kbd> delete</span><span><Kbd>⌘D</Kbd> duplicate</span><span><Kbd>Alt ↑↓</Kbd> move</span><span><Kbd>Esc</Kbd> parent</span>
      </div>
    </div>
  )
}

/* ================================================================== */
/*  AI panel                                                           */
/* ================================================================== */
function AIPanel({ doc, selected, onApply }) {
  const { settings } = useSettings()
  const demo = settings.server.demoMode
  const [mode, setMode] = useState('new')
  const [prompt, setPrompt] = useState('')
  const [log, setLog] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const abort = useRef(null)
  const logRef = useRef(null)
  useEffect(() => { logRef.current?.scrollTo(0, logRef.current.scrollHeight) }, [log])
  const selLabel = selected.id === 'root' ? null : CATALOG[selected.type].label

  const run = async () => {
    if (!prompt.trim() || status === 'running') return
    setStatus('running'); setLog(''); setError(null)
    abort.current = new AbortController()
    try {
      const res = await runAI({ mode, prompt, doc, selectedId: selected.id, settings, signal: abort.current.signal, onToken: (t) => setLog((l) => l + t) })
      if (abort.current.signal.aborted) return
      onApply(res)
      setStatus('done')
      toast.success(mode === 'new' ? 'Page generated' : 'Changes applied', { description: 'Undo with ⌘Z if you don’t like it.' })
    } catch (e) {
      if (e?.name === 'AbortError') { setStatus('idle'); return }
      setError(e.message); setStatus('error')
    }
  }
  return (
    <div className="cr-ai">
      <div className="row between">
        <Badge variant="outline" dot={demo ? undefined : 'live'}>{demo ? 'Offline planner' : `${settings.brand.app} · ${settings.server.model}`}</Badge>
        <a href="/settings?tab=server" className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>Model settings</a>
      </div>
      <Segmented block value={mode} onValueChange={setMode} options={[{ value: 'new', label: 'New' }, { value: 'page', label: 'Edit page' }, { value: 'selection', label: 'Selection' }]} />
      {mode === 'selection' && <p className="cr-help">{selLabel ? <>Editing the selected <strong>{selLabel}</strong>.</> : 'Select a block on the canvas first — otherwise the whole page is edited.'}</p>}
      {mode === 'new' && <p className="cr-help">Generates a fresh layout and replaces this page (undo restores it).</p>}
      <Textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={mode === 'new' ? 'Describe the screen you want…' : 'Describe the change…'}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run() } }} />
      <div className="row between">
        <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}><Kbd>⌘</Kbd> <Kbd>↵</Kbd> to run</span>
        {status === 'running'
          ? <Button size="sm" variant="outline" onClick={() => abort.current?.abort()}><StopCircle />Stop</Button>
          : <Button size="sm" variant="primary" onClick={run} disabled={!prompt.trim()}><Sparkles />{mode === 'new' ? 'Generate' : 'Apply'}</Button>}
      </div>
      <div className="cr-suggest">
        {SUGGESTIONS[mode].map((s) => <button key={s} onClick={() => setPrompt(s)}>{s}</button>)}
      </div>
      {error && <Alert tone="danger" title="Generation failed">{error}{!demo && ' — check Settings → Server, or switch on demo mode to use the offline planner.'}</Alert>}
      {(log || status === 'running') && (
        <div className="cr-ai-log" ref={logRef}>
          {status === 'running' && !log && <span className="subtle">Thinking…</span>}
          {log}
          {status === 'running' && <span className="cr-caret" />}
        </div>
      )}
      {!demo && <p className="cr-help">Your model receives the block catalog and returns page JSON, which is validated before it’s applied. Smaller models do better with short, specific prompts.</p>}
    </div>
  )
}

/* ================================================================== */
/*  Templates & code                                                   */
/* ================================================================== */
function TemplatesDialog({ open, onOpenChange, onPick }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Start from a template" description="Creates a new page — your current page is kept." size="lg">
      <div className="cr-tpl-grid">
        {TEMPLATES.map((t) => (
          <button key={t.id} className="cr-tpl" onClick={() => onPick(t)}>
            <div className="cr-tpl-icon"><Icon name={t.icon} /></div>
            <div style={{ fontWeight: 600 }}>{t.name}</div>
            <div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>{t.description}</div>
          </button>
        ))}
      </div>
    </Dialog>
  )
}

function CodeSheet({ open, onOpenChange, doc, jsx }) {
  const name = componentName(doc.name)
  const slugName = doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page'
  const json = JSON.stringify({ name: doc.name, root: stripIds(doc.root) }, null, 2)
  const moduleLine = `{ id: '${slugName}', path: '/app/${slugName}', label: '${doc.name.replace(/'/g, "\\'")}', icon: LayoutTemplate, section: 'workspace', load: () => import('./pages/app/${name}') },`
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Code" description={`${name}.jsx — plain React using this kit`}>
      <div className="cr-code">
        <Tabs tabs={[
          { value: 'jsx', label: 'React', content: <div className="stack"><div className="row"><Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(jsx); toast.success('Copied') }}><Copy />Copy</Button><Button size="sm" variant="ghost" onClick={() => download(`${name}.jsx`, jsx)}><Download />Download</Button></div><CodeBlock code={jsx} lang="jsx" title={`src/pages/app/${name}.jsx`} /></div> },
          { value: 'json', label: 'JSON', content: <div className="stack"><div className="row"><Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(json); toast.success('Copied') }}><Copy />Copy</Button></div><CodeBlock code={json} lang="json" title="page.json" /></div> },
          { value: 'use', label: 'Use in an app', content: (
            <div className="stack">
              <p className="muted" style={{ margin: 0 }}>Add this page to <strong>this</strong> app:</p>
              <ol className="cr-steps">
                <li>Save the React file as <code>src/pages/app/{name}.jsx</code>.</li>
                <li>Add one line between the <code>@modules</code> markers in <code>src/app.config.js</code>:</li>
              </ol>
              <CodeBlock code={moduleLine} lang="js" title="src/app.config.js" />
              <p className="muted" style={{ margin: 0 }}>Or scaffold a <strong>new</strong> app from all your Creator pages:</p>
              <CodeBlock code={`# Export → "Export bundle for create-app", then:\nnpm run create-app -- my-app --name "Nova" --pages ./quantum-pages.json\ncd ../my-app && npm install && npm run dev`} lang="bash" title="terminal" />
            </div>
          ) }
        ]} />
      </div>
    </Sheet>
  )
}
