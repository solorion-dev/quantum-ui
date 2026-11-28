/* Starter templates + composable section builders (used by the offline
   AI planner too). Pure JS. */
import { createNode } from './tree.js'

/** n('Card', { title }, [children]) */
export const n = (type, props = {}, children) => {
  const node = createNode(type, props)
  if (children) node.children = children.filter(Boolean)
  return node
}
const page = (title, children, props = {}) => ({ version: 1, name: title, root: { ...n('Page', { title, ...props }, children), id: 'root' } })

/* ---------------- sections ---------------- */
export const S = {
  header: (title, text, actions = ['Export', 'New item']) => n('Stack', { direction: 'row', justify: 'between', align: 'end', gap: 16 }, [
    n('Stack', { gap: 4 }, [n('Heading', { text: title, level: '1' }), text && n('Text', { text })]),
    actions.length && n('Stack', { direction: 'row', gap: 8, align: 'center', wrap: false }, actions.map((a, i) => n('Button', { label: a, variant: i === actions.length - 1 ? 'primary' : 'outline', icon: i === actions.length - 1 ? 'Plus' : 'Download' })))
  ]),
  stats: (items = [['Requests', '12.4k', 8.2, 'Activity'], ['Tokens / s', '48.1', 3.4, 'Zap'], ['Latency', '182 ms', -6.1, 'Clock'], ['Uptime', '99.98%', 0.1, 'ShieldCheck']]) =>
    n('Grid', { columns: Math.min(items.length, 4), gap: 16 }, items.map(([label, value, delta, icon]) => n('Stat', { label, value, delta, icon, hint: 'vs last week' }))),
  chart: (title = 'Throughput', series = 'Requests, Tokens', kind = 'area') => n('Card', { title, description: 'Last 12 months' }, [n('Chart', { kind, series, height: 240 })]),
  table: (title = 'Services', columns = 'Name, Status, Owner, Latency, Updated', rows = 6) => n('Card', { title }, [n('Table', { columns, rows, pageSize: 6, searchable: true })]),
  timeline: (title = 'Recent activity') => n('Card', { title }, [n('Timeline')]),
  resources: () => n('Card', { title: 'Resources' }, [n('Progress', { label: 'CPU', value: 42 }), n('Progress', { label: 'GPU memory', value: 71 }), n('Progress', { label: 'Disk /mnt/red-drive', value: 87, tone: 'warn' })]),
  hero: (title, text, primary = 'Get started', secondary = 'Learn more') => n('Section', { title: '', gap: 20 }, [
    n('Heading', { text: title, level: '1', eyebrow: 'Introducing', align: 'center' }),
    n('Text', { text, size: 'lg', align: 'center' }),
    n('Stack', { direction: 'row', justify: 'center', gap: 10 }, [n('Button', { label: primary, size: 'lg', icon: 'ArrowRight' }), n('Button', { label: secondary, variant: 'outline', size: 'lg' })]),
    n('Image', { label: 'Product screenshot', height: 320 })
  ]),
  features: (title = 'Why it works', items = [['Private by default', 'Models run on your own hardware.', 'Privacy'], ['Fast', 'GPU-accelerated inference on your LAN.', 'Speed'], ['Composable', 'Agents, memory and tools that fit together.', 'Modular']]) =>
    n('Section', { title, description: '' }, [n('Grid', { columns: items.length > 3 ? 4 : 3, gap: 16 }, items.map(([t, d, icon]) => n('Card', { title: '', gap: 8 }, [n('Badge', { text: icon, variant: 'outline' }), n('Heading', { text: t, level: '4' }), n('Text', { text: d, size: 'sm' })])))]),
  pricing: (tiers = [['Starter', '$0', 'For tinkering at home', 'Local models, 1 user, Community support', 'outline'], ['Pro', '$12', 'For power users', 'Everything in Starter, Agents & memory, Priority updates', 'primary'], ['Team', '$39', 'For small teams', 'Everything in Pro, Roles & permissions, SSO', 'outline']]) =>
    n('Section', { title: 'Pricing', description: 'Simple plans. Cancel anytime.' }, [n('Grid', { columns: tiers.length, gap: 16 }, tiers.map(([name, price, blurb, feats, variant]) => n('Card', { title: name, description: blurb, gap: 14 }, [
      n('Heading', { text: `${price} / mo`, level: '2' }),
      n('List', { items: feats.split(',').map((f) => `✓: ${f.trim()}`).join('\n') }),
      n('Button', { label: `Choose ${name}`, variant, block: true })
    ])))]),
  faq: () => n('Section', { title: 'Frequently asked questions' }, [n('Accordion', { items: 'Where does my data live? | On your own server — nothing leaves your network.\nWhich models are supported? | Anything that speaks the OpenAI API: Ollama, LM Studio, vLLM, llama.cpp.\nCan I use it offline? | Yes. The app is an installable PWA and models run locally.' })]),
  contact: (title = 'Contact us') => n('Card', { title, description: 'We usually reply within a day.', footer: 'Cancel, Send message' }, [
    n('Grid', { columns: 2, gap: 12 }, [n('Input', { label: 'Name', placeholder: 'Ada Lovelace' }), n('Input', { label: 'Email', inputType: 'email', placeholder: 'ada@example.com', icon: 'Mail' })]),
    n('Select', { label: 'Topic', options: 'General, Support, Partnerships' }),
    n('Textarea', { label: 'Message', placeholder: 'How can we help?', rows: 5 }),
    n('Checkbox', { label: 'Send me a copy' })
  ]),
  settings: (title = 'Preferences') => n('Card', { title, description: 'Changes save automatically.' }, [
    n('Switch', { label: 'Email notifications', description: 'Daily summary of activity', checked: true }),
    n('Switch', { label: 'Push notifications', description: 'Alerts when jobs finish', checked: false }),
    n('Separator'),
    n('Select', { label: 'Default model', options: 'llama3.1:8b, qwen2.5:14b, deepseek-r1:14b' }),
    n('Slider', { label: 'Temperature', value: 70 }),
    n('Radio', { label: 'Theme', options: 'Light, Dark, System', orientation: 'horizontal' })
  ]),
  profile: (name = 'Scott Venable') => n('Card', { title: 'Profile' }, [n('Avatar', { name, subtitle: 'Founder · Solorion', size: 56 }), n('List', { items: 'Email: scott@solorion.dev\nRole: Owner\nTimezone: America/New_York\nMember since: Oct 2026' })]),
  empty: (title = 'No projects yet') => n('Card', { title: '' }, [n('Empty', { title, text: 'Create your first project to get started.', icon: 'Folder', action: 'New project' })]),
  alert: (title = 'Heads up', text = 'Storage on /mnt/red-drive is above 85%.', tone = 'warning') => n('Alert', { title, text, tone }),
  footer: (org = 'Solorion') => n('Stack', { direction: 'row', justify: 'between', align: 'center', gap: 12 }, [n('Text', { text: `© 2026 ${org}`, size: 'sm', tone: 'subtle' }), n('Stack', { direction: 'row', gap: 4 }, ['Privacy', 'Terms', 'Status'].map((l) => n('Button', { label: l, variant: 'ghost', size: 'sm' })))]),
  login: (app = 'Quantum') => n('Stack', { align: 'center' }, [n('Card', { title: `Sign in to ${app}`, description: 'Use your account to continue.' }, [
    n('Button', { label: 'Continue with passkey', variant: 'outline', icon: 'KeyRound', block: true }),
    n('Separator', { label: 'or' }),
    n('Input', { label: 'Email', inputType: 'email', icon: 'Mail' }),
    n('Input', { label: 'Password', inputType: 'password', icon: 'Lock' }),
    n('Checkbox', { label: 'Keep me signed in' }),
    n('Button', { label: 'Sign in', block: true, size: 'lg' })
  ])]),
  signup: (app = 'Quantum') => n('Stack', { align: 'center' }, [n('Card', { title: `Create your ${app} account`, description: 'It takes less than a minute.' }, [
    n('Steps', { steps: 'Account, Workspace, Done', current: 0 }),
    n('Grid', { columns: 2, gap: 12 }, [n('Input', { label: 'First name' }), n('Input', { label: 'Last name' })]),
    n('Input', { label: 'Email', inputType: 'email', icon: 'Mail' }),
    n('Input', { label: 'Password', inputType: 'password', hint: 'At least 12 characters' }),
    n('Checkbox', { label: 'I agree to the terms and privacy policy' }),
    n('Button', { label: 'Create account', block: true, size: 'lg' })
  ])])
}

