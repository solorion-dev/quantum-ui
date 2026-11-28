/* ------------------------------------------------------------------ */
/*  Frontend Creator — component catalog (pure data, no React).        */
/*  Shared by the editor, the code generator, the AI prompt builder    */
/*  and scripts/create-app.mjs (Node).                                  */
/*                                                                     */
/*  Add a block: describe it here, then add a renderer in render.jsx    */
/*  and an emitter in codegen.js.                                       */
/* ------------------------------------------------------------------ */

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const opts = (...v) => v.map((x) => (typeof x === 'string' ? { value: x, label: cap(x) } : x))

const P = {
  text: (key, label, extra) => ({ key, label, type: 'text', ...extra }),
  area: (key, label, extra) => ({ key, label, type: 'textarea', ...extra }),
  num: (key, label, min, max, step = 1, extra) => ({ key, label, type: 'number', min, max, step, ...extra }),
  sel: (key, label, options, extra) => ({ key, label, type: 'select', options, ...extra }),
  bool: (key, label, extra) => ({ key, label, type: 'boolean', ...extra }),
  icon: (key = 'icon', label = 'Icon') => ({ key, label, type: 'icon' })
}
const GAP = P.num('gap', 'Gap', 0, 96, 4)
const ALIGN_TEXT = P.sel('align', 'Align', opts('start', 'center', 'end'))

/** Entrance animation shared by every block except the page root (Quantum Motion presets, played on scroll into view). */
export const ENTRANCE_OPTIONS = ['fade-up', 'fade-in', 'blur-up', 'rise', 'zoom-in', 'slide-up', 'flip-in-x', 'clip-up', 'horizon']
export const ENTRANCE_PROP = P.sel('entrance', 'Entrance', opts({ value: 'none', label: 'None' }, ...ENTRANCE_OPTIONS.map((v) => ({ value: v, label: v }))), { hint: 'Plays when the block scrolls into view. Follows the motion setting.' })
export const entranceOf = (node) => (node?.id !== 'root' && node?.props?.entrance && node.props.entrance !== 'none' ? node.props.entrance : null)

export const CATEGORIES = [
  { id: 'layout', label: 'Layout' },
  { id: 'content', label: 'Content' },
  { id: 'actions', label: 'Actions' },
  { id: 'forms', label: 'Forms' },
  { id: 'data', label: 'Data' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'navigation', label: 'Navigation' }
]

/**
 * type → { label, icon, category, container?, axis, props[], defaults, hint }
 * axis: 'x' | 'y' | (props) => 'x'|'y' — direction children flow (drop indicator).
 */
