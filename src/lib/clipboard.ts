import { useEditorStore } from '../store/editorStore.ts'
import type { CanvasObject } from '../types/canvas.ts'
import { editableSelection } from './selectionActions.ts'

/**
 * In-app clipboard. Objects are plain data, so copying is a deep clone; each paste gets
 * fresh ids and is offset so it doesn't land exactly on the original.
 */
const PASTE_OFFSET = 24
let clipboard: CanvasObject[] = []
let pasteCount = 0

const cloneWithOffset = (objects: CanvasObject[], offset: number): CanvasObject[] =>
  objects.map((o) => ({ ...structuredClone(o), id: crypto.randomUUID(), x: o.x + offset, y: o.y + offset, locked: false }))

/** Selected objects in stacking order (so pasting keeps their relative order). */
function selectionInStackOrder() {
  const { objects, selectedIds } = useEditorStore.getState()
  return objects.filter((o) => selectedIds.includes(o.id))
}

export function copySelection() {
  const selected = selectionInStackOrder()
  if (!selected.length) return
  clipboard = structuredClone(selected)
  pasteCount = 0
}

export function cutSelection() {
  const targets = editableSelection()
  if (!targets.length) return
  clipboard = structuredClone(targets)
  pasteCount = 0
  useEditorStore.getState().removeObjects(targets.map((o) => o.id))
}

export function paste() {
  if (!clipboard.length) return
  pasteCount++
  useEditorStore.getState().addObjects(cloneWithOffset(clipboard, PASTE_OFFSET * pasteCount))
}

/** Copies the selection in place (offset slightly) without touching the clipboard. */
export function duplicateSelection() {
  const selected = selectionInStackOrder()
  if (selected.length) useEditorStore.getState().addObjects(cloneWithOffset(selected, PASTE_OFFSET))
}
