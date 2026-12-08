import { create } from 'zustand'
import type { Artboard, CanvasObject, Geometry } from '../types/canvas.ts'
import { DEFAULT_BACKGROUND, DEFAULT_PRESET } from '../lib/artboard.ts'

export interface GeometryPatch {
  id: string
  changes: Partial<Geometry>
}

/** The undoable part of the state. Snapshots share unchanged objects, so they're cheap. */
export interface Doc {
  objects: CanvasObject[]
  artboard: Artboard
}

/**
 * How a change is recorded in undo history.
 * - `record: false`: not undoable on its own (e.g. text height re-measured after a font loads).
 * - `coalesce`: repeated changes with the same key within a short time become one undo step
 *   (dragging a color picker, holding an arrow key).
 */
export interface RecordOptions {
  record?: boolean
  coalesce?: string
}

export type ReorderMode = 'front' | 'forward' | 'backward' | 'back'

interface EditorState extends Doc {
  selectedIds: string[]
  /** Text object currently being edited inline, if any. */
  editingId: string | null
  past: Doc[]
  future: Doc[]

  setArtboardSize: (width: number, height: number) => void
  setBackground: (color: string) => void
  /** Adds objects on top of the stack and selects them. */
  addObjects: (objects: CanvasObject[]) => void
  addObject: (object: CanvasObject) => void
  updateGeometry: (patches: GeometryPatch[], options?: RecordOptions) => void
  /** Replaces objects with the updater's result (for type-specific prop edits, lock, hide...). */
  updateObjects: (ids: string[], updater: (object: CanvasObject) => CanvasObject, options?: RecordOptions) => void
  updateObject: (id: string, updater: (object: CanvasObject) => CanvasObject, options?: RecordOptions) => void
  removeObjects: (ids: string[]) => void
  /** Changes stacking order. The array order is the z-order: last is on top. */
  reorder: (ids: string[], mode: ReorderMode) => void
  setSelection: (ids: string[]) => void
  setEditingId: (id: string | null) => void
  /** Click/press selection: shift toggles, a plain press on an unselected object selects only it. */
  pressObject: (id: string, shift: boolean) => void
  undo: () => void
  redo: () => void
  /** Replaces the whole document (opening a project): clears selection and history. */
  loadDoc: (doc: Doc) => void
}

export const MAX_HISTORY = 100

/** A blank document: default artboard, no objects. */
export const emptyDoc = (): Doc => ({
  artboard: { width: DEFAULT_PRESET.width, height: DEFAULT_PRESET.height, background: DEFAULT_BACKGROUND },
  objects: [],
})
const COALESCE_MS = 1000

// Coalescing bookkeeping lives outside the state: it never needs to render anything.
let lastCoalesceKey: string | null = null
let lastChangeAt = 0

/** History fields to merge into a `set` that changes the document. */
function recordHistory(s: EditorState, options?: RecordOptions): Partial<EditorState> {
  if (options?.record === false) return {}
  const now = Date.now()
  const key = options?.coalesce ?? null
  const merge = key !== null && key === lastCoalesceKey && now - lastChangeAt < COALESCE_MS
  lastCoalesceKey = key
  lastChangeAt = now
  if (merge) return {}
  return { past: [...s.past, { objects: s.objects, artboard: s.artboard }].slice(-MAX_HISTORY), future: [] }
}

/** Moves the given objects within the stack, keeping their relative order. */
function reorderObjects(objects: CanvasObject[], ids: string[], mode: ReorderMode) {
  const selected = new Set(ids)
  if (mode === 'front') return [...objects.filter((o) => !selected.has(o.id)), ...objects.filter((o) => selected.has(o.id))]
  if (mode === 'back') return [...objects.filter((o) => selected.has(o.id)), ...objects.filter((o) => !selected.has(o.id))]
  const next = [...objects]
  if (mode === 'forward') {
    for (let i = next.length - 2; i >= 0; i--) {
      if (selected.has(next[i].id) && !selected.has(next[i + 1].id)) [next[i], next[i + 1]] = [next[i + 1], next[i]]
    }
  } else {
    for (let i = 1; i < next.length; i++) {
      if (selected.has(next[i].id) && !selected.has(next[i - 1].id)) [next[i], next[i - 1]] = [next[i - 1], next[i]]
    }
  }
  return next
}

/** Restores a snapshot, keeping only selected ids that still exist. */
function restore(s: EditorState, doc: Doc): Partial<EditorState> {
  const ids = new Set(doc.objects.map((o) => o.id))
  lastCoalesceKey = null
  return { ...doc, selectedIds: s.selectedIds.filter((id) => ids.has(id)), editingId: null }
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  ...emptyDoc(),
  selectedIds: [],
  editingId: null,
  past: [],
  future: [],

  setArtboardSize: (width, height) =>
    set((s) => ({ ...recordHistory(s), artboard: { ...s.artboard, width, height } })),
  setBackground: (background) =>
    set((s) => ({ ...recordHistory(s, { coalesce: 'background' }), artboard: { ...s.artboard, background } })),

  addObjects: (objects) =>
    set((s) => ({ ...recordHistory(s), objects: [...s.objects, ...objects], selectedIds: objects.map((o) => o.id) })),
  addObject: (object) => get().addObjects([object]),

  updateGeometry: (patches, options) =>
    set((s) => {
      const byId = new Map(patches.map((p) => [p.id, p.changes]))
      return {
        ...recordHistory(s, options),
        objects: s.objects.map((o) => {
          const changes = byId.get(o.id)
          return changes ? { ...o, ...changes } : o
        }),
      }
    }),

  updateObjects: (ids, updater, options) =>
    set((s) => {
      const targets = new Set(ids)
      return { ...recordHistory(s, options), objects: s.objects.map((o) => (targets.has(o.id) ? updater(o) : o)) }
    }),
  updateObject: (id, updater, options) => get().updateObjects([id], updater, options),

  removeObjects: (ids) =>
    set((s) => {
      const remove = new Set(ids)
      return {
        ...recordHistory(s),
        objects: s.objects.filter((o) => !remove.has(o.id)),
        selectedIds: s.selectedIds.filter((id) => !remove.has(id)),
        editingId: s.editingId && remove.has(s.editingId) ? null : s.editingId,
      }
    }),

  reorder: (ids, mode) => set((s) => ({ ...recordHistory(s), objects: reorderObjects(s.objects, ids, mode) })),

  setSelection: (selectedIds) => set({ selectedIds }),
  setEditingId: (editingId) => set({ editingId }),

  pressObject: (id, shift) =>
    set((s) => {
      const selected = s.selectedIds.includes(id)
      if (shift) {
        return { selectedIds: selected ? s.selectedIds.filter((x) => x !== id) : [...s.selectedIds, id] }
      }
      return selected ? {} : { selectedIds: [id] }
    }),

  undo: () =>
    set((s) => {
      const prev = s.past.at(-1)
      if (!prev) return {}
      return { ...restore(s, prev), past: s.past.slice(0, -1), future: [{ objects: s.objects, artboard: s.artboard }, ...s.future] }
    }),
  redo: () =>
    set((s) => {
      const next = s.future[0]
      if (!next) return {}
      return { ...restore(s, next), past: [...s.past, { objects: s.objects, artboard: s.artboard }], future: s.future.slice(1) }
    }),

  loadDoc: (doc) => {
    lastCoalesceKey = null
    set({ ...doc, selectedIds: [], editingId: null, past: [], future: [] })
  },
}))
