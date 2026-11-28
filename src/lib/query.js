/* ------------------------------------------------------------------ */
/*  Data hooks — TanStack Query (MIT) on top of lib/api.js.             */
/*                                                                     */
/*  Every hook works in two modes:                                      */
/*   • demo   → resolves mock data from lib/quantum.js after a delay    */
/*   • live   → calls your Quantum server (OpenAI-compatible + Hub)     */
/*                                                                     */
/*  Add a resource: write a key, a `fetcher(api)` and a demo fallback,  */
/*  then wrap it in useQuery / useMutation like the examples below.     */
/* ------------------------------------------------------------------ */
import { useMemo } from 'react'
import { QueryClient, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createApiClient } from './api'
import { useSettings } from './settings'
import { useAuth } from './auth'
import { notify } from './notifications'
import { MODELS, SERVICES, TASKS } from './quantum'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, gcTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: false },
    mutations: {
      onError: (err) => notify({ title: 'Action failed', body: err.message, tone: 'danger', dedupeKey: err.message })
    }
  }
})

export const keys = {
  models: ['models'],
  services: ['services'],
  tasks: ['tasks'],
  task: (id) => ['tasks', id]
}

/* ---- demo-mode simulation (latency + optional failures) ---- */
const chaos = { latency: 650, failRate: 0 }
export const setDemoChaos = (patch) => Object.assign(chaos, patch)
export const getDemoChaos = () => ({ ...chaos })
let demoTasks = TASKS.map((t) => ({ ...t }))
async function demo(fn) {
  await new Promise((r) => setTimeout(r, chaos.latency * (0.6 + Math.random() * 0.8)))
  if (Math.random() < chaos.failRate) throw new Error('Simulated network failure (demo chaos)')
  return structuredClone(fn())
}

/** API client wired to Settings → Server and the signed-in session. */
export function useApi() {
  const { settings } = useSettings()
  const { token } = useAuth()
  const { baseUrl, apiKey } = settings.server
  return useMemo(() => createApiClient({ baseUrl, getToken: () => apiKey || token }), [baseUrl, apiKey, token])
}
const useDemo = () => useSettings().settings.server.demoMode

/* ---- resources ---- */
export function useModels(options) {
  const api = useApi(), isDemo = useDemo()
  return useQuery({
    queryKey: [...keys.models, isDemo ? 'demo' : 'live'],
    queryFn: ({ signal }) => isDemo
      ? demo(() => MODELS)
      : api.get('/models', { signal }).then((r) => (r.data || []).map((m) => ({ id: m.id, name: m.id, family: m.owned_by || '—', loaded: true }))),
    ...options
  })
}

export function useServices(options) {
  const api = useApi(), isDemo = useDemo()
  return useQuery({
    queryKey: [...keys.services, isDemo ? 'demo' : 'live'],
    queryFn: ({ signal }) => isDemo
      ? demo(() => SERVICES.map((s) => ({ ...s, latency: Math.max(4, Math.round(s.latency * (0.7 + Math.random() * 0.6))) })))
      : api.get('/hub/services', { signal }),
    ...options
  })
}

export function useTasks(options) {
  const api = useApi(), isDemo = useDemo()
  return useQuery({
    queryKey: keys.tasks,
    queryFn: ({ signal }) => (isDemo ? demo(() => demoTasks) : api.get('/hub/tasks', { signal })),
    ...options
  })
}

/** Optimistic update with rollback — the pattern to copy for any mutation. */
export function useUpdateTask() {
  const api = useApi(), isDemo = useDemo()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }) => isDemo
      ? demo(() => { demoTasks = demoTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)); return demoTasks.find((t) => t.id === id) })
      : api.patch(`/hub/tasks/${id}`, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: keys.tasks })
      const prev = qc.getQueryData(keys.tasks)
      qc.setQueryData(keys.tasks, (list = []) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)))
      return { prev }
    },
    onError: (err, _v, ctx) => { if (ctx?.prev) qc.setQueryData(keys.tasks, ctx.prev) },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.tasks })
  })
}
