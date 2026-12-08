import { useEffect, useRef, type DragEvent } from 'react'
import EditorStage from '../canvas/EditorStage.tsx'
import { useViewStore } from '../store/viewStore.ts'
import { useCanvasShortcuts } from '../lib/useCanvasShortcuts.ts'
import { ASSET_MIME, readAssetPayload } from '../lib/assetDrag.ts'
import { addAsset } from '../lib/addObjects.ts'
import { addTierItem, findTierSlotAt } from '../lib/tierListOps.ts'
import { getStage } from '../lib/stageRef.ts'
import ZoomControls from './ZoomControls.tsx'
import TextEditorOverlay from './TextEditorOverlay.tsx'
import { useEditorStore } from '../store/editorStore.ts'

export default function CanvasArea() {
  const containerRef = useRef<HTMLDivElement>(null)
  const editingText = useEditorStore((s) => {
    const o = s.objects.find((x) => x.id === s.editingId)
    return o?.type === 'text' ? o : null
  })
  useCanvasShortcuts()

  // The stage always fills this area; zoom/pan happen inside it.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      useViewStore.getState().setViewport(Math.floor(width), Math.floor(height))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes(ASSET_MIME)) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  // Drop a library asset into the tier list row under the cursor, or else onto the canvas
  // centered under the cursor (artboard coordinates).
  const onDrop = (e: DragEvent) => {
    const payload = readAssetPayload(e.dataTransfer)
    const stage = getStage()
    if (!payload || !stage) return
    e.preventDefault()
    stage.setPointersPositions(e.nativeEvent)
    const point = stage.getRelativePointerPosition()
    if (!point) return
    const slot = findTierSlotAt(useEditorStore.getState().objects, point.x, point.y)
    if (slot) addTierItem(slot.tierId, slot.rowIndex, slot.index, payload.kind, payload.id)
    else addAsset(payload.kind, payload.id, point)
  }

  return (
    <main className="relative min-w-0 flex-1 overflow-hidden bg-neutral-600" onDragOver={onDragOver} onDrop={onDrop}>
      <div ref={containerRef} className="absolute inset-0">
        <EditorStage />
      </div>
      {editingText && <TextEditorOverlay key={editingText.id} object={editingText} />}
      <ZoomControls />
    </main>
  )
}
