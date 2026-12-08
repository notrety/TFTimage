import { create } from 'zustand'
import { emptyDoc, useEditorStore, type Doc } from './editorStore.ts'
import { useViewStore } from './viewStore.ts'
import { PROJECT_FILE_FORMAT, PROJECT_FILE_VERSION, type ProjectFile, type ProjectKind, type ProjectMeta } from '../types/project.ts'
import * as storage from '../lib/projectStorage.ts'
import { sanitizeDoc } from '../lib/docValidation.ts'
import { downloadBlob, safeFileName } from '../lib/download.ts'

export type SaveStatus = 'saved' | 'pending' | 'error'

interface ProjectState {
  /** Projects and templates, newest first. */
  items: ProjectMeta[]
  currentId: string | null
  status: SaveStatus
  error: string | null

  /** Reads storage and opens the last project (creating one on first run). Call once at startup. */
  init: () => void
  /** Writes the open project now (autosave calls this after a short pause). */
  saveNow: () => void
  newProject: (fromTemplateId?: string) => void
  open: (id: string) => void
  rename: (id: string, name: string) => void
  duplicate: (id: string) => void
  remove: (id: string) => void
  saveAsTemplate: (name: string) => void
  exportCurrent: () => void
  /** Imports a .json project file as a new project and opens it. Returns a message for the user. */
  importFile: (file: File) => Promise<string>
}

const AUTOSAVE_DELAY_MS = 400
const now = () => Date.now()
const currentDoc = (): Doc => {
  const { objects, artboard } = useEditorStore.getState()
  return { objects, artboard }
}
const byUpdated = (a: ProjectMeta, b: ProjectMeta) => b.updatedAt - a.updatedAt

/** "Untitled 3": the first unused number for that base name. */
function uniqueName(items: ProjectMeta[], base: string) {
  const names = new Set(items.map((i) => i.name))
  if (!names.has(base)) return base
  for (let n = 2; ; n++) if (!names.has(`${base} ${n}`)) return `${base} ${n}`
}

// Loading a document replaces the editor state, which would look like an edit to autosave.
let loading = false
let timer: ReturnType<typeof setTimeout> | undefined

