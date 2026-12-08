import type Konva from 'konva'
import { Image as KonvaImage } from 'react-konva'
import type { ImageObject } from '../types/canvas.ts'
import { useImage } from '../lib/imageCache.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { commitNodes, findNodes } from '../lib/nodeSync.ts'

interface Props {
  object: ImageObject
}

export default function ImageNode({ object }: Props) {
  const image = useImage(object.props.src)
  const panMode = useViewStore((s) => s.spaceDown || s.isPanning)

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (panMode || e.evt.button !== 0) return
    useEditorStore.getState().pressObject(object.id, e.evt.shiftKey)
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const stage = e.target.getStage()
    if (!stage) return
    // The Transformer moves every selected node along with the dragged one.
    const ids = new Set([...useEditorStore.getState().selectedIds, object.id])
    commitNodes(findNodes(stage, [...ids]))
  }

  return (
    <KonvaImage
      id={object.id}
      image={image}
      x={object.x}
      y={object.y}
      width={object.width}
      height={object.height}
      rotation={object.rotation}
      draggable={!panMode}
      onMouseDown={handleMouseDown}
      onDragEnd={handleDragEnd}
    />
  )
}
