import type Konva from 'konva'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { boundingBox, unionRect, type Rect } from './geometry.ts'
import { collectSnapLines, snapBox, SNAP_THRESHOLD_PX, type SnapLines } from './snapping.ts'

/**
 * Snapping while dragging. It works through Konva's dragBoundFunc on the dragged node:
 * the node's position is corrected so the whole selection's bounds snap, and the
 * Transformer then moves the other selected nodes by the same (snapped) delta.
 * Hold Alt while dragging to turn snapping off.
 */
interface Session {
  startAbs: Konva.Vector2d
  box: Rect
  lines: SnapLines
}

let session: Session | null = null
let snapDisabled = false

export const setSnapDisabled = (disabled: boolean) => {
  snapDisabled = disabled
}

export function beginDragSnap(node: Konva.Node, draggedId: string) {
  const { objects, selectedIds, artboard } = useEditorStore.getState()
  const moving = new Set([...selectedIds, draggedId])
  const movingObjects = objects.filter((o) => moving.has(o.id))
  session = {
    startAbs: node.getAbsolutePosition(),
    box: unionRect(movingObjects.map(boundingBox)),
    lines: collectSnapLines(objects, moving, artboard),
  }
}

export function dragBound(pos: Konva.Vector2d): Konva.Vector2d {
  const view = useViewStore.getState()
  if (!session || snapDisabled) {
    if (view.guides.x.length || view.guides.y.length) view.setGuides({ x: [], y: [] })
    return pos
  }
  const zoom = view.zoom
  const dx = (pos.x - session.startAbs.x) / zoom
  const dy = (pos.y - session.startAbs.y) / zoom
  const moved = { ...session.box, x: session.box.x + dx, y: session.box.y + dy }
  const snap = snapBox(moved, session.lines, SNAP_THRESHOLD_PX / zoom)
  view.setGuides(snap.guides)
  return { x: pos.x + snap.dx * zoom, y: pos.y + snap.dy * zoom }
}

export function endDragSnap() {
  session = null
  useViewStore.getState().setGuides({ x: [], y: [] })
}