export const useProjectStore = create<ProjectState>()((set, get) => {
  /** Saves index changes, reporting storage errors (e.g. full) instead of throwing. */
  const persist = (fn: () => void) => {
    try {
      fn()
      return true
    } catch (err) {
      set({ status: 'error', error: err instanceof Error ? err.message : String(err) })
      return false
    }
  }

  const setItems = (items: ProjectMeta[]) => {
    const sorted = [...items].sort(byUpdated)
    if (persist(() => storage.writeIndex(sorted))) set({ items: sorted })
  }

  const loadIntoEditor = (id: string, doc: Doc) => {
    loading = true
    useEditorStore.getState().loadDoc(doc)
    loading = false
    persist(() => storage.writeCurrentId(id))
    set({ currentId: id, status: 'saved', error: null })
    useViewStore.getState().fitToScreen()
  }

  /** Creates a stored entry and returns its meta. */
  const createEntry = (name: string, kind: ProjectKind, doc: Doc): ProjectMeta | null => {
    const meta: ProjectMeta = { id: crypto.randomUUID(), name, kind, createdAt: now(), updatedAt: now() }
    if (!persist(() => storage.writeDoc(meta.id, doc))) return null
    setItems([meta, ...get().items])
    return meta
  }

  return {
    items: [],
    currentId: null,
    status: 'saved',
    error: null,

    init: () => {
      const items = storage.readIndex().sort(byUpdated)
      set({ items })
      const projects = items.filter((i) => i.kind === 'project')
      const lastId = storage.readCurrentId()
      const target = projects.find((p) => p.id === lastId) ?? projects[0]
      const doc = target && storage.readDoc(target.id)
      if (target && doc) loadIntoEditor(target.id, doc)
      else get().newProject()

      // Autosave: write shortly after the document changes (not selection or history moves).
      useEditorStore.subscribe((s, prev) => {
        if (loading || (s.objects === prev.objects && s.artboard === prev.artboard)) return
        set({ status: 'pending' })
        clearTimeout(timer)
        timer = setTimeout(() => get().saveNow(), AUTOSAVE_DELAY_MS)
      })
      // Don't lose the last edits when the tab closes.
      window.addEventListener('pagehide', () => get().saveNow())
    },

    saveNow: () => {
      clearTimeout(timer)
      const { currentId, items } = get()
      if (!currentId) return
      if (!persist(() => storage.writeDoc(currentId, currentDoc()))) return
      setItems(items.map((i) => (i.id === currentId ? { ...i, updatedAt: now() } : i)))
      set({ status: 'saved', error: null })
    },

    newProject: (fromTemplateId) => {
      get().saveNow()
      const template = fromTemplateId ? get().items.find((i) => i.id === fromTemplateId) : undefined
      const doc = (template && storage.readDoc(template.id)) || emptyDoc()
      const meta = createEntry(uniqueName(get().items, template ? template.name : 'Untitled'), 'project', doc)
      if (meta) loadIntoEditor(meta.id, doc)
    },

    open: (id) => {
      if (id === get().currentId) return
      get().saveNow()
      const doc = storage.readDoc(id)
      if (doc) loadIntoEditor(id, doc)
      else set({ status: 'error', error: 'That project could not be read.' })
    },

    rename: (id, name) => {
      const trimmed = name.trim()
      if (!trimmed) return
      setItems(get().items.map((i) => (i.id === id ? { ...i, name: trimmed, updatedAt: now() } : i)))
    },

    duplicate: (id) => {
      if (id === get().currentId) get().saveNow()
      const source = get().items.find((i) => i.id === id)
      const doc = source && storage.readDoc(id)
      if (source && doc) createEntry(uniqueName(get().items, `${source.name} copy`), source.kind, doc)
    },

    remove: (id) => {
      storage.removeDoc(id)
      setItems(get().items.filter((i) => i.id !== id))
      if (id !== get().currentId) return
      // The open project was deleted: open the most recent other one, or start fresh.
      set({ currentId: null })
      const next = get().items.find((i) => i.kind === 'project')
      const doc = next && storage.readDoc(next.id)
      if (next && doc) loadIntoEditor(next.id, doc)
      else get().newProject()
    },

    saveAsTemplate: (name) => {
      get().saveNow()
      createEntry(uniqueName(get().items, name.trim() || 'Template'), 'template', currentDoc())
    },

    exportCurrent: () => {
      get().saveNow()
      const meta = get().items.find((i) => i.id === get().currentId)
      const file: ProjectFile = {
        format: PROJECT_FILE_FORMAT,
        version: PROJECT_FILE_VERSION,
        name: meta?.name ?? 'Untitled',
        exportedAt: new Date().toISOString(),
        doc: currentDoc(),
      }
      downloadBlob(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }), `${safeFileName(file.name)}.json`)
    },

    importFile: async (file) => {
      let raw: unknown
      try {
        raw = JSON.parse(await file.text())
      } catch {
        return `"${file.name}" isn't a valid JSON file.`
      }
      const record = (raw ?? {}) as Partial<ProjectFile>
      if (record.format !== undefined && record.format !== PROJECT_FILE_FORMAT) return `"${file.name}" isn't a TFT Graphics project.`
      if (typeof record.version === 'number' && record.version > PROJECT_FILE_VERSION)
        return `"${file.name}" was made by a newer version of this editor.`
      // Accept a full project file, or a bare { artboard, objects } document.
      const result = sanitizeDoc(record.doc ?? raw)
      if (!result) return `"${file.name}" doesn't contain a project.`
      get().saveNow()
      const baseName = typeof record.name === 'string' && record.name.trim() ? record.name.trim() : file.name.replace(/\.json$/i, '')
      const meta = createEntry(uniqueName(get().items, baseName), 'project', result.doc)
      if (!meta) return 'Could not save the imported project (storage may be full).'
      loadIntoEditor(meta.id, result.doc)
      return result.dropped
        ? `Imported "${meta.name}". ${result.dropped} object(s) were skipped because they were invalid or used images from another site.`
        : `Imported "${meta.name}".`
    },
  }
})
