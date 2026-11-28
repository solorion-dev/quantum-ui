import { Globe, LogIn, FileQuestion, Component, Settings, Palette } from 'lucide-react'
import { MODULES, NAV_SECTIONS, FEATURES, BOTTOM_NAV } from '../app.config'

const toItem = (m) => ({ to: m.path, label: m.label, labelKey: m.labelKey, icon: m.icon, end: m.end, badge: m.badge, permission: m.permission, id: m.id })

/** Sidebar sections built from app.config MODULES. */
export const NAV = NAV_SECTIONS.map((s) => ({
  ...s,
  items: MODULES.filter((m) => m.section === s.id && (!m.feature || FEATURES[m.feature])).map(toItem)
})).filter((s) => s.items.length)

/** Flat list of every module that appears in navigation (command palette, etc.). */
export const WORKSPACE_NAV = NAV.flatMap((s) => s.items)

export const PAGES_NAV = [
  ...(FEATURES.website ? [{ to: '/', label: 'Website', labelKey: 'nav.website', icon: Globe }] : []),
  { to: '/signin', label: 'Sign in', labelKey: 'nav.signin', icon: LogIn },
  { to: '/404-demo', label: 'Not found', labelKey: 'nav.notfound', icon: FileQuestion }
]

export const KIT_NAV = { to: '/kit', label: 'Components', labelKey: 'nav.components', icon: Component }
export const SETTINGS_NAV = { to: '/settings', label: 'Settings', labelKey: 'nav.settings', icon: Settings }
export const THEME_NAV = { to: '/settings?tab=appearance', label: 'Theme', icon: Palette }

/** Bottom tab bar destinations (app.config BOTTOM_NAV), resolved to nav items. */
export const BOTTOM_NAV_ITEMS = (BOTTOM_NAV || [])
  .map((id) => MODULES.find((m) => m.id === id))
  .filter((m) => m && (!m.feature || FEATURES[m.feature]))
  .slice(0, 4)
  .map(toItem)
