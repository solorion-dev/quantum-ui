import {
  LayoutDashboard, MessagesSquare, Boxes, Bot, BrainCircuit, KanbanSquare, Server, Globe, LogIn, FileQuestion,
  Component, Settings, Palette
} from 'lucide-react'

export const WORKSPACE_NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/chat', label: 'Chat', icon: MessagesSquare, badge: 'AI' },
  { to: '/app/models', label: 'Models', icon: Boxes },
  { to: '/app/agents', label: 'Agents', icon: Bot },
  { to: '/app/memory', label: 'Memory', icon: BrainCircuit },
  { to: '/app/tasks', label: 'Tasks', icon: KanbanSquare },
  { to: '/app/tritium', label: 'Tritium', icon: Server }
]

export const PAGES_NAV = [
  { to: '/', label: 'Website', icon: Globe },
  { to: '/signin', label: 'Sign in', icon: LogIn },
  { to: '/404-demo', label: 'Not found', icon: FileQuestion }
]

export const KIT_NAV = { to: '/kit', label: 'Components', icon: Component }
export const SETTINGS_NAV = { to: '/settings', label: 'Settings', icon: Settings }
export const THEME_NAV = { to: '/settings?tab=appearance', label: 'Theme', icon: Palette }
