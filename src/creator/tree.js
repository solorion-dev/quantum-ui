/* Pure, immutable operations on the page tree + a forgiving normalizer
   for JSON coming from imports or language models. */
import { CATALOG, isContainer } from './catalog.js'

export const uid = () => Math.random().toString(36).slice(2, 9)

export function createNode(type, props = {}) {
  const def = CATALOG[type]
  const node = { id: uid(), type, props: { ...def.defaults, ...props } }
  if (def.container) node.children = []
  return node
}
export function emptyDoc(name = 'Untitled page') {
  return { version: 1, name, root: { ...createNode('Page', { title: name }), id: 'root' } }
}

export function walk(node, fn, parent = null, depth = 0) {
  if (fn(node, parent, depth) === false) return
  node.children?.forEach((c) => walk(c, fn, node, depth + 1))
}
export function findNode(root, id) {
  let hit = null
  walk(root, (n) => { if (n.id === id) { hit = n; return false } })
  return hit
}
export function findParent(root, id) {
  let hit = null
  walk(root, (n, p) => { if (n.id === id) { hit = p; return false } })
  return hit
}
export function pathTo(root, id) {
  const path = []
  const rec = (n) => {
    path.push(n)
    if (n.id === id) return true
    if (n.children?.some(rec)) return true
    path.pop()
    return false
  }
  return rec(root) ? path : []
}
export function subtreeIds(node) {
  const ids = new Set()
  if (node) walk(node, (n) => { ids.add(n.id) })
  return ids
}
export const countNodes = (root) => { let c = 0; walk(root, () => { c++ }); return c }

const mapTree = (node, fn) => {
  const next = fn(node)
  if (next !== node) return next
  if (!node.children) return node
  let changed = false
  const kids = node.children.map((c) => { const r = mapTree(c, fn); if (r !== c) changed = true; return r })
  return changed ? { ...node, children: kids.filter(Boolean) } : node
}

export const updateProps = (root, id, patch) => mapTree(root, (n) => (n.id === id ? { ...n, props: { ...n.props, ...patch } } : n))
export const replaceNode = (root, id, next) => mapTree(root, (n) => (n.id === id ? next : n))
export function removeNode(root, id) {
  if (id === root.id) return root
  return mapTree(root, (n) => (n.children?.some((c) => c.id === id) ? { ...n, children: n.children.filter((c) => c.id !== id) } : n))
}
export function insertNode(root, parentId, index, node) {
  return mapTree(root, (n) => {
    if (n.id !== parentId) return n
    const kids = [...(n.children || [])]
    kids.splice(Math.max(0, Math.min(index, kids.length)), 0, node)
    return { ...n, children: kids }
  })
}
export function moveNode(root, id, parentId, index) {
  if (id === root.id || subtreeIds(findNode(root, id)).has(parentId)) return root
  const node = findNode(root, id)
  const oldParent = findParent(root, id)
  if (!node || !oldParent) return root
  const oldIndex = oldParent.children.findIndex((c) => c.id === id)
  let idx = index
  if (oldParent.id === parentId && oldIndex < index) idx -= 1
  if (oldParent.id === parentId && oldIndex === idx) return root
  return insertNode(removeNode(root, id), parentId, idx, node)
}
export function cloneWithIds(node) {
  return { ...node, id: uid(), props: { ...node.props }, ...(node.children ? { children: node.children.map(cloneWithIds) } : {}) }
}
export function duplicateNode(root, id) {
  const parent = findParent(root, id)
  if (!parent) return { root, id: null }
  const idx = parent.children.findIndex((c) => c.id === id)
  const copy = cloneWithIds(parent.children[idx])
  return { root: insertNode(root, parent.id, idx + 1, copy), id: copy.id }
}
export function shiftNode(root, id, delta) {
  const parent = findParent(root, id)
  if (!parent) return root
  const idx = parent.children.findIndex((c) => c.id === id)
  const to = idx + delta
  if (to < 0 || to >= parent.children.length) return root
  return moveNode(root, id, parent.id, delta > 0 ? to + 1 : to)
}

