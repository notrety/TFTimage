import { useEffect, useRef } from 'react'
import type Konva from 'konva'
import { Transformer } from 'react-konva'
import { useEditorStore } from '../store/editorStore.ts'
import { commitNodes, findNodes } from '../lib/nodeSync.ts'

const MIN_SIZE = 5

export default function SelectionTransformer() {
  const ref = useRef<Konva.Transformer>(null)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const objects = useEditorStore((s) => s.objects)

  // Re-attach whenever the selection or the rendered objects change.
  useEffect(() => {
    const tr = ref.current
    const stage = tr?.getStage()
    if (!tr || !stage) return
    tr.nodes(findNodes(stage, selectedIds))
    tr.getLayer()?.batchDraw()
  }, [selectedIds, objects])

  return (
    <Transformer
      ref={ref}
      flipEnabled={false}
      rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
      rotationSnapTolerance={4}
      anchorSize={9}
      borderStroke="#3b82f6"
      anchorStroke="#3b82f6"
      boundBoxFunc={(oldBox, newBox) =>
        Math.abs(newBox.width) < MIN_SIZE || Math.abs(newBox.height) < MIN_SIZE ? oldBox : newBox
      }
      onTransformEnd={() => {
        const tr = ref.current
        if (tr) commitNodes(tr.nodes())
      }}
    />
  )
}
