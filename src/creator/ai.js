/* ------------------------------------------------------------------ */
/*  AI assist for the Frontend Creator.                                 */
/*  • Live: asks your Quantum server (OpenAI-compatible) for page JSON  */
/*  • Demo: an offline keyword planner, so the flow works without one   */
/* ------------------------------------------------------------------ */
import { CATALOG, TYPES } from './catalog.js'
import { normalizeDoc, normalizeNode, extractJson, stripIds, walk, findNode, replaceNode, removeNode, updateProps } from './tree.js'
import { S, n } from './templates.js'
import { streamChat, streamDemo } from '../lib/quantum'

/* ---------------- prompt ---------------- */
function describeProp(p) {
  if (p.type === 'select') return `${p.key}=${p.options.map((o) => o.value).join('|')}`
  if (p.type === 'number') return `${p.key}:number(${p.min}–${p.max})`
  if (p.type === 'boolean') return `${p.key}:boolean`
  if (p.type === 'icon') return `${p.key}:LucideIconName`
  return `${p.key}:${p.type === 'textarea' ? 'multiline' : 'string'}${p.hint ? ` (${p.hint})` : ''}`
}
export function buildSystemPrompt(brand) {
  const lines = ['Page', ...TYPES].map((t) => {
    const d = CATALOG[t]
    return `- ${t}${d.container ? ' [container]' : ''}: ${d.props.map(describeProp).join(', ')}${d.hint ? ` — ${d.hint}` : ''}`
  })
  return `You design web app screens for ${brand.app} by ${brand.org}. You reply with JSON only — no prose, no markdown fences.

Document: {"name": string, "root": {"type": "Page", "props": {...}, "children": [Node, ...]}}
Node: {"type": ComponentType, "props": {...}, "children": [Node, ...]}   (children only on [container] types)

Components and their props:
${lines.join('\n')}

Rules:
- Use ONLY the component types above. Omit props you don't need (defaults apply).
- Structure with Section, Card, Grid and Stack. Put Stat blocks in a Grid. Put Table and Chart inside a Card.
- Write realistic, concise copy for the subject (no lorem ipsum). Prefer 8–40 nodes.
- List props are comma-separated strings; multiline props use \\n between lines.
- Icons are lucide-react names in PascalCase, e.g. Server, Cpu, Plus, Mail.`
}

function userPrompt({ mode, prompt, doc, node }) {
  if (mode === 'selection' && node) {
    return `Current component JSON:\n${JSON.stringify(stripIds(node))}\n\nChange request: ${prompt}\n\nReturn ONLY the updated component as a single Node JSON object (same type unless the request needs another).`
  }
  if (mode === 'page' && doc) {
    return `Current page JSON:\n${JSON.stringify({ name: doc.name, root: stripIds(doc.root) })}\n\nChange request: ${prompt}\n\nReturn the complete updated Document JSON.`
  }
  return `Create a page: ${prompt}\n\nReturn the Document JSON.`
}

/**
 * Run an AI request. Resolves to { kind: 'doc', doc } or { kind: 'node', node }.
 * onToken streams raw model text (or the demo planner's narration).
 */
export async function runAI({ mode, prompt, doc, selectedId, settings, onToken, signal }) {
  const node = selectedId && selectedId !== 'root' ? findNode(doc.root, selectedId) : null
  const effective = mode === 'selection' && !node ? 'page' : mode
  if (settings.server.demoMode) return runDemo({ mode: effective, prompt, doc, node, brand: settings.brand, onToken, signal })

  let text = ''
  await streamChat(
    { ...settings.server, temperature: Math.min(Number(settings.server.temperature), 0.6), systemPrompt: buildSystemPrompt(settings.brand) },
    [{ role: 'user', content: userPrompt({ mode: effective, prompt, doc, node }) }],
    { onToken: (t) => { text += t; onToken?.(t) }, signal }
  )
  const json = extractJson(text)
  if (effective === 'selection') {
    const next = normalizeNode(json.root || json)
    if (!next) throw new Error('The model returned no usable component')
    next.id = node.id
    return { kind: 'doc', doc: { ...doc, root: replaceNode(doc.root, node.id, next) }, focus: node.id, raw: text }
  }
  const nextDoc = normalizeDoc(json, effective === 'page' ? doc.name : titleFrom(prompt))
  if (effective === 'page') nextDoc.name = doc.name
  return { kind: 'doc', doc: nextDoc, raw: text }
}