/** Strip ids for compact AI context / export. */
export function stripIds(node) {
  const { id, children, ...rest } = node
  return { ...rest, ...(children ? { children: children.map(stripIds) } : {}) }
}

/* ---------------- normalizer ---------------- */
const ALIASES = {
  container: 'Stack', box: 'Stack', div: 'Stack', column: 'Stack', col: 'Stack', vstack: 'Stack', flex: 'Stack', group: 'Stack', form: 'Stack',
  row: ['Stack', { direction: 'row' }], hstack: ['Stack', { direction: 'row' }], toolbar: ['Stack', { direction: 'row' }],
  columns: 'Grid', panel: 'Card', tile: 'Card', hero: 'Section', header: 'Section', footer: 'Section',
  title: 'Heading', h1: ['Heading', { level: '1' }], h2: ['Heading', { level: '2' }], h3: ['Heading', { level: '3' }], h4: ['Heading', { level: '4' }],
  paragraph: 'Text', p: 'Text', label: 'Text', description: 'Text', link: ['Button', { variant: 'link' }], cta: 'Button',
  textfield: 'Input', textinput: 'Input', field: 'Input', textbox: 'Input', dropdown: 'Select', combobox: 'Select', toggle: 'Switch',
  radiogroup: 'Radio', range: 'Slider', tabsgroup: 'Tabs', metric: 'Stat', kpi: 'Stat', statcard: 'Stat', datatable: 'Table', grid_table: 'Table',
  graph: 'Chart', areachart: ['Chart', { kind: 'area' }], barchart: ['Chart', { kind: 'bar' }], linechart: ['Chart', { kind: 'line' }],
  descriptionlist: 'List', keyvalue: 'List', emptystate: 'Empty', callout: 'Alert', notice: 'Alert', banner: 'Alert', stepper: 'Steps',
  divider: 'Separator', hr: 'Separator', avatar: 'Avatar', user: 'Avatar', person: 'Avatar', ringmeter: 'Ring', gauge: 'Ring', meter: 'Ring',
  progressbar: 'Progress', faq: 'Accordion', img: 'Image', picture: 'Image', codeblock: 'Code', pre: 'Code', datepicker: 'DatePicker', date: 'DatePicker',
  segmentedcontrol: 'Segmented', tag: 'Badge', chip: 'Badge', pill: 'Badge', timeline: 'Timeline', breadcrumbs: 'Breadcrumb'
}
const TYPE_LOOKUP = Object.fromEntries(Object.keys(CATALOG).map((t) => [t.toLowerCase(), t]))

function resolveType(raw) {
  const key = String(raw || '').replace(/[\s-]/g, '').toLowerCase()
  if (TYPE_LOOKUP[key]) return [TYPE_LOOKUP[key], {}]
  const a = ALIASES[key]
  if (!a) return [null, {}]
  return Array.isArray(a) ? a : [a, {}]
}

function coerce(def, value) {
  if (value == null) return undefined
  switch (def.type) {
    case 'number': {
      const n = Number(typeof value === 'string' ? value.replace(/[^\d.-]/g, '') : value)
      if (!Number.isFinite(n)) return undefined
      return Math.max(def.min ?? -Infinity, Math.min(def.max ?? Infinity, n))
    }
    case 'boolean': return value === true || value === 'true' || value === 1
    case 'select': {
      const v = String(value).toLowerCase()
      const hit = def.options.find((o) => o.value.toLowerCase() === v || o.label.toLowerCase() === v)
      return hit?.value
    }
    case 'textarea':
      if (Array.isArray(value)) return value.map((x) => (typeof x === 'object' ? Object.values(x).join(' | ') : String(x))).join('\n')
      return String(value)
    default:
      if (Array.isArray(value)) return value.map((x) => (typeof x === 'object' ? x.label || x.title || x.name || Object.values(x)[0] : x)).join(', ')
      if (typeof value === 'object') return value.label || value.text || JSON.stringify(value)
      return String(value)
  }
}