export const CATALOG = {
  Page: {
    label: 'Page', icon: 'File', category: null, container: true, axis: 'y',
    props: [P.text('title', 'Page title'), P.num('maxWidth', 'Max width', 480, 1680, 20), P.num('padding', 'Padding', 0, 96, 4), GAP,
      P.sel('background', 'Background', opts('none', 'subtle', 'surface'))],
    defaults: { title: 'Untitled page', maxWidth: 1120, padding: 40, gap: 24, background: 'none' }
  },
  // ---------------- layout
  Section: {
    label: 'Section', icon: 'PanelTop', category: 'layout', container: true, axis: 'y', hint: 'Titled group of content',
    props: [P.text('title', 'Title'), P.text('description', 'Description'), GAP],
    defaults: { title: 'Section title', description: '', gap: 16 }
  },
  Stack: {
    label: 'Stack', icon: 'Rows3', category: 'layout', container: true, axis: (p) => (p.direction === 'row' ? 'x' : 'y'), hint: 'Row or column with spacing',
    props: [P.sel('direction', 'Direction', opts('column', 'row')), GAP,
      P.sel('align', 'Align items', opts('stretch', 'start', 'center', 'end')),
      P.sel('justify', 'Justify', opts('start', 'center', 'end', { value: 'between', label: 'Space between' })), P.bool('wrap', 'Wrap')],
    defaults: { direction: 'column', gap: 12, align: 'stretch', justify: 'start', wrap: true }
  },
  Grid: {
    label: 'Grid', icon: 'LayoutGrid', category: 'layout', container: true, axis: 'x', hint: 'Responsive columns',
    props: [P.num('columns', 'Columns', 1, 6), GAP],
    defaults: { columns: 3, gap: 16 }
  },
  Card: {
    label: 'Card', icon: 'Square', category: 'layout', container: true, axis: 'y', hint: 'Surface with optional header',
    props: [P.text('title', 'Title'), P.text('description', 'Description'), GAP, P.text('footer', 'Footer buttons', { hint: 'Comma-separated labels' })],
    defaults: { title: 'Card title', description: '', gap: 12, footer: '' }
  },
  Tabs: {
    label: 'Tabs', icon: 'PanelsTopLeft', category: 'navigation', container: true, axis: 'y', hint: 'Each child becomes a tab panel',
    props: [P.text('tabs', 'Tab labels', { hint: 'Comma-separated, one per child' }), P.sel('variant', 'Style', opts({ value: 'underline', label: 'Underline' }, 'pills'))],
    defaults: { tabs: 'Overview, Activity, Settings', variant: 'underline' }
  },
  Separator: { label: 'Separator', icon: 'Minus', category: 'layout', axis: 'y', props: [P.text('label', 'Label')], defaults: { label: '' } },
  Spacer: { label: 'Spacer', icon: 'MoveVertical', category: 'layout', axis: 'y', props: [P.num('size', 'Size', 4, 200, 4)], defaults: { size: 32 } },
  // ---------------- content
  Heading: {
    label: 'Heading', icon: 'Heading', category: 'content',
    props: [P.text('text', 'Text'), P.sel('level', 'Level', opts({ value: '1', label: 'H1 · Display' }, { value: '2', label: 'H2' }, { value: '3', label: 'H3' }, { value: '4', label: 'H4' })), P.text('eyebrow', 'Eyebrow'), ALIGN_TEXT],
    defaults: { text: 'Heading', level: '2', eyebrow: '', align: 'start' }
  },
  Text: {
    label: 'Text', icon: 'Type', category: 'content',
    props: [P.area('text', 'Text'), P.sel('tone', 'Tone', opts('default', 'muted', 'subtle')), P.sel('size', 'Size', opts({ value: 'sm', label: 'Small' }, { value: 'md', label: 'Body' }, { value: 'lg', label: 'Lead' })), ALIGN_TEXT],
    defaults: { text: 'Write something clear and useful here.', tone: 'muted', size: 'md', align: 'start' }
  },
  Image: {
    label: 'Image', icon: 'Image', category: 'content',
    props: [P.text('src', 'Image URL', { hint: 'Leave empty for a placeholder' }), P.text('label', 'Alt text'), P.num('height', 'Height', 60, 640, 10)],
    defaults: { src: '', label: 'Image', height: 220 }
  },
  Code: {
    label: 'Code', icon: 'Code2', category: 'content',
    props: [P.area('code', 'Code'), P.text('lang', 'Language'), P.text('title', 'Title')],
    defaults: { code: 'curl http://tritium.local:11434/v1/models', lang: 'bash', title: '' }
  },
  // ---------------- actions
  Button: {
    label: 'Button', icon: 'MousePointerClick', category: 'actions',
    props: [P.text('label', 'Label'), P.sel('variant', 'Variant', opts('primary', 'secondary', 'outline', 'ghost', 'danger', 'link')),
      P.sel('size', 'Size', opts({ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' })), P.icon(), P.bool('block', 'Full width'), P.text('href', 'Link to')],
    defaults: { label: 'Button', variant: 'primary', size: 'md', icon: '', block: false, href: '' }
  },
  Badge: {
    label: 'Badge', icon: 'Tag', category: 'actions',
    props: [P.text('text', 'Text'), P.sel('tone', 'Tone', opts('default', 'success', 'warning', 'danger', 'info')), P.sel('variant', 'Variant', opts('soft', 'solid', 'outline')), P.bool('dot', 'Status dot')],
    defaults: { text: 'Badge', tone: 'default', variant: 'soft', dot: false }
  },
  // ---------------- forms
  Input: {
    label: 'Input', icon: 'TextCursorInput', category: 'forms',
    props: [P.text('label', 'Label'), P.text('placeholder', 'Placeholder'), P.sel('inputType', 'Type', opts('text', 'email', 'password', 'number', 'search', 'url', 'tel')), P.text('hint', 'Hint'), P.icon()],
    defaults: { label: 'Label', placeholder: '', inputType: 'text', hint: '', icon: '' }
  },
  Textarea: {
    label: 'Textarea', icon: 'LetterText', category: 'forms',
    props: [P.text('label', 'Label'), P.text('placeholder', 'Placeholder'), P.num('rows', 'Rows', 2, 16)],
    defaults: { label: 'Message', placeholder: '', rows: 4 }
  },
  Select: {
    label: 'Select', icon: 'ChevronsUpDown', category: 'forms',
    props: [P.text('label', 'Label'), P.text('options', 'Options', { hint: 'Comma-separated' }), P.text('placeholder', 'Placeholder')],
    defaults: { label: 'Choose', options: 'Option one, Option two, Option three', placeholder: 'Select…' }
  },
  Checkbox: {
    label: 'Checkbox', icon: 'SquareCheck', category: 'forms',
    props: [P.text('label', 'Label'), P.text('description', 'Description'), P.bool('checked', 'Checked')],
    defaults: { label: 'I agree to the terms', description: '', checked: false }
  },
  Switch: {
    label: 'Switch', icon: 'ToggleRight', category: 'forms',
    props: [P.text('label', 'Label'), P.text('description', 'Description'), P.bool('checked', 'On')],
    defaults: { label: 'Enable notifications', description: '', checked: true }
  },
  Radio: {
    label: 'Radio group', icon: 'CircleDot', category: 'forms',
    props: [P.text('label', 'Label'), P.text('options', 'Options', { hint: 'Comma-separated' }), P.sel('orientation', 'Layout', opts('vertical', 'horizontal'))],
    defaults: { label: 'Plan', options: 'Starter, Pro, Team', orientation: 'vertical' }
  },
  Slider: {
    label: 'Slider', icon: 'SlidersHorizontal', category: 'forms',
    props: [P.text('label', 'Label'), P.num('value', 'Value', -1000, 1000), P.num('min', 'Min', -1000, 1000), P.num('max', 'Max', -1000, 1000)],
    defaults: { label: 'Temperature', value: 70, min: 0, max: 100 }
  },
  Segmented: {
    label: 'Segmented', icon: 'GalleryHorizontal', category: 'forms',
    props: [P.text('options', 'Options', { hint: 'Comma-separated' })],
    defaults: { options: 'Day, Week, Month' }
  },
  DatePicker: { label: 'Date picker', icon: 'CalendarDays', category: 'forms', props: [P.text('label', 'Label')], defaults: { label: 'Date' } },
  // ---------------- data
  Stat: {
    label: 'Stat', icon: 'TrendingUp', category: 'data',
    props: [P.text('label', 'Label'), P.text('value', 'Value'), P.num('delta', 'Change %', -100, 100, 0.1), P.text('hint', 'Hint'), P.icon()],
    defaults: { label: 'Requests', value: '12.4k', delta: 8.2, hint: 'vs last week', icon: 'Activity' }
  },
  Progress: {
    label: 'Progress', icon: 'Loader', category: 'data',
    props: [P.text('label', 'Label'), P.num('value', 'Value', 0, 100), P.sel('tone', 'Tone', opts('default', { value: 'warn', label: 'Warning' }, 'danger'))],
    defaults: { label: 'Storage', value: 64, tone: 'default' }
  },
  Ring: {
    label: 'Ring meter', icon: 'Gauge', category: 'data',
    props: [P.text('label', 'Label'), P.num('value', 'Value', 0, 100), P.text('sub', 'Caption'), P.num('size', 'Size', 56, 200, 4)],
    defaults: { label: 'CPU', value: 42, sub: '8 cores', size: 96 }
  },
  Avatar: {
    label: 'Person', icon: 'CircleUser', category: 'data',
    props: [P.text('name', 'Name'), P.text('subtitle', 'Subtitle'), P.num('size', 'Size', 24, 96, 2), P.sel('status', 'Status', opts('none', { value: 'on', label: 'Online' }, 'away', { value: 'off', label: 'Offline' }))],
    defaults: { name: 'Cooper', subtitle: 'Chief of Staff', size: 40, status: 'on' }
  },
  Table: {
    label: 'Table', icon: 'Table', category: 'data', hint: 'Sortable, filterable sample data',
    props: [P.text('columns', 'Columns', { hint: 'Comma-separated' }), P.num('rows', 'Sample rows', 1, 40), P.num('pageSize', 'Page size', 3, 25), P.bool('searchable', 'Search box'), P.bool('selectable', 'Row checkboxes')],
    defaults: { columns: 'Name, Status, Owner, Updated', rows: 6, pageSize: 6, searchable: true, selectable: false }
  },
  Chart: {
    label: 'Chart', icon: 'ChartArea', category: 'data',
    props: [P.sel('kind', 'Kind', opts('area', 'bar', 'line')), P.text('series', 'Series', { hint: 'Comma-separated' }), P.num('points', 'Points', 4, 48), P.num('height', 'Height', 120, 480, 10), P.text('unit', 'Unit')],
    defaults: { kind: 'area', series: 'Requests', points: 12, height: 220, unit: '' }
  },
  List: {
    label: 'Key-value list', icon: 'List', category: 'data',
    props: [P.area('items', 'Items', { hint: 'One “Key: Value” per line' })],
    defaults: { items: 'Host: Tritium\nGPU: RTX 3060 12 GB\nUptime: 14 days' }
  },
  Timeline: {
    label: 'Timeline', icon: 'History', category: 'data',
    props: [P.area('items', 'Events', { hint: 'One “Title | time | details” per line' })],
    defaults: { items: 'Model loaded | 2m ago | llama3.1:8b on RTX\nBackup finished | 1h ago | 128 GB to /mnt/red-drive\nRelease promoted | 3h ago | QuantumHub-v2.4-stable' }
  },
  // ---------------- feedback
  Alert: {
    label: 'Alert', icon: 'TriangleAlert', category: 'feedback',
    props: [P.text('title', 'Title'), P.area('text', 'Text'), P.sel('tone', 'Tone', opts('info', 'success', 'warning', 'danger'))],
    defaults: { title: 'Heads up', text: 'Something worth knowing.', tone: 'info' }
  },
  Empty: {
    label: 'Empty state', icon: 'Inbox', category: 'feedback',
    props: [P.text('title', 'Title'), P.text('text', 'Text'), P.icon(), P.text('action', 'Button label')],
    defaults: { title: 'Nothing here yet', text: 'Create your first item to get started.', icon: 'Inbox', action: 'Create' }
  },
  Skeleton: { label: 'Skeleton', icon: 'RectangleEllipsis', category: 'feedback', props: [P.num('lines', 'Lines', 1, 12)], defaults: { lines: 3 } },
  // ---------------- navigation
  Breadcrumb: { label: 'Breadcrumb', icon: 'ChevronRight', category: 'navigation', props: [P.text('items', 'Items', { hint: 'Comma-separated' })], defaults: { items: 'Home, Projects, Quantum' } },
  Accordion: {
    label: 'Accordion', icon: 'ListCollapse', category: 'navigation',
    props: [P.area('items', 'Items', { hint: 'One “Question | Answer” per line' })],
    defaults: { items: 'What is Quantum? | A local AI server for your home lab.\nDoes it work offline? | Yes — models run on Tritium.' }
  },
  Steps: {
    label: 'Stepper', icon: 'ListOrdered', category: 'navigation',
    props: [P.text('steps', 'Steps', { hint: 'Comma-separated' }), P.num('current', 'Current step', 0, 10)],
    defaults: { steps: 'Account, Model, Review', current: 1 }
  }
}

export const TYPES = Object.keys(CATALOG).filter((t) => t !== 'Page')
export const isContainer = (type) => !!CATALOG[type]?.container
export const axisOf = (node) => {
  const a = CATALOG[node?.type]?.axis
  return typeof a === 'function' ? a(node.props || {}) : a || 'y'
}

/** Icons offered in the inspector (any lucide name also works in JSON). */
export const ICONS = ['', 'Activity', 'ArrowRight', 'Bell', 'Bolt', 'Bot', 'Boxes', 'BrainCircuit', 'Calendar', 'ChartArea', 'Check', 'ChevronRight',
  'CircleCheck', 'Clock', 'Cloud', 'Code2', 'Copy', 'Cpu', 'Database', 'Download', 'ExternalLink', 'File', 'Filter', 'Flame', 'Folder', 'Gauge',
  'Globe', 'HardDrive', 'Heart', 'House', 'Inbox', 'Info', 'KeyRound', 'Layers', 'LayoutDashboard', 'Lock', 'LogIn', 'Mail', 'MessagesSquare',
  'Mic', 'Moon', 'Package', 'Pencil', 'Play', 'Plug', 'Plus', 'RefreshCw', 'Rocket', 'Save', 'Search', 'Send', 'Server', 'Settings', 'Share2',
  'Shield', 'ShieldCheck', 'Sparkles', 'Star', 'Sun', 'Tag', 'Terminal', 'Thermometer', 'Trash2', 'TrendingUp', 'Upload', 'User', 'Users',
  'Wand2', 'Wifi', 'Zap']

/* ---------------- list-prop parsers (shared by renderer + codegen) ---------------- */
export const splitList = (s = '') => String(s).split(',').map((x) => x.trim()).filter(Boolean)
export const splitLines = (s = '', sep = '|') => String(s).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(sep).map((x) => x.trim()))
export const slug = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'col'

/* ---------------- deterministic sample data ---------------- */
const POOLS = {
  name: ['Quantum Hub', 'MCP Gateway', 'Memory', 'Embedder', 'Scheduler', 'Vision', 'Speech', 'Search', 'Backup', 'Notifier'],
  status: ['Online', 'Online', 'Degraded', 'Online', 'Offline', 'Maintenance'],
  owner: ['Cooper', 'Nova', 'Atlas', 'Scotty', 'Echo', 'Sage'],
  plan: ['Starter', 'Pro', 'Team'],
  country: ['US', 'CA', 'DE', 'JP', 'BR', 'FR'],
  category: ['Chat', 'Tools', 'Reasoning', 'Vision', 'Embedding']
}
function cell(col, i) {
  const c = col.toLowerCase()
  const pick = (arr) => arr[(i * 7 + c.length) % arr.length]
  if (/e-?mail/.test(c)) return `${pick(POOLS.owner).toLowerCase()}@solorion.dev`
  if (/^id$|code|sku|ticket/.test(c)) return `QX-${1001 + i * 13}`
  if (/status|state|health/.test(c)) return pick(POOLS.status)
  if (/owner|user|agent|assignee|author|member|person/.test(c)) return pick(POOLS.owner)
  if (/date|updated|created|time|when|last/.test(c)) return `Nov ${String(28 - ((i * 3) % 27)).padStart(2, '0')}, 2026`
  if (/price|cost|amount|revenue|total|\$/.test(c)) return `$${(19 + ((i * 37) % 180)).toFixed(2)}`
  if (/latency|ms\b/.test(c)) return `${12 + ((i * 29) % 240)} ms`
  if (/percent|usage|load|cpu|gpu|%/.test(c)) return `${20 + ((i * 17) % 75)}%`
  if (/count|tokens|requests|qty|quantity|views|calls|size|items/.test(c)) return (1200 + ((i * 7919) % 48000)).toLocaleString('en-US')
  if (/plan|tier/.test(c)) return pick(POOLS.plan)
  if (/country|region|location/.test(c)) return pick(POOLS.country)
  if (/type|category|kind|tag/.test(c)) return pick(POOLS.category)
  if (/name|title|service|model|project|product|item/.test(c)) return POOLS.name[i % POOLS.name.length]
  return `${col} ${i + 1}`
}
export function sampleRows(columns, n) {
  const cols = splitList(columns)
  return Array.from({ length: n }, (_, i) => Object.fromEntries(cols.map((c) => [slug(c), cell(c, i)])))
}
export function sampleSeries(series, points) {
  const names = splitList(series).length ? splitList(series) : ['Value']
  const labels = points <= 12 ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : null
  return Array.from({ length: points }, (_, i) => {
    const row = { label: labels ? labels[i] : `${String(i).padStart(2, '0')}:00` }
    names.forEach((n, k) => { row[slug(n)] = Math.round(40 + 30 * Math.sin(i / 2 + k * 1.7) + 18 * Math.cos(i / 3.3 + k) + i * 2 + k * 10) })
    return row
  })
}