/* ---------------- offline planner ---------------- */
const has = (s, ...words) => words.some((w) => new RegExp(`\\b${w}`, 'i').test(s))
const title = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())
export function titleFrom(prompt) {
  const m = prompt.match(/(?:for|about|of)\s+(?:a|an|the|my|our)?\s*([A-Za-z0-9][\w\s'-]{1,32}?)(?=\s+(?:with|that|which|showing|including|where|to|and)\b|[,.!?]|$)/i)
  if (m) return title(m[1].trim())
  const words = prompt.replace(/^(create|make|build|design|generate|give me|i need|show)\s+(me\s+)?(a|an|the)?\s*/i, '').split(/\s+/).slice(0, 4).join(' ')
  return title(words.replace(/[^\w\s-]/g, '')) || 'Generated page'
}
const quoted = (s) => s.match(/["“'‘]([^"”'’]+)["”'’]/)?.[1]

function planPage(prompt, brand) {
  const p = prompt.toLowerCase()
  const lc = (x) => (/[A-Z]/.test(x) && prompt.includes(x) ? x : x.toLowerCase()) // keep proper nouns
  const subject = titleFrom(prompt)
  const kids = []
  const notes = []
  let maxWidth = 1120

  if (has(p, 'sign ?in', 'log ?in', 'login')) { kids.push(n('Spacer', { size: 40 }), S.login(brand.app)); maxWidth = 440; notes.push('centered sign-in card') }
  else if (has(p, 'sign ?up', 'register', 'onboard')) { kids.push(n('Spacer', { size: 32 }), S.signup(brand.app)); maxWidth = 520; notes.push('sign-up card with stepper') }
  else if (has(p, 'landing', 'marketing', 'homepage', 'home page', 'hero', 'product page')) {
    kids.push(S.hero(quoted(prompt) || `${subject}, beautifully simple`, `Everything you need for ${lc(subject)} — fast, private and built to last.`), S.features())
    notes.push('hero', 'feature grid'); maxWidth = 1080
  } else if (has(p, 'settings', 'preferences', 'account')) {
    kids.push(S.header(subject.includes('Setting') ? subject : 'Settings', 'Manage your account and preferences.', []), S.profile(), S.settings())
    notes.push('profile card', 'preference toggles'); maxWidth = 860
  } else if (has(p, 'pricing', 'plans', 'tiers')) { kids.push(S.header('Pricing', `Plans for ${lc(subject)}.`, []), S.pricing()); notes.push('three pricing tiers') }
  else if (has(p, 'contact', 'feedback', 'support form', 'form')) { kids.push(S.header(subject, 'We’d love to hear from you.', []), S.contact()); maxWidth = 720; notes.push('form card') }
  else if (has(p, 'profile', 'user page')) { kids.push(S.header(subject, '', ['Message', 'Follow']), n('Grid', { columns: 2 }, [S.profile(), S.timeline()])); notes.push('profile + activity') }
  else if (has(p, 'empty', 'onboarding', 'getting started')) { kids.push(S.header(subject, 'Let’s get you set up.', []), S.empty()); notes.push('empty state') }
  else {
    // Dashboard is the default intent for "monitor / overview / admin / stats / data" and anything unspecific.
    const domain = has(p, 'sales', 'revenue', 'shop', 'store', 'ecommerce', 'orders')
      ? { stats: [['Revenue', '$48.2k', 12.4, 'TrendingUp'], ['Orders', '1,284', 6.1, 'Package'], ['Conversion', '3.2%', -0.4, 'Activity'], ['Refunds', '14', -12, 'RefreshCw']], cols: 'Order, Customer, Amount, Status, Date', series: 'Revenue, Orders' }
      : has(p, 'gpu', 'server', 'host', 'tritium', 'infra', 'cluster', 'monitor', 'system')
        ? { stats: [['CPU', '42%', 3.1, 'Cpu'], ['GPU memory', '8.6 GB', 9.4, 'Gauge'], ['Temperature', '61°C', -2.2, 'Thermometer'], ['Uptime', '14 d', 0.1, 'Clock']], cols: 'Service, Status, Latency, CPU, Updated', series: 'CPU, GPU' }
        : has(p, 'team', 'people', 'hr', 'users', 'members', 'crm', 'customer')
          ? { stats: [['Members', '128', 4.2, 'Users'], ['Active today', '86', 7.9, 'Activity'], ['Invites', '12', 20, 'Mail'], ['Churn', '1.4%', -0.3, 'TrendingUp']], cols: 'Name, Email, Role, Status, Last active', series: 'Active, New' }
          : { stats: undefined, cols: undefined, series: undefined }
    kids.push(S.header(subject, `Overview of ${lc(subject)}.`), S.stats(domain.stats))
    notes.push('header with actions', 'four KPIs')
    if (!has(p, 'no chart')) { kids.push(n('Grid', { columns: 2, gap: 16 }, [S.chart('Trend', domain.series), S.resources()])); notes.push('trend chart', 'resource meters') }
    kids.push(S.table(has(p, 'order') ? 'Orders' : 'Details', domain.cols)); notes.push('filterable table')
  }

  // Extra sections requested explicitly.
  const extras = [
    ['chart|graph|trend', () => S.chart(), 'chart', 'Chart'],
    ['table|list of|rows', () => S.table(), 'table', 'Table'],
    ['faq|questions', () => S.faq(), 'FAQ', 'Accordion'],
    ['pricing|plans', () => S.pricing(), 'pricing', 'Card'],
    ['timeline|activity|history|log', () => S.timeline(), 'activity timeline', 'Timeline'],
    ['alert|warning|notice|banner', () => S.alert(), 'alert', 'Alert'],
    ['footer', () => S.footer(brand.org), 'footer', 'Text'],
    ['contact', () => S.contact(), 'contact form', 'Textarea']
  ]
  for (const [re, make, label, type] of extras) {
    if (new RegExp(`\\b(${re})`, 'i').test(p) && !containsType(kids, type)) { kids.push(make()); notes.push(label) }
  }
  return { doc: { version: 1, name: subject, root: { ...n('Page', { title: subject, maxWidth }, kids), id: 'root' } }, notes }
}
function containsType(nodes, type) {
  let hit = false
  nodes.forEach((x) => walk(x, (m) => { if (m.type === type) hit = true }))
  return hit
}

const SECTION_WORDS = { chart: () => S.chart(), graph: () => S.chart(), table: () => S.table(), faq: () => S.faq(), pricing: () => S.pricing(), stats: () => S.stats(), kpi: () => S.stats(), metrics: () => S.stats(),
  timeline: () => S.timeline(), activity: () => S.timeline(), form: () => S.contact(), contact: () => S.contact(), alert: () => S.alert(), hero: () => S.hero('A bold new headline', 'A short line that explains the value.'),
  features: () => S.features(), footer: () => S.footer(), settings: () => S.settings(), profile: () => S.profile(), tabs: () => n('Tabs', {}, [n('Text'), n('Text'), n('Text')]), empty: () => S.empty() }
const TYPE_WORDS = { chart: 'Chart', graph: 'Chart', table: 'Table', faq: 'Accordion', alert: 'Alert', timeline: 'Timeline', stats: 'Stat', button: 'Button', buttons: 'Button', image: 'Image', images: 'Image', tabs: 'Tabs', form: 'Input', badge: 'Badge', badges: 'Badge' }

function editPage(prompt, doc) {
  const p = prompt.toLowerCase()
  let root = doc.root
  const notes = []
  const add = p.match(/\b(?:add|insert|include|append|put)\b[^.]*?\b(chart|graph|table|faq|pricing|stats|kpi|metrics|timeline|activity|form|contact|alert|hero|features|footer|settings|profile|tabs|empty)\b/)
  if (add) { const sec = SECTION_WORDS[add[1]](); root = { ...root, children: [...root.children, sec] }; notes.push(`added a ${add[1]} section`) }
  const del = p.match(/\b(?:remove|delete|drop|hide)\b[^.]*?\b(chart|graph|table|faq|alert|timeline|stats|buttons?|images?|tabs|form|badges?)\b/)
  if (del) {
    const type = TYPE_WORDS[del[1]]
    const ids = []
    walk(root, (m) => { if (m.type === type) ids.push(m.id) })
    ids.forEach((id) => { root = removeNode(root, id) })
    notes.push(ids.length ? `removed ${ids.length} ${CATALOG[type].label.toLowerCase()}${ids.length > 1 ? 's' : ''}` : `no ${del[1]} to remove`)
  }
  const variant = p.match(/\bbuttons?\b[^.]*?\b(primary|secondary|outline|ghost|danger|link)\b|\b(primary|secondary|outline|ghost|danger|link)\b[^.]*?\bbuttons?\b/)
  if (variant) { const v = variant[1] || variant[2]; walk(root, (m) => { if (m.type === 'Button') root = updateProps(root, m.id, { variant: v }) }); notes.push(`buttons → ${v}`) }
  const cols = p.match(/\b(\d)\s*(?:columns?|cols?)\b/)
  if (cols) { walk(root, (m) => { if (m.type === 'Grid') root = updateProps(root, m.id, { columns: Number(cols[1]) }) }); notes.push(`grids → ${cols[1]} columns`) }
  const q = quoted(prompt)
  if (q && has(p, 'title', 'heading', 'headline', 'rename', 'call it')) {
    let first = null; walk(root, (m) => { if (!first && m.type === 'Heading') first = m })
    if (first) { root = updateProps(root, first.id, { text: q }); notes.push(`heading → “${q}”`) }
    root = updateProps(root, 'root', { title: q })
  }
  if (has(p, 'center')) { walk(root, (m) => { if (m.type === 'Heading' || m.type === 'Text') root = updateProps(root, m.id, { align: 'center' }) }); notes.push('centered text') }
  const scale = has(p, 'compact', 'tighter', 'denser', 'less space') ? 0.6 : has(p, 'spacious', 'more space', 'airy', 'breathing room') ? 1.5 : null
  if (scale) { walk(root, (m) => { if (m.props.gap != null) root = updateProps(root, m.id, { gap: Math.round(m.props.gap * scale / 4) * 4 }) }); notes.push(scale < 1 ? 'tighter spacing' : 'more spacing') }
  const width = p.match(/\b(narrow|wide|full)\b/)
  if (width) { root = updateProps(root, 'root', { maxWidth: { narrow: 720, wide: 1360, full: 1680 }[width[1]] }); notes.push(`${width[1]} layout`) }
  if (!notes.length) {
    const section = n('Section', { title: titleFrom(prompt) }, [n('Text', { text: prompt })])
    root = { ...root, children: [...root.children, section] }
    notes.push('added a section (connect a Quantum model for free-form edits)')
  }
  return { doc: { ...doc, root }, notes }
}

function editNode(prompt, node) {
  const p = prompt.toLowerCase()
  const def = CATALOG[node.type]
  const patch = {}
  const notes = []
  const q = quoted(prompt)
  const textKey = ['text', 'label', 'title', 'name'].find((k) => def.props.some((d) => d.key === k))
  if (q && textKey) { patch[textKey] = q; notes.push(`${textKey} → “${q}”`) }
  for (const prop of def.props.filter((d) => d.type === 'select')) {
    const hit = prop.options.find((o) => new RegExp(`\\b${o.value}\\b`, 'i').test(p) || new RegExp(`\\b${o.label}\\b`, 'i').test(p))
    if (hit && hit.value !== node.props[prop.key]) { patch[prop.key] = hit.value; notes.push(`${prop.label.toLowerCase()} → ${hit.label}`) }
  }
  const num = p.match(/\b(-?\d+(?:\.\d+)?)\b/)
  const numProp = def.props.find((d) => d.type === 'number' && (p.includes(d.key) || p.includes(d.label.toLowerCase()))) || (num && def.props.find((d) => ['value', 'columns', 'rows', 'height', 'size', 'gap'].includes(d.key)))
  if (num && numProp) { patch[numProp.key] = Number(num[1]); notes.push(`${numProp.label.toLowerCase()} → ${num[1]}`) }
  if (has(p, 'full width', 'block', 'stretch')) if (def.props.some((d) => d.key === 'block')) { patch.block = true; notes.push('full width') }
  const icon = prompt.match(/\bicon\s+([A-Z][A-Za-z0-9]+)/)
  if (icon && def.props.some((d) => d.type === 'icon')) { patch.icon = icon[1]; notes.push(`icon → ${icon[1]}`) }
  if (!notes.length) notes.push('no recognised change — try quoting new text, or naming a variant/tone/size (or connect a Quantum model)')
  return { node: { ...node, props: { ...node.props, ...patch } }, notes }
}

async function runDemo({ mode, prompt, doc, node, brand, onToken, signal }) {
  let result, narration
  if (mode === 'selection') {
    const r = editNode(prompt, node)
    result = { kind: 'doc', doc: { ...doc, root: replaceNode(doc.root, node.id, r.node) }, focus: node.id }
    narration = `Updated the ${CATALOG[node.type].label.toLowerCase()}:\n${r.notes.map((x) => `• ${x}`).join('\n')}`
  } else if (mode === 'page') {
    const r = editPage(prompt, doc)
    result = { kind: 'doc', doc: r.doc }
    narration = `Edited “${doc.name}”:\n${r.notes.map((x) => `• ${x}`).join('\n')}`
  } else {
    const r = planPage(prompt, brand)
    result = { kind: 'doc', doc: r.doc }
    narration = `Planned “${r.doc.name}” with ${r.notes.join(', ')}.\n\nBuilt from the kit: ${[...new Set(flatTypes(r.doc.root))].join(', ')}.`
  }
  await streamDemo(`${narration}\n\n(Offline planner — switch off demo mode in Settings → Server to use your Quantum model.)`, { onToken, signal, speed: 6 })
  return result
}
const flatTypes = (root) => { const out = []; walk(root, (m) => { if (m.type !== 'Page') out.push(CATALOG[m.type].label) }); return out }

export const SUGGESTIONS = {
  new: ['A monitoring dashboard for Tritium with GPU stats, a services table and an activity timeline', 'Landing page for Solorion Labs with pricing and an FAQ', 'Sign-up flow for Quantum', 'Settings page for notifications and default model', 'Sales dashboard with revenue chart and orders table'],
  page: ['Add a FAQ section', 'Make the buttons outline', 'Use 2 columns', 'Make it more compact', 'Change the title to "Fleet status"', 'Remove the chart'],
  selection: ['Change the text to "Deploy now"', 'Make it ghost', 'Tone danger', 'Set value to 80', 'Use icon Rocket']
}
