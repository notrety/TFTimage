import type Konva from 'konva'
import { Group, Image as KonvaImage, Rect } from 'react-konva'
import type { TierItem } from '../types/canvas.ts'
import { useImage } from '../lib/imageCache.ts'
import { costStrokeProps } from '../lib/tftStyle.ts'

interface Props {
  item: TierItem
  x: number
  y: number
  size: number
  draggable: boolean
  onPress: () => void
  /** Called with the icon's center in the tier list's local coordinates. */
  onDrop: (centerX: number, centerY: number) => void
}

/** One icon in a tier list row. It can be dragged to another slot, another row, or out. */
export default function TierItemNode({ item, x, y, size, draggable, onPress, onDrop }: Props) {
  const image = useImage(item.src)
  const border = item.cost ? Math.max(2, size * 0.05) : 0

  const onMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.evt.button !== 0) return
    // Keep the press on the icon: the tier list itself must not start dragging.
    e.cancelBubble = true
    onPress()
  }

  const onDragStart = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true
    e.target.moveToTop() // drawn above the other icons while dragged
  }

  const onDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true
    const node = e.target
    const center = { x: node.x() + size / 2, y: node.y() + size / 2 }
    // Snap back to the slot from the last render; a move re-renders it in its new slot.
    node.position({ x, y })
    onDrop(center.x, center.y)
  }

  return (
    <Group
      x={x}
      y={y}
      draggable={draggable}
      onMouseDown={onMouseDown}
      onDragStart={onDragStart}
      onDragMove={(e) => (e.cancelBubble = true)}
      onDragEnd={onDragEnd}
    >
      <KonvaImage image={image} width={size} height={size} />
      {border > 0 && (
        <Rect
          x={border / 2}
          y={border / 2}
          width={size - border}
          height={size - border}
          strokeWidth={border}
          listening={false}
          {...costStrokeProps(item.cost!, size - border, size - border)}
        />
      )}
    </Group>
  )
}
