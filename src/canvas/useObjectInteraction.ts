import type Konva from 'konva'
import type { CanvasObject } from '../types/canvas.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { commitNodes, findNodes } from '../lib/nodeSync.ts'
import { beginDragSnap, dragBound, endDragSnap } from '../lib/dragSnap.ts'

/**
 * Shared select/drag behavior for every object node. Spread the result onto the Konva node.
 * Locked objects ignore the pointer (clicks fall through to what's below); hidden ones aren't drawn.
 */
export function useObjectInteraction(object: CanvasObject) {
  const panMode = useViewStore((s) => s.spaceDown || s.isPanning)
  const { id } = object

  const onMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (panMode || e.evt.button !== 0) return
    useEditorStore.getState().pressObject(id, e.evt.shiftKey)
  }

  const onDragStart = (e: Konva.KonvaEventObject<DragEvent>) => beginDragSnap(e.target, id)

  const onDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    endDragSnap()
    const stage = e.target.getStage()
    if (!stage) return
    // The Transformer moves every selected node along with the dragged one.
    const ids = new Set([...useEditorStore.getState().selectedIds, id])
    commitNodes(findNodes(stage, [...ids]))
  }

  return {
    id,
    visible: !object.hidden,
    listening: !object.locked,
    draggable: !panMode && !object.locked,
    dragBoundFunc: dragBound,
    onMouseDown,
    onDragStart,
    onDragEnd,
  }
}
