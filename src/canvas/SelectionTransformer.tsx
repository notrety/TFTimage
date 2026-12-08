import { useEffect, useMemo, useRef } from 'react'
import type Konva from 'konva'
import { Transformer } from 'react-konva'
import { useEditorStore } from '../store/editorStore.ts'
import { bakeTextScale, commitNodes, findNodes } from '../lib/nodeSync.ts'

const MIN_SIZE = 5
/** A lone text box only resizes sideways: its height follows the text. */
const TEXT_ANCHORS = ['middle-left', 'middle-right']

export default function SelectionTransformer() {
  const ref = useRef<Konva.Transformer>(null)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const objects = useEditorStore((s) => s.objects)
  const editingId = useEditorStore((s) => s.editingId)
  // No handles on a text box being edited inline, or on locked/hidden objects.
  const attachedIds = useMemo(() => {
    const byId = new Map(objects.map((o) => [o.id, o]))
    return selectedIds.filter((id) => {
      const o = byId.get(id)
      return o && id !== editingId && !o.locked && !o.hidden
    })
  }, [selectedIds, editingId, objects])
  const onlyText =
    attachedIds.length > 0 && attachedIds.every((id) => objects.find((o) => o.id === id)?.type === 'text')

  // Re-attach whenever the selection or the rendered objects change.
  useEffect(() => {
    const tr = ref.current
    const stage = tr?.getStage()
    if (!tr || !stage) return
    tr.nodes(findNodes(stage, attachedIds))
    tr.getLayer()?.batchDraw()
  }, [attachedIds, objects])

  return (
    <Transformer
      ref={ref}
      flipEnabled={false}
      // Size the box to the object itself, not its outline: otherwise dragging one side of an
      // outlined text box also nudges the opposite side.
      ignoreStroke
      enabledAnchors={onlyText ? TEXT_ANCHORS : undefined}
      rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
      rotationSnapTolerance={4}
      anchorSize={9}
      borderStroke="#3b82f6"
      anchorStroke="#3b82f6"
      boundBoxFunc={(oldBox, newBox) =>
        Math.abs(newBox.width) < MIN_SIZE || Math.abs(newBox.height) < MIN_SIZE ? oldBox : newBox
      }
      onTransform={() => {
        const tr = ref.current
        if (tr) bakeTextScale(tr.nodes())
      }}
      onTransformEnd={() => {
        const tr = ref.current
        if (tr) commitNodes(tr.nodes())
      }}
    />
  )
}
