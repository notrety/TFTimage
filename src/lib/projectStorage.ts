import type { Doc } from '../store/editorStore.ts'
import type { ProjectMeta } from '../types/project.ts'
import { sanitizeDoc } from './docValidation.ts'

/*
 * localStorage layout (all keys prefixed, so other apps on the origin aren't touched):
 *   tft-graphics:index    ProjectMeta[] for projects and templates
 *   tft-graphics:current  id of the open project
 *   tft-graphics:doc:<id> the document ({ artboard, objects })
 * Writes can throw (e.g. storage full); callers report that to the user.
 */
const PREFIX = 'tft-graphics:'
const INDEX_KEY = `${PREFIX}index`
const CURRENT_KEY = `${PREFIX}current`
const docKey = (id: string) => `${PREFIX}doc:${id}`

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

export function readIndex(): ProjectMeta[] {
  const raw = readJson(INDEX_KEY)
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (m): m is ProjectMeta =>
      typeof m?.id === 'string' && typeof m?.name === 'string' && (m.kind === 'project' || m.kind === 'template'),
  )
}

export const writeIndex = (index: ProjectMeta[]) => localStorage.setItem(INDEX_KEY, JSON.stringify(index))

export function readDoc(id: string): Doc | null {
  return sanitizeDoc(readJson(docKey(id)))?.doc ?? null
}

export const writeDoc = (id: string, doc: Doc) => localStorage.setItem(docKey(id), JSON.stringify(doc))
export const removeDoc = (id: string) => localStorage.removeItem(docKey(id))

export const readCurrentId = () => localStorage.getItem(CURRENT_KEY)
export const writeCurrentId = (id: string) => localStorage.setItem(CURRENT_KEY, id)