const TEXT_KEYS = ['text', 'label', 'title', 'content', 'value', 'name', 'children']

/** Turn arbitrary JSON into a valid node (or null). */
export function normalizeNode(raw, budget = { n: 250 }, depth = 0) {
  if (raw == null || budget.n <= 0 || depth > 14) return null
  if (typeof raw === 'string') return budget.n-- > 0 ? createNode('Text', { text: raw, tone: 'default' }) : null
  if (Array.isArray(raw)) return normalizeNode({ type: 'Stack', children: raw }, budget, depth)
  let [type, preset] = resolveType(raw.type || raw.component || raw.kind)
  const rawKids = Array.isArray(raw.children) ? raw.children : Array.isArray(raw.items) && !CATALOG[type]?.props.some((p) => p.key === 'items') ? raw.items : null
  if (!type) {
    if (rawKids) type = 'Stack'
    else if (TEXT_KEYS.some((k) => typeof raw[k] === 'string' || typeof raw.props?.[k] === 'string')) type = 'Text'
    else return null
  }
  const def = CATALOG[type]
  budget.n--
  const src = { ...raw, ...(raw.props || {}) }
  if (type === 'Input' && src.type && !src.inputType && typeof src.type === 'string' && /email|password|number|search|url|tel|text/.test(src.type)) src.inputType = src.type
  const props = { ...def.defaults, ...preset }
  for (const p of def.props) {
    const v = coerce(p, src[p.key])
    if (v !== undefined) props[p.key] = v
  }
  // Common fallbacks for the primary text prop.
  const primary = def.props.find((p) => ['text', 'label', 'title', 'name'].includes(p.key))
  if (primary && (src[primary.key] == null)) {
    const alt = TEXT_KEYS.map((k) => src[k]).find((v) => typeof v === 'string')
    if (alt) props[primary.key] = alt
  }
  const node = { id: uid(), type, props }
  if (def.container) node.children = (rawKids || []).map((c) => normalizeNode(c, budget, depth + 1)).filter((c) => c && c.type !== 'Page')
  return node
}

/** Normalize a whole document: accepts {name, root}, a bare Page node or a list. */
export function normalizeDoc(raw, fallbackName = 'Generated page') {
  const src = raw?.root ? raw.root : raw
  let root = normalizeNode(src)
  if (!root) throw new Error('No usable components found in the JSON')
  if (root.type !== 'Page') {
    const page = createNode('Page')
    page.children = [root]
    root = page
  }
  root.id = 'root'
  const name = raw?.name || root.props.title || fallbackName
  root.props.title = root.props.title === CATALOG.Page.defaults.title ? name : root.props.title
  return { version: 1, name, root }
}

/** Pull the first JSON object/array out of model text (handles ``` fences and chatter). */
export function extractJson(text) {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const body = fence ? fence[1] : text
  const start = body.search(/[[{]/)
  if (start < 0) throw new Error('The model did not return JSON')
  const open = body[start], close = open === '{' ? '}' : ']'
  let depth = 0, inStr = false, esc = false
  for (let i = start; i < body.length; i++) {
    const ch = body[i]
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue }
    if (ch === '"') inStr = true
    else if (ch === open) depth++
    else if (ch === close && --depth === 0) return parseLoose(body.slice(start, i + 1))
  }
  return parseLoose(body.slice(start)) // truncated output — try anyway
}
function parseLoose(s) {
  try { return JSON.parse(s) } catch { /* try repairs */ }
  const repaired = s.replace(/,\s*([}\]])/g, '$1').replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/'/g, '"')
  return JSON.parse(repaired)
}
