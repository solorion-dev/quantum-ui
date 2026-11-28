/* PWA state: install prompt, update-available, online/offline. */
import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

const state = { canInstall: false, needRefresh: false, offlineReady: false, swActive: false, offline: typeof navigator !== 'undefined' ? !navigator.onLine : false }
let deferredPrompt = null
let updateSW = null
let registration = null
const subs = new Set()
let snapshot = { ...state }
const emit = () => { snapshot = { ...state }; subs.forEach((f) => f()) }

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    state.canInstall = true
    emit()
  })
  window.addEventListener('appinstalled', () => { state.canInstall = false; deferredPrompt = null; emit() })
  window.addEventListener('online', () => { state.offline = false; emit() })
  window.addEventListener('offline', () => { state.offline = true; emit() })
  try {
    updateSW = registerSW({
      immediate: true,
      onNeedRefresh() { state.needRefresh = true; emit() },
      onOfflineReady() { state.offlineReady = true; emit() },
      onRegisteredSW(_url, reg) { registration = reg || null; state.swActive = !!reg; emit() }
    })
  } catch { /* SW unsupported */ }
}

const actions = {
  install: async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    deferredPrompt = null
    state.canInstall = false
    emit()
  },
  update: () => updateSW?.(true),
  /** Ask the service worker to look for a new build now. Resolves true if one is waiting. */
  checkSW: async () => {
    if (!registration) return false
    try { await registration.update() } catch { return false }
    return !!registration.waiting || state.needRefresh
  },
  dismiss: () => { state.needRefresh = false; emit() }
}

export function usePwa() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => snapshot, () => snapshot)
  return { ...s, ...actions }
}
