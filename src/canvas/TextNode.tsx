import { useEffect, useRef } from 'react'
import type Konva from 'konva'
import { Text } from 'react-konva'
import type { TextObject } from '../types/canvas.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useFontVersion } from '../lib/fonts.ts'
import { konvaFontStyle } from '../lib/textStyle.ts'
import { useObjectInteraction } from './useObjectInteraction.ts'

export default function TextNode({ object }: { object: TextObject }) {
  const ref = useRef<Konva.Text>(null)
  const interaction = useObjectInteraction(object)
  const editing = useEditorStore((s) => s.editingId === object.id)
  const p = object.props
  const fontVersion = useFontVersion(p.fontFamily, p.bold, p.italic)

  // Konva measures text only when a text attribute changes. When a font finishes loading,
  // touch fontFamily to force a re-measure with the real face, then redraw.
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const family = node.fontFamily()
    node.fontFamily('')
    node.fontFamily(family)
    node.getLayer()?.batchDraw()
  }, [fontVersion])

  // Keep the stored height in step with the wrapped text (used by selection and alignment).
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const height = node.height()
    if (Math.abs(height - object.height) > 0.5) {
      // Follows from other edits (or a font loading), so it isn't an undo step of its own.
      useEditorStore.getState().updateGeometry([{ id: object.id, changes: { height } }], { record: false })
    }
  })

  const startEditing = () => {
    const store = useEditorStore.getState()
    store.setSelection([object.id])
    store.setEditingId(object.id)
  }

  return (
    <Text
      ref={ref}
      {...interaction}
      x={object.x}
      y={object.y}
      width={object.width}
      rotation={object.rotation}
      text={p.text}
      fontFamily={p.fontFamily}
      fontSize={p.fontSize}
      fontStyle={konvaFontStyle(p)}
      fill={p.fill}
      align={p.align}
      lineHeight={p.lineHeight}
      wrap="word"
      // The stroke is centered on the glyph edge and the fill is drawn over it, so half of it
      // shows: double it to get the requested visible outline.
      stroke={p.outlineWidth > 0 ? p.outlineColor : undefined}
      strokeWidth={p.outlineWidth * 2}
      fillAfterStrokeEnabled
      lineJoin="round"
      shadowEnabled={p.shadowEnabled}
      shadowColor={p.shadowColor}
      shadowBlur={p.shadowBlur}
      shadowOffsetX={p.shadowOffsetX}
      shadowOffsetY={p.shadowOffsetY}
      shadowOpacity={p.shadowOpacity}
      visible={!editing && !object.hidden}
      onDblClick={startEditing}
      onDblTap={startEditing}
    />
  )
}
