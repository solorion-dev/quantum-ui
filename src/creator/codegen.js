/* ------------------------------------------------------------------ */
/*  Page tree → readable React (JSX) using the kit's own components.  */
/*  Pure JS so scripts/create-app.mjs can run it in Node.              */
/* ------------------------------------------------------------------ */
import { CATALOG, splitList, splitLines, slug, sampleRows, sampleSeries, entranceOf } from './catalog.js'

const pascal = (s) => (String(s).replace(/[^a-zA-Z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()) || 'Page').replace(/^(\d)/, 'P$1')
export const componentName = (name) => pascal(name).replace(/Page$/, '') + 'Page'

const str = (v) => JSON.stringify(String(v))
const js = (v) => JSON.stringify(v)
/** JSX attribute serializer. Skips undefined/false/''. */
function attrs(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== false && v !== '' && v !== null)
    .map(([k, v]) => {
      if (v === true) return k
      if (typeof v === 'string' && !/["\n{}]/.test(v)) return `${k}="${v}"`
      if (typeof v === 'object' && v.__raw) return `${k}={${v.__raw}}`
      return `${k}={${js(v)}}`
    })
    .join(' ')
}
const raw = (s) => ({ __raw: s })
const styleObj = (o) => {
  const parts = Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && v !== null).map(([k, v]) => `${/^[a-z]+$/i.test(k) ? k : js(k)}: ${js(v)}`)
  return parts.length ? raw(`{ ${parts.join(', ')} }`) : undefined
}
const textEsc = (s) => String(s).replace(/[{}<>]/g, (c) => `{'${c}'}`)

export function generateJSX(doc, { name, importBase = '../components/ui', motionBase } = {}) {
  const ui = new Set(), icons = new Set(), charts = new Set(), state = [], react = new Set()
  let stateN = 0
  const useState = (base, init) => {
    react.add('useState')
    const id = `${base}${++stateN}`
    const setter = `set${id.charAt(0).toUpperCase()}${id.slice(1)}`
    state.push(`const [${id}, ${setter}] = useState(${js(init)})`)
    return [id, setter]
  }
  const icon = (n) => { if (!n) return ''; icons.add(n); return `<${n} />` }
  const I = (n) => ' '.repeat(n * 2)

  const el = (tag, a, kids, d) => {
    const at = a ? ' ' + a : ''
    if (!kids || (Array.isArray(kids) && !kids.length)) return `${I(d)}<${tag}${at} />`
    const inner = Array.isArray(kids) ? kids.join('\n') : `${I(d + 1)}${kids}`
    return `${I(d)}<${tag}${at}>\n${inner}\n${I(d)}</${tag}>`
  }
  const line = (s, d) => `${I(d)}${s}`

  let usesReveal = false
  function emit(node, d) {
    const entrance = entranceOf(node)
    if (!entrance) return emitBlock(node, d)
    usesReveal = true
    return el('Reveal', `preset="${entrance}"`, [emitBlock(node, d + 1)], d)
  }
  function emitBlock(node, d) {
    const p = node.props || {}
    const kids = () => (node.children || []).map((c) => emit(c, d + 1))
    switch (node.type) {
      case 'Page':
        return el('div', attrs({ className: 'cr-page', style: styleObj({ maxWidth: p.maxWidth, padding: p.padding, gap: p.gap }), 'data-bg': p.background !== 'none' ? p.background : undefined }), kids(), d)
      case 'Section': {
        ui.add('Section')
        return el('Section', attrs({ title: p.title, description: p.description }), [el('div', attrs({ className: 'stack', style: styleObj({ gap: p.gap }) }), (node.children || []).map((c) => emit(c, d + 2)), d + 1)], d)
      }
      case 'Stack':
        return el('div', attrs({ className: 'cr-stack', 'data-dir': p.direction, style: styleObj({ gap: p.gap, alignItems: map(p.align), justifyContent: map(p.justify), flexWrap: p.wrap ? 'wrap' : undefined }) }), kids(), d)
      case 'Grid':
        return el('div', attrs({ className: 'cr-grid', style: styleObj({ '--cols': p.columns, gap: p.gap }) }), kids(), d)
      case 'Card': {
        ui.add('Card'); ui.add('CardBody')
        const parts = []
        if (p.title || p.description) { ui.add('CardHeader'); parts.push(line(`<CardHeader ${attrs({ title: p.title, description: p.description })} />`, d + 1)) }
        parts.push(el('CardBody', attrs({ className: 'stack', style: styleObj({ gap: p.gap }) }), (node.children || []).map((c) => emit(c, d + 2)), d + 1))
        const btns = splitList(p.footer)
        if (btns.length) {
          ui.add('CardFooter'); ui.add('Button')
          parts.push(el('CardFooter', '', btns.map((b, i) => line(`<Button variant="${i === btns.length - 1 ? 'primary' : 'ghost'}" size="sm">${textEsc(b)}</Button>`, d + 2)), d + 1))
        }
        return el('Card', '', parts, d)
      }
      case 'Tabs': {
        ui.add('Tabs')
        const labels = splitList(p.tabs)
        const children = node.children || []
        const n = Math.max(labels.length, children.length, 1)
        const tabs = Array.from({ length: n }, (_, i) => {
          const label = labels[i] || `Tab ${i + 1}`
          const content = children[i] ? `(\n${emit(children[i], d + 3)}\n${I(d + 2)})` : 'null'
          return `${I(d + 1)}{ value: ${str(slug(label))}, label: ${str(label)}, content: ${content} }`
        })
        return `${I(d)}<Tabs${p.variant === 'pills' ? ' variant="pills"' : ''} tabs={[\n${tabs.join(',\n')}\n${I(d)}]} />`
      }
      case 'Separator': ui.add('Separator'); return line(`<Separator${p.label ? ` label=${str(p.label)}` : ''} />`, d)
      case 'Spacer': return line(`<div style={{ height: ${Number(p.size) || 24} }} />`, d)
      case 'Heading': {
        const tag = `h${p.level || 2}`
        const h = line(`<${tag} className="cr-h${p.level || 2}"${p.align !== 'start' ? ` style={{ textAlign: ${str(p.align)} }}` : ''}>${textEsc(p.text)}</${tag}>`, d)
        return p.eyebrow ? el('div', attrs({ style: styleObj({ textAlign: p.align !== 'start' ? p.align : undefined }) }), [line(`<div className="eyebrow">${textEsc(p.eyebrow)}</div>`, d + 1), h.replace(/^\s*/, I(d + 1))], d) : h
      }
      case 'Text':
        return line(`<p className="cr-text" data-tone="${p.tone}" data-size="${p.size}"${p.align !== 'start' ? ` style={{ textAlign: ${str(p.align)} }}` : ''}>${textEsc(p.text).replace(/\n/g, '<br />')}</p>`, d)
      case 'Image':
        return p.src
          ? line(`<img src=${str(p.src)} alt=${str(p.label)} className="cr-img" style={{ height: ${p.height} }} />`, d)
          : line(`<div className="cr-img placeholder" role="img" aria-label=${str(p.label)} style={{ height: ${p.height} }}>${textEsc(p.label)}</div>`, d)
      case 'Code': ui.add('CodeBlock'); return line(`<CodeBlock ${attrs({ code: p.code, lang: p.lang, title: p.title })} />`, d)
      case 'Button': {
        ui.add('Button')
        const a = attrs({ variant: p.variant, size: p.size !== 'md' ? p.size : undefined, block: p.block })
        const inner = `${icon(p.icon)}${textEsc(p.label)}`
        return p.href ? line(`<a href=${str(p.href)} className="btn ${p.variant}${p.size !== 'md' ? ' ' + p.size : ''}${p.block ? ' block' : ''}">${inner}</a>`, d) : line(`<Button ${a}>${inner}</Button>`, d)
      }
      case 'Badge':
        ui.add('Badge')
        return line(`<Badge ${attrs({ tone: p.tone !== 'default' ? p.tone : undefined, variant: p.variant !== 'soft' ? p.variant : undefined, dot: p.dot })}>${textEsc(p.text)}</Badge>`.replace('<Badge >', '<Badge>'), d)
      case 'Input': {
        ui.add('Field'); ui.add('Input')
        const id = `f-${slug(p.label)}-${++stateN}`
        let input = `<Input ${attrs({ id, type: p.inputType !== 'text' ? p.inputType : undefined, placeholder: p.placeholder })} />`
        if (p.icon) { ui.add('InputGroup'); icons.add(p.icon); input = `<InputGroup icon={${p.icon}}>${input}</InputGroup>` }
        return el('Field', attrs({ label: p.label, hint: p.hint, htmlFor: id }), input, d)
      }
      case 'Textarea': {
        ui.add('Field'); ui.add('Textarea')
        const id = `f-${slug(p.label)}-${++stateN}`
        return el('Field', attrs({ label: p.label, htmlFor: id }), `<Textarea ${attrs({ id, rows: p.rows, placeholder: p.placeholder })} />`, d)
      }
      case 'Select': {
        ui.add('Field'); ui.add('Select')
        const [v, set] = useState('choice', '')
        const options = splitList(p.options).map((o) => ({ value: slug(o), label: o }))
        return el('Field', attrs({ label: p.label }), `<Select value={${v} || undefined} onValueChange={${set}} placeholder=${str(p.placeholder || 'Select…')} options={${js(options)}} />`, d)
      }
      case 'Checkbox': { ui.add('Checkbox'); const [v, set] = useState('checked', !!p.checked); return line(`<Checkbox ${attrs({ label: p.label, description: p.description })} checked={${v}} onCheckedChange={(v) => ${set}(!!v)} />`, d) }
      case 'Switch': { ui.add('Switch'); const [v, set] = useState('enabled', !!p.checked); return line(`<Switch ${attrs({ label: p.label, description: p.description })} checked={${v}} onCheckedChange={${set}} />`, d) }
      case 'Radio': {
        ui.add('Field'); ui.add('RadioGroup')
        const options = splitList(p.options).map((o) => ({ value: slug(o), label: o }))
        const [v, set] = useState('option', options[0]?.value || '')
        return el('Field', attrs({ label: p.label }), `<RadioGroup name=${str(slug(p.label))} orientation=${str(p.orientation)} value={${v}} onValueChange={${set}} options={${js(options)}} />`, d)
      }
      case 'Slider': {
        ui.add('Field'); ui.add('Slider')
        const [v, set] = useState('level', Number(p.value))
        return el('Field', attrs({ label: p.label, extra: raw(`<span className="mono subtle">{${v}}</span>`) }), `<Slider value={${v}} min={${p.min}} max={${p.max}} onValueChange={${set}} aria-label=${str(p.label)} />`, d)
      }
      case 'Segmented': {
        ui.add('Segmented')
        const options = splitList(p.options).map((o) => ({ value: slug(o), label: o }))
        const [v, set] = useState('view', options[0]?.value || '')
        return line(`<Segmented value={${v}} onValueChange={${set}} options={${js(options)}} />`, d)
      }
      case 'DatePicker': { ui.add('Field'); ui.add('DatePicker'); const [v, set] = useState('date', null); return el('Field', attrs({ label: p.label }), `<DatePicker value={${v}} onChange={${set}} />`, d) }
      case 'Stat': ui.add('Stat'); if (p.icon) icons.add(p.icon)
        return line(`<Stat ${attrs({ label: p.label, value: p.value, delta: p.delta === 0 || p.delta == null ? undefined : Number(p.delta), hint: p.hint, icon: p.icon ? raw(p.icon) : undefined })} />`, d)
      case 'Progress': ui.add('Progress')
        return el('div', 'className="stack sm"', [line(`<div className="row between"><span className="label">${textEsc(p.label)}</span><span className="mono subtle">${p.value}%</span></div>`, d + 1), line(`<Progress value={${p.value}}${p.tone !== 'default' ? ` tone="${p.tone}"` : ''} />`, d + 1)], d)
      case 'Ring': ui.add('RingMeter'); return line(`<RingMeter ${attrs({ value: Number(p.value), label: p.label, sub: p.sub, size: Number(p.size) })} />`, d)
      case 'Avatar': ui.add('Avatar')
        return el('div', 'className="row" style={{ gap: 10 }}', [line(`<Avatar ${attrs({ name: p.name, size: Number(p.size), status: p.status !== 'none' ? p.status : undefined })} />`, d + 1),
          el('div', '', [line(`<div style={{ fontWeight: 550 }}>${textEsc(p.name)}</div>`, d + 2), ...(p.subtitle ? [line(`<div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>${textEsc(p.subtitle)}</div>`, d + 2)] : [])], d + 1)], d)
      case 'Table': {
        ui.add('DataTable')
        const cols = splitList(p.columns).map((c) => `{ accessorKey: ${str(slug(c))}, header: ${str(c)} }`)
        const rows = sampleRows(p.columns, Number(p.rows) || 5)
        return line(`<DataTable ${attrs({ pageSize: Number(p.pageSize), searchable: p.searchable ? undefined : raw('false'), selectable: p.selectable })} columns={[${cols.join(', ')}]} data={${js(rows)}} />`, d)
      }
      case 'Chart': {
        const names = splitList(p.series).length ? splitList(p.series) : ['Value']
        const data = sampleSeries(p.series, Number(p.points) || 12)
        const kind = p.kind || 'area'
        const C = { area: ['AreaChart', 'Area'], bar: ['BarChart', 'Bar'], line: ['LineChart', 'Line'] }[kind]
        ;['ResponsiveContainer', 'CartesianGrid', 'XAxis', 'YAxis', 'Tooltip', ...C].forEach((x) => charts.add(x))
        ui.add('ChartTooltip'); ui.add('SERIES')
        const series = names.map((n, i) => {
          const k = str(slug(n))
          if (kind === 'bar') return line(`<Bar dataKey=${k} name=${str(n)} fill={SERIES[${i % 4}]} radius={[4, 4, 0, 0]} />`, d + 3)
          if (kind === 'line') return line(`<Line dataKey=${k} name=${str(n)} stroke={SERIES[${i % 4}]} strokeWidth={2} dot={false} type="monotone" />`, d + 3)
          return line(`<Area dataKey=${k} name=${str(n)} stroke={SERIES[${i % 4}]} fill={SERIES[${i % 4}]} fillOpacity={0.12} strokeWidth={2} type="monotone" />`, d + 3)
        })
        return el('div', `style={{ height: ${p.height} }}`, [el('ResponsiveContainer', '', [el(C[0], `data={${js(data)}} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}`, [
          line('<CartesianGrid stroke="var(--border)" vertical={false} />', d + 3),
          line('<XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--fg-subtle)" />', d + 3),
          line('<YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--fg-subtle)" />', d + 3),
          line(`<Tooltip content={<ChartTooltip${p.unit ? ` unit=${str(' ' + p.unit)}` : ''} />} />`, d + 3), ...series], d + 2)], d + 1)], d)
      }
      case 'List': ui.add('DescriptionList'); return line(`<DescriptionList items={${js(splitLines(p.items, ':').map(([k, ...v]) => [k, v.join(':').trim()]))}} />`, d)
      case 'Timeline': ui.add('Timeline'); return line(`<Timeline items={${js(splitLines(p.items).map(([title, time, body]) => ({ title, time, body })))}} />`, d)
      case 'Alert': ui.add('Alert'); return line(`<Alert ${attrs({ tone: p.tone, title: p.title })}>${textEsc(p.text)}</Alert>`, d)
      case 'Empty': {
        ui.add('EmptyState'); if (p.icon) icons.add(p.icon)
        const action = p.action ? (ui.add('Button'), raw(`<Button variant="primary">${textEsc(p.action)}</Button>`)) : undefined
        return line(`<EmptyState ${attrs({ icon: p.icon ? raw(p.icon) : undefined, title: p.title, action })}>${textEsc(p.text)}</EmptyState>`, d)
      }
      case 'Skeleton': ui.add('Skeleton')
        return el('div', 'className="stack sm"', Array.from({ length: Number(p.lines) || 3 }, (_, i) => line(`<Skeleton w="${i === (p.lines - 1) ? '60%' : '100%'}" />`, d + 1)), d)
      case 'Breadcrumb': ui.add('Breadcrumb'); return line(`<Breadcrumb items={${js(splitList(p.items).map((label) => ({ label })))}} />`, d)
      case 'Accordion': ui.add('Accordion'); return line(`<Accordion items={${js(splitLines(p.items).map(([title, content]) => ({ title, content })))}} />`, d)
      case 'Steps': ui.add('Stepper'); return line(`<Stepper current={${Number(p.current) || 0}} steps={${js(splitList(p.steps).map((label) => ({ label })))}} />`, d)
      default:
        return line(`{/* Unknown block: ${node.type} */}`, d)
    }
  }

  const body = emit(doc.root, 2)
  const comp = componentName(name || doc.name)
  const imports = []
  if (react.size) imports.push(`import { ${[...react].join(', ')} } from 'react'`)
  if (ui.size) imports.push(`import { ${[...ui].sort().join(', ')} } from '${importBase}'`)
  if (icons.size) imports.push(`import { ${[...icons].sort().join(', ')} } from 'lucide-react'`)
  if (charts.size) imports.push(`import { ${[...charts].sort().join(', ')} } from 'recharts'`)
  if (usesReveal) imports.push(`import { Reveal } from '${motionBase || importBase.replace(/components\/ui\/?$/, 'motion')}'`)
  return `/* Generated by the Frontend Creator — ${doc.name}
   Edit freely: it's plain React using the kit in ${importBase}. */
${imports.join('\n')}

export default function ${comp}() {
${state.map((s) => '  ' + s).join('\n')}${state.length ? '\n' : ''}  return (
${body}
  )
}
`
}

function map(v) {
  return { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', between: 'space-between' }[v]
}

export { pascal }
export const blockCount = (doc) => { let n = 0; const rec = (x) => { n++; x.children?.forEach(rec) }; rec(doc.root); return n }
export const usedTypes = (doc) => { const s = new Set(); const rec = (x) => { s.add(x.type); x.children?.forEach(rec) }; rec(doc.root); return [...s].filter((t) => CATALOG[t]) }
