import { create } from 'zustand'
import type { Artboard, CanvasObject, Geometry } from '../types/canvas.ts'
import { DEFAULT_BACKGROUND, DEFAULT_PRESET } from '../lib/artboard.ts'

export interface GeometryPatch {
  id: string
  changes: Partial<Geometry>
}

interface EditorState {
  artboard: Artboard
  objects: CanvasObject[]
  selectedIds: string[]
  /** Text object currently being edited inline, if any. */
  editingId: string | null

  setArtboardSize: (width: number, height: number) => void
  setBackground: (color: string) => void
  /** Adds the object on top of the stack and selects it. */
  addObject: (object: CanvasObject) => void
  updateGeometry: (patches: GeometryPatch[]) => void
  /** Replaces one object with the updater's result (for type-specific prop edits). */
  updateObject: (id: string, updater: (object: CanvasObject) => CanvasObject) => void
  removeObjects: (ids: string[]) => void
  setSelection: (ids: string[]) => void
  setEditingId: (id: string | null) => void
  /** Click/press selection: shift toggles, a plain press on an unselected object selects only it. */
  pressObject: (id: string, shift: boolean) => void
}

export const useEditorStore = create<EditorState>()((set) => ({
  artboard: { width: DEFAULT_PRESET.width, height: DEFAULT_PRESET.height, background: DEFAULT_BACKGROUND },
  objects: [],
  selectedIds: [],
  editingId: null,

  setArtboardSize: (width, height) => set((s) => ({ artboard: { ...s.artboard, width, height } })),
  setBackground: (background) => set((s) => ({ artboard: { ...s.artboard, background } })),

  addObject: (object) => set((s) => ({ objects: [...s.objects, object], selectedIds: [object.id] })),

  updateGeometry: (patches) =>
    set((s) => {
      const byId = new Map(patches.map((p) => [p.id, p.changes]))
      return {
        objects: s.objects.map((o) => {
          const changes = byId.get(o.id)
          return changes ? { ...o, ...changes } : o
        }),
      }
    }),

  updateObject: (id, updater) =>
    set((s) => ({ objects: s.objects.map((o) => (o.id === id ? updater(o) : o)) })),

  removeObjects: (ids) =>
    set((s) => {
      const remove = new Set(ids)
      return {
        objects: s.objects.filter((o) => !remove.has(o.id)),
        selectedIds: s.selectedIds.filter((id) => !remove.has(id)),
        editingId: s.editingId && remove.has(s.editingId) ? null : s.editingId,
      }
    }),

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
}))
