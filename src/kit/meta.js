/* Metadata for every component page in the kit. Demos live in ./demos/*. */

export const LIBS = {
  radix: { name: 'Radix UI', license: 'MIT', url: 'https://www.radix-ui.com' },
  native: { name: 'Quantum (hand-built)', license: 'MIT', url: '' },
  lucide: { name: 'Lucide', license: 'ISC', url: 'https://lucide.dev' },
  sonner: { name: 'Sonner', license: 'MIT', url: 'https://sonner.emilkowal.ski' },
  vaul: { name: 'Vaul', license: 'MIT', url: 'https://vaul.emilkowal.ski' },
  cmdk: { name: 'cmdk', license: 'MIT', url: 'https://cmdk.paco.me' },
  dayPicker: { name: 'React DayPicker', license: 'MIT', url: 'https://daypicker.dev' },
  tanstack: { name: 'TanStack Table', license: 'MIT', url: 'https://tanstack.com/table' },
  recharts: { name: 'Recharts', license: 'MIT', url: 'https://recharts.org' },
  otp: { name: 'input-otp', license: 'MIT', url: 'https://input-otp.rodz.dev' },
  embla: { name: 'Embla Carousel', license: 'MIT', url: 'https://www.embla-carousel.com' },
  panels: { name: 'react-resizable-panels', license: 'MIT', url: 'https://github.com/bvaughn/react-resizable-panels' },
  fontsource: { name: 'Fontsource', license: 'OFL / MIT', url: 'https://fontsource.org' },
  markdown: { name: 'react-markdown', license: 'MIT', url: 'https://github.com/remarkjs/react-markdown' },
  dnd: { name: 'dnd kit', license: 'MIT', url: 'https://dndkit.com' },
  rhf: { name: 'React Hook Form + Zod', license: 'MIT', url: 'https://react-hook-form.com' },
  query: { name: 'TanStack Query', license: 'MIT', url: 'https://tanstack.com/query' },
  intl: { name: 'Intl (platform)', license: 'Built-in', url: 'https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl' }
}

export const CATEGORIES = [
  { id: 'foundations', label: 'Foundations' },
  { id: 'actions', label: 'Actions' },
  { id: 'forms', label: 'Forms & inputs' },
  { id: 'display', label: 'Data display' },
  { id: 'feedback', label: 'Feedback & overlays' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'layout', label: 'Layout' },
  { id: 'system', label: 'App infrastructure' },
  { id: 'motion', label: 'Motion' }
]

