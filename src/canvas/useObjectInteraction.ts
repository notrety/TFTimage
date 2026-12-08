import type Konva from 'konva'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { commitNodes, findNodes } from '../lib/nodeSync.ts'

/** Shared select/drag behavior for every object node. Spread the result onto the Konva node. */
export function useObjectInteraction(id: string) {
  const panMode = useViewStore((s) => s.spaceDown || s.isPanning)

  const onMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (panMode || e.evt.button !== 0) return
    useEditorStore.getState().pressObject(id, e.evt.shiftKey)
  }

  const onDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const stage = e.target.getStage()
    if (!stage) return
    // The Transformer moves every selected node along with the dragged one.
    const ids = new Set([...useEditorStore.getState().selectedIds, id])
    commitNodes(findNodes(stage, [...ids]))
  }

  return { id, draggable: !panMode, onMouseDown, onDragEnd }
}