/* ---------------- templates ---------------- */
export const TEMPLATES = [
  { id: 'blank', name: 'Blank page', description: 'Start from nothing.', icon: 'File', build: () => page('Untitled page', []) },
  { id: 'dashboard', name: 'Dashboard', description: 'KPIs, chart, table and activity.', icon: 'LayoutDashboard',
    build: () => page('Operations dashboard', [S.header('Operations', 'Live view of services running on Tritium.'), S.stats(), n('Grid', { columns: 2, gap: 16 }, [S.chart(), S.resources()]), S.table(), S.timeline()]) },
  { id: 'landing', name: 'Landing page', description: 'Hero, features, pricing, FAQ.', icon: 'Rocket',
    build: () => page('Landing page', [S.hero('Private AI that lives at home', 'Run models, agents and memory on your own hardware — with a beautiful control surface.'), S.features(), S.pricing(), S.faq(), n('Separator'), S.footer()], { maxWidth: 1080 }) },
  { id: 'settings', name: 'Settings', description: 'Profile, preferences, danger zone.', icon: 'Settings',
    build: () => page('Settings', [S.header('Settings', 'Manage your account and preferences.', []), n('Tabs', { tabs: 'General, Notifications, Danger zone' }, [n('Stack', { gap: 16 }, [S.profile()]), S.settings('Notifications'), n('Card', { title: 'Delete workspace', description: 'This permanently removes all data.' }, [n('Alert', { tone: 'danger', title: 'This cannot be undone', text: 'Export your data first.' }), n('Button', { label: 'Delete workspace', variant: 'danger', icon: 'Trash2' })])])], { maxWidth: 860 }) },
  { id: 'auth', name: 'Sign in', description: 'Centered auth card.', icon: 'LogIn', build: () => page('Sign in', [n('Spacer', { size: 48 }), S.login()], { maxWidth: 440 }) },
  { id: 'form', name: 'Contact form', description: 'Validated-looking form in a card.', icon: 'Mail', build: () => page('Contact', [S.header('Get in touch', 'Questions about Quantum? Send us a note.', []), S.contact('Send a message')], { maxWidth: 720 }) },
  { id: 'list', name: 'List / CRUD', description: 'Filterable table with actions.', icon: 'Table', build: () => page('Inventory', [S.header('Inventory', 'Everything tracked across your fleet.', ['Import', 'Add item']), n('Stack', { direction: 'row', gap: 8, align: 'center' }, [n('Segmented', { options: 'All, Active, Archived' }), n('Badge', { text: '42 items' })]), n('Card', { title: '' }, [n('Table', { columns: 'ID, Name, Category, Owner, Status, Updated', rows: 18, pageSize: 8, selectable: true })])]) }
]
export const templateById = (id) => TEMPLATES.find((t) => t.id === id)