export const COMPONENTS = [
  // Foundations
  { slug: 'colors', name: 'Color', cat: 'foundations', lib: 'native', desc: 'The monochrome neutral scale, accent and status tokens. Every value is a CSS variable driven by Settings.' },
  { slug: 'typography', name: 'Typography', cat: 'foundations', lib: 'fontsource', desc: 'Type scale, families and text styles. Fonts are self-hosted so they work offline in the PWA.' },
  { slug: 'icons', name: 'Iconography', cat: 'foundations', lib: 'lucide', desc: '1,500+ consistent stroke icons. Searchable gallery with size and stroke controls.' },
  { slug: 'spacing', name: 'Spacing & radius', cat: 'foundations', lib: 'native', desc: 'A 4-px base grid scaled by density, plus the corner-radius scale.' },
  { slug: 'elevation', name: 'Elevation', cat: 'foundations', lib: 'native', desc: 'Surfaces, borders and shadows — from flat to floating.' },
  { slug: 'brand', name: 'Brand', cat: 'foundations', lib: 'native', desc: 'The Solorion Horizon Disc mark, wordmark and lockups, plus the Quantum / Tritium naming system.' },
  // Actions
  { slug: 'button', name: 'Button', cat: 'actions', lib: 'native', desc: 'Primary, secondary, outline, ghost, link and destructive buttons in three sizes, with icon and loading states.' },
  { slug: 'toggle', name: 'Toggle & segmented', cat: 'actions', lib: 'radix', desc: 'Two-state toggles and single / multi-select toggle groups.' },
  // Forms
  { slug: 'input', name: 'Input & textarea', cat: 'forms', lib: 'native', desc: 'Text fields with labels, hints, icons, add-ons, validation and disabled states.' },
  { slug: 'select', name: 'Select', cat: 'forms', lib: 'radix', desc: 'Accessible listbox select with groups, icons and keyboard navigation.' },
  { slug: 'combobox', name: 'Combobox', cat: 'forms', lib: 'cmdk', desc: 'Searchable select built from a popover and a command list.' },
  { slug: 'checkbox', name: 'Checkbox', cat: 'forms', lib: 'radix', desc: 'Checkboxes with labels, descriptions and an indeterminate state.' },
  { slug: 'radio', name: 'Radio group', cat: 'forms', lib: 'radix', desc: 'Single choice from a small set, vertical or horizontal, plus a card style.' },
  { slug: 'switch', name: 'Switch', cat: 'forms', lib: 'radix', desc: 'Instant on/off settings with label and description.' },
  { slug: 'slider', name: 'Slider', cat: 'forms', lib: 'radix', desc: 'Single value and range sliders — used for model temperature, context and more.' },
  { slug: 'otp', name: 'One-time code', cat: 'forms', lib: 'otp', desc: 'Segmented verification-code input with paste support.' },
  { slug: 'date-picker', name: 'Date picker', cat: 'forms', lib: 'dayPicker', desc: 'Calendar, single date and range pickers.' },
  { slug: 'file-upload', name: 'File upload', cat: 'forms', lib: 'native', desc: 'Drag-and-drop dropzone with a file list — e.g. for feeding documents into The Hive.' },
  { slug: 'form', name: 'Form pattern', cat: 'forms', lib: 'native', desc: 'A complete validated form composed from the kit: register a new agent.' },
  // Display
  { slug: 'card', name: 'Card', cat: 'display', lib: 'native', desc: 'The primary container: header, body, footer; flat, subtle and interactive variants.' },
  { slug: 'badge', name: 'Badge', cat: 'display', lib: 'native', desc: 'Compact status and metadata labels.' },
  { slug: 'avatar', name: 'Avatar', cat: 'display', lib: 'radix', desc: 'Images with initials fallback, presence indicator and stacks.' },
  { slug: 'table', name: 'Data table', cat: 'display', lib: 'tanstack', desc: 'Sortable, filterable, paginated table with row selection.' },
  { slug: 'list', name: 'Description list', cat: 'display', lib: 'native', desc: 'Key/value pairs for specs and details.' },
  { slug: 'stat', name: 'Stat', cat: 'display', lib: 'native', desc: 'KPI tiles with deltas and sparklines.' },
  { slug: 'chart', name: 'Charts', cat: 'display', lib: 'recharts', desc: 'Area, line, bar and radial charts themed in monochrome.' },
  { slug: 'timeline', name: 'Timeline', cat: 'display', lib: 'native', desc: 'Chronological activity feed.' },
  { slug: 'code', name: 'Code & kbd', cat: 'display', lib: 'native', desc: 'Code blocks with copy, inline code and keyboard keys.' },
  { slug: 'progress', name: 'Progress & meters', cat: 'display', lib: 'radix', desc: 'Linear progress, ring meters and threshold-aware usage bars.' },
  { slug: 'skeleton', name: 'Skeleton & loaders', cat: 'display', lib: 'native', desc: 'Placeholder shimmer, spinners and typing dots.' },
  { slug: 'empty', name: 'Empty state', cat: 'display', lib: 'native', desc: 'What to show when there is nothing to show.' },
  // Feedback & overlays
  { slug: 'alert', name: 'Alert', cat: 'feedback', lib: 'native', desc: 'Inline contextual messages: info, success, warning, danger, inverse.' },
  { slug: 'toast', name: 'Toast', cat: 'feedback', lib: 'sonner', desc: 'Transient notifications with actions and promise states.' },
  { slug: 'dialog', name: 'Dialog', cat: 'feedback', lib: 'radix', desc: 'Modal windows for focused tasks.' },
  { slug: 'alert-dialog', name: 'Alert dialog', cat: 'feedback', lib: 'radix', desc: 'Interrupting confirmation for destructive or important actions.' },
  { slug: 'sheet', name: 'Sheet', cat: 'feedback', lib: 'radix', desc: 'Side panels that slide in from the edge.' },
  { slug: 'drawer', name: 'Drawer', cat: 'feedback', lib: 'vaul', desc: 'Draggable bottom sheet — ideal on mobile.' },
  { slug: 'popover', name: 'Popover', cat: 'feedback', lib: 'radix', desc: 'Rich floating content anchored to a trigger.' },
  { slug: 'tooltip', name: 'Tooltip', cat: 'feedback', lib: 'radix', desc: 'Short hints on hover and focus, with optional shortcut.' },
  { slug: 'hover-card', name: 'Hover card', cat: 'feedback', lib: 'radix', desc: 'Preview content on hover — e.g. agent profiles.' },
  // Navigation
  { slug: 'tabs', name: 'Tabs', cat: 'navigation', lib: 'radix', desc: 'Underline and pill tabs for switching views.' },
  { slug: 'accordion', name: 'Accordion', cat: 'navigation', lib: 'radix', desc: 'Collapsible sections, single or multiple open.' },
  { slug: 'breadcrumb', name: 'Breadcrumb', cat: 'navigation', lib: 'native', desc: 'Show where you are in the hierarchy.' },
  { slug: 'pagination', name: 'Pagination', cat: 'navigation', lib: 'native', desc: 'Move through pages of results.' },
  { slug: 'stepper', name: 'Stepper', cat: 'navigation', lib: 'native', desc: 'Multi-step flows like onboarding a model.' },
  { slug: 'dropdown', name: 'Dropdown menu', cat: 'navigation', lib: 'radix', desc: 'Action menus with icons, shortcuts, checkboxes, radios and submenus.' },
  { slug: 'context-menu', name: 'Context menu', cat: 'navigation', lib: 'radix', desc: 'Right-click menus.' },
  { slug: 'command', name: 'Command palette', cat: 'navigation', lib: 'cmdk', desc: 'Fast keyboard-driven search and actions (⌘K anywhere).' },
  { slug: 'bottom-nav', name: 'Bottom navigation', cat: 'navigation', lib: 'native', desc: 'Mobile tab bar with a sliding indicator, badges, label modes, a floating style and hide-on-scroll.' },
  { slug: 'sidebar', name: 'App navigation', cat: 'navigation', lib: 'native', desc: 'The sidebar + top bar shell used across this app, shown in miniature.' },
  // Layout
  { slug: 'resizable', name: 'Resizable panels', cat: 'layout', lib: 'panels', desc: 'Drag-to-resize split layouts.' },
  { slug: 'scroll-area', name: 'Scroll area', cat: 'layout', lib: 'radix', desc: 'Custom-styled cross-browser scroll containers.' },
  { slug: 'carousel', name: 'Carousel', cat: 'layout', lib: 'embla', desc: 'Swipeable slides with dots and arrows.' },
  { slug: 'separator', name: 'Separator', cat: 'layout', lib: 'radix', desc: 'Horizontal, vertical and labelled dividers.' },
  // App infrastructure
  { slug: 'validation', name: 'Validated forms', cat: 'system', lib: 'rhf', desc: 'Zod schemas bound to kit controls with useZodForm, FormField and server-side field errors.' },
  { slug: 'data', name: 'Data fetching', cat: 'system', lib: 'query', desc: 'Cached, deduplicated queries and an API client with retries — with a chaos panel to simulate latency and failures.' },
  { slug: 'notifications', name: 'Notifications', cat: 'system', lib: 'native', desc: 'One notify() call for toasts, the persisted bell inbox and optional OS notifications.' },
  { slug: 'i18n', name: 'Internationalization', cat: 'system', lib: 'intl', desc: 'Translations with plural rules plus locale-aware number, date, relative-time and byte formatting.' },
  { slug: 'access', name: 'Auth & permissions', cat: 'system', lib: 'native', desc: 'Sessions, roles, the <Can> guard and route-level permissions driven by app.config.js.' },
  { slug: 'errors', name: 'Error boundaries', cat: 'system', lib: 'native', desc: 'Contain crashes to a widget, report them centrally, recover with resetKeys.' },
  { slug: 'version', name: 'App version', cat: 'system', lib: 'native', desc: '<AppVersion/>: the automatic vYYYY.MM.DD.N-CHANNEL display. Versions are stamped on every git commit; build HHMM-hash is added at build time.' },
  // Motion
  { slug: 'motion-presets', name: 'Animation presets', cat: 'motion', lib: 'native', desc: '130+ CSS animation presets (enter, exit, attention, loop) as qm-* classes. Searchable, with live timing controls and generated code.' },
  { slug: 'motion-tokens', name: 'Timing & springs', cat: 'motion', lib: 'native', desc: 'Duration and easing tokens, plus a spring designer that compiles physics to a CSS linear() easing.' },
  { slug: 'motion-scroll', name: 'Scroll & reveal', cat: 'motion', lib: 'native', desc: '<Reveal>, <Stagger>, <Parallax> and <ScrollProgress>. Aware of the app shell scroll container.' },
  { slug: 'motion-presence', name: 'Presence & lists', cat: 'motion', lib: 'native', desc: '<Presence> for enter and exit, <Swap> cross-fades, <Collapse> to auto height and <AnimatedList> with FLIP reordering.' },
  { slug: 'motion-text', name: 'Text animation', cat: 'motion', lib: 'native', desc: '<TextReveal> by word, character or line, <Typewriter>, <ScrambleText> and CSS text effects.' },
  { slug: 'motion-numbers', name: 'Numbers', cat: 'motion', lib: 'native', desc: '<AnimatedNumber>, odometer-style <RollingNumber> and <FlashOnChange> for live values.' },
  { slug: 'motion-interaction', name: 'Interaction', cat: 'motion', lib: 'native', desc: 'Hover and press utilities, feedback (shake, pop, burst), ripple and pointer effects: magnetic, tilt, spotlight.' },
  { slug: 'motion-effects', name: 'Effects', cat: 'motion', lib: 'native', desc: 'Border beam, sheen, marquee and SVG stroke drawing for any icon.' },
  { slug: 'motion-loaders', name: 'Loaders & status', cat: 'motion', lib: 'native', desc: '18 loaders, an animated status icon and skeleton-to-content cross-fades. Loaders keep moving when motion is off.' },
  { slug: 'motion-transitions', name: 'Transitions', cat: 'motion', lib: 'native', desc: 'Route transitions, the theme circle reveal and the motion built into every component.' }
]

export const componentBySlug = (slug) => COMPONENTS.find((c) => c.slug === slug)
