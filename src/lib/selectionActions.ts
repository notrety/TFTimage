import { useEditorStore } from '../store/editorStore.ts'
import type { CanvasObject } from '../types/canvas.ts'
import { alignPatches, detectAxis, distributePatches, spacePatches, type AlignMode, type DistributeAxis } from './align.ts'
import { boundingBox, unionRect } from './geometry.ts'

/** Selected objects that can be changed from the canvas (not locked). */
export function editableSelection(): CanvasObject[] {
  const { objects, selectedIds } = useEditorStore.getState()
  const ids = new Set(selectedIds)
  return objects.filter((o) => ids.has(o.id) && !o.locked)
}

/** Objects that can be picked on the canvas (visible and unlocked). */
export const isPickable = (o: CanvasObject) => !o.hidden && !o.locked

export function deleteSelection() {
  const ids = editableSelection().map((o) => o.id)
  if (ids.length) useEditorStore.getState().removeObjects(ids)
}

/** Moves the selection; repeated nudges merge into one undo step. */
export function nudgeSelection(dx: number, dy: number) {
  const targets = editableSelection()
  if (!targets.length) return
  useEditorStore.getState().updateGeometry(
    targets.map((o) => ({ id: o.id, changes: { x: o.x + dx, y: o.y + dy } })),
    { coalesce: `nudge:${targets.map((o) => o.id).join(',')}` },
  )
}

export function selectAll() {
  const { objects, setSelection } = useEditorStore.getState()
  setSelection(objects.filter(isPickable).map((o) => o.id))
}

/** Aligns to the selection bounds, or to the artboard when only one object is selected. */
export function alignSelection(mode: AlignMode) {
  const targets = editableSelection()
  if (!targets.length) return
  const { artboard, updateGeometry } = useEditorStore.getState()
  const reference =
    targets.length === 1 ? { x: 0, y: 0, width: artboard.width, height: artboard.height } : unionRect(targets.map(boundingBox))
  updateGeometry(alignPatches(targets, mode, reference))
}

/**
 * Spaces the selection with exactly `gap` px between objects, in a row or column
 * (detected from the layout unless `axis` is given). Returns the axis used.
 */
export function autoSpaceSelection(gap: number, axis?: DistributeAxis): DistributeAxis | null {
  const targets = editableSelection()
  if (targets.length < 2) return null
  const used = axis ?? detectAxis(targets)
  useEditorStore.getState().updateGeometry(spacePatches(targets, used, gap))
  return used
}

export function distributeSelection(axis: DistributeAxis) {
  const patches = distributePatches(editableSelection(), axis)
  if (patches.length) useEditorStore.getState().updateGeometry(patches)
}

/** Toggles a flag on the selection: on for all if any is off, otherwise off for all. */
export function toggleSelectionFlag(flag: 'locked' | 'hidden', ids = useEditorStore.getState().selectedIds) {
  const { objects, updateObjects } = useEditorStore.getState()
  const targets = objects.filter((o) => ids.includes(o.id))
  if (!targets.length) return
  const value = targets.some((o) => !o[flag])
  updateObjects(
    targets.map((o) => o.id),
    (o) => ({ ...o, [flag]: value }),
  )
}
