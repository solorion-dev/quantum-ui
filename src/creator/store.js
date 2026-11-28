/* Creator projects persisted in localStorage (one page per project). */
import APP from '../app.json'
import { uid } from './tree.js'

const KEY = `${APP.id}.creator.projects`
const CUR = `${APP.id}.creator.current`

export function loadProjects() {
  try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : [] } catch { return [] }
}
export function saveProjects(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch (e) { console.warn('Creator: could not save projects', e) }
}
export const getProject = (id) => loadProjects().find((p) => p.id === id)
export const currentProjectId = () => localStorage.getItem(CUR)
export const setCurrentProjectId = (id) => localStorage.setItem(CUR, id)
export const makeProject = (doc) => ({ id: uid(), name: doc.name, updatedAt: Date.now(), doc })

/** Bundle for `npm run create-app -- --pages <file>`. */
export function exportBundle(projects, brand) {
  return { kind: 'quantum-creator-bundle', version: 1, brand, exportedAt: new Date().toISOString(), pages: projects.map((p) => ({ name: p.name, doc: p.doc })) }
}
