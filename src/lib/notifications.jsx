/* Notification center — a tiny persisted store usable from anywhere
   (components, API layer, error handlers), not just React.

   notify({ title, body, tone, href, toast, system })
   const { items, unread, markRead, markAllRead, remove, clear } = useNotifications()
*/
import { useSyncExternalStore } from 'react'
import { toast as sonner } from 'sonner'
import APP from '../app.json'

const KEY = `${APP.id}.notifications`
const MAX = 50
const now = Date.now()
const SEED = [
  { id: 'n1', title: 'Storage warning', body: '/mnt/red-drive reached 87% on Tritium', tone: 'warning', href: '/app/tritium', time: now - 6 * 6e4, read: false, source: 'Tritium' },
  { id: 'n2', title: 'Release promoted', body: 'QuantumHub-v2.4-stable is live', tone: 'success', time: now - 2 * 36e5, read: false, source: 'Releases' },
  { id: 'n3', title: 'Hive embedder restarted', body: '128 queued memories imported', tone: 'info', href: '/app/memory', time: now - 3 * 36e5, read: true, source: 'Memory' }
]

let items = (() => {
  try { const raw = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(raw) ? raw : SEED } catch { return SEED }
})()
const subs = new Set()
let snap = { items, unread: items.filter((n) => !n.read).length }
const emit = () => {
  snap = { items, unread: items.filter((n) => !n.read).length }
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* quota */ }
  subs.forEach((f) => f())
}
const set = (fn) => { items = fn(items).slice(0, MAX); emit() }

const TOAST = { success: sonner.success, warning: sonner.warning, danger: sonner.error, error: sonner.error, info: sonner }

/** Push a notification. Returns its id. */
export function notify({ title, body, tone = 'info', href, source, toast = true, system = false, dedupeKey }) {
  if (dedupeKey && items.some((n) => n.dedupeKey === dedupeKey && Date.now() - n.time < 60e3)) return null
  const id = Math.random().toString(36).slice(2, 10)
  set((list) => [{ id, title, body, tone, href, source, dedupeKey, time: Date.now(), read: false }, ...list])
  if (toast) (TOAST[tone] || sonner)(title, { description: body })
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && (system || document.hidden)) {
    try { new Notification(title, { body, icon: '/icons/icon-192.png', tag: id }) } catch { /* some platforms need a SW */ }
  }
  return id
}

export const markRead = (id) => set((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)))
export const markAllRead = () => set((l) => l.map((n) => ({ ...n, read: true })))
export const remove = (id) => set((l) => l.filter((n) => n.id !== id))
export const clear = () => set(() => [])

/** Ask the OS for permission to show system notifications (PWA). */
export async function requestSystemPermission() {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission !== 'default') return Notification.permission
  return Notification.requestPermission()
}
export const systemPermission = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)

export function useNotifications() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => snap)
  return { ...s, notify, markRead, markAllRead, remove, clear }
}
