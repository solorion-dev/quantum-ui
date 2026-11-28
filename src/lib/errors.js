/* Central error reporting. Swap `transport` for Sentry, a Quantum Hub
   endpoint, or anything else — every boundary and global handler routes here. */
import { notify } from './notifications'
import { BUILD } from './version'

const log = []
export const errorLog = () => [...log]

/** Replace to ship errors somewhere (e.g. fetch('/hub/errors', …)). */
export let transport = (entry) => { if (import.meta.env.DEV) console.error('[reportError]', entry.message, entry) }
export const setErrorTransport = (fn) => { transport = fn }

export function reportError(error, { source = 'app', componentStack, silent = false } = {}) {
  const message = error?.message || String(error)
  const entry = { message, source, stack: error?.stack, componentStack, time: Date.now(), url: location.pathname, version: BUILD.version, build: BUILD.build }
  log.unshift(entry); log.length = Math.min(log.length, 100)
  try { transport(entry) } catch { /* never throw from the reporter */ }
  if (!silent) notify({ title: 'Something went wrong', body: message, tone: 'danger', source, dedupeKey: message, toast: source !== 'render' })
  return entry
}

const IGNORE = [/ResizeObserver loop/, /Failed to fetch dynamically imported module/, /AbortError/]

/** Install window-level handlers once at startup. */
export function installGlobalErrorHandlers() {
  if (typeof window === 'undefined' || window.__errorsInstalled) return
  window.__errorsInstalled = true
  window.addEventListener('error', (e) => {
    if (!e.error || IGNORE.some((r) => r.test(e.message))) return
    reportError(e.error, { source: 'window' })
  })
  window.addEventListener('unhandledrejection', (e) => {
    const msg = e.reason?.message || String(e.reason)
    if (IGNORE.some((r) => r.test(msg)) || e.reason?.name === 'AbortError') return
    reportError(e.reason, { source: 'promise' })
  })
}
