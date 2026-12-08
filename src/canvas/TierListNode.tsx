import { useEffect, useRef, useState } from 'react'
import type Konva from 'konva'
import { Group, Rect, Text } from 'react-konva'
import type { TierListObject } from '../types/canvas.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { useFontVersion, useTextRemeasure } from '../lib/fonts.ts'
import { fitFontSize } from '../lib/fitText.ts'
import { WIDTH_ONLY_NAME } from '../lib/nodeSync.ts'
import { layoutTierList, locateTierSlot, MIN_TIER_WIDTH, TIER_BORDER } from '../lib/tierLayout.ts'
import { moveTierItem, removeTierItem } from '../lib/tierListOps.ts'
import { useObjectInteraction } from './useObjectInteraction.ts'
import TierItemNode from './TierItemNode.tsx'

const FRAME_COLOR = '#0b0d12'

/**
 * Tier list block: one Konva group (moved, rotated and resized as one object) laid out
 * from its data by layoutTierList. Resizing changes the width, so icons re-flow live.
 */
export default function TierListNode({ object }: { object: TierListObject }) {
  const ref = useRef<Konva.Group>(null)
  const interaction = useObjectInteraction(object)
  const panMode = useViewStore((s) => s.spaceDown || s.isPanning)
  const p = object.props
  useTextRemeasure(ref, p.labelFont, false, false)
  // Re-render when fonts load, so label sizes are fitted with the real face.
  useFontVersion(p.labelFont, false, false)

  // Width while the Transformer is resizing, so icons re-flow before the resize is committed.
  const [previewWidth, setPreviewWidth] = useState<number | null>(null)
  const width = previewWidth ?? object.width
  const layout = layoutTierList(p, width)

  // Keep the stored height in step with the rows (used by selection, snapping and alignment).
  useEffect(() => {
    if (previewWidth === null && Math.abs(layout.height - object.height) > 0.5) {
      useEditorStore.getState().updateGeometry([{ id: object.id, changes: { height: layout.height } }], { record: false })
    }
  })

  const selectTierList = () => useEditorStore.getState().pressObject(object.id, false)

  const dropItem = (itemId: string, x: number, y: number) => {
    const slot = locateTierSlot(p, layout, x, y)
    if (slot) moveTierItem(object.id, itemId, slot.rowIndex, slot.index)
    else removeTierItem(object.id, itemId) // dragged out of the tier list
  }

  const LABEL_PADDING = 6
  // Big and bold by default; long labels shrink to fit the cell instead of being cut off.
  const labelSize = (text: string, rowHeight: number) =>
    fitFontSize(
      text,
      p.labelFont,
      Math.min(rowHeight * 0.55, p.labelWidth * 0.5),
      p.labelWidth - LABEL_PADDING * 2,
      rowHeight - LABEL_PADDING * 2,
    )

  return (
    <Group
      ref={ref}
      {...interaction}
      name={WIDTH_ONLY_NAME}
      x={object.x}
      y={object.y}
      width={width}
      height={layout.height}
      rotation={object.rotation}
      onTransform={(e) => setPreviewWidth(Math.max(MIN_TIER_WIDTH, e.target.width()))}
      onTransformEnd={() => setPreviewWidth(null)}
    >
      <Rect width={width} height={layout.height} fill={FRAME_COLOR} />
      {layout.rows.map((row, i) => {
        const data = p.rows[i]
        return (
          <Group key={row.id}>
            <Rect x={TIER_BORDER} y={row.y} width={p.labelWidth} height={row.height} fill={data.color} />
            <Text
              x={TIER_BORDER}
              y={row.y}
              width={p.labelWidth}
              height={row.height}
              text={data.label}
              fontFamily={p.labelFont}
              fontSize={labelSize(data.label, row.height)}
              fill={p.labelTextColor}
              align="center"
              verticalAlign="middle"
              wrap="word"
              padding={LABEL_PADDING}
              lineHeight={1.05}
              listening={false}
            />
            <Rect x={layout.contentX} y={row.y} width={layout.contentWidth} height={row.height} fill={p.rowBackground} />
          </Group>
        )
      })}
      {layout.rows.flatMap((row, i) =>
        row.items.map((pos, j) => (
          <TierItemNode
            key={pos.id}
            item={p.rows[i].items[j]}
            x={pos.x}
            y={pos.y}
            size={p.iconSize}
            draggable={!panMode && !object.locked}
            onPress={selectTierList}
            onDrop={(cx, cy) => dropItem(pos.id, cx, cy)}
          />
        )),
      )}
    </Group>
  )
}
