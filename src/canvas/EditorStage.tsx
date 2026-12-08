import { useEffect, useRef, useState } from 'react'
import type Konva from 'konva'
import { Group, Layer, Rect, Stage } from 'react-konva'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { registerStage, UI_LAYER_NAME } from '../lib/stageRef.ts'
import { boundingBox, rectFromPoints, rectsIntersect, type Rect as Box } from '../lib/geometry.ts'
import ObjectNode from './ObjectNode.tsx'
import SelectionTransformer from './SelectionTransformer.tsx'
import SnapGuides from './SnapGuides.tsx'
import { isPickable } from '../lib/selectionActions.ts'

const ARTBOARD_BG_NAME = 'artboard-bg'
const WHEEL_ZOOM_SPEED = 0.002

/** Starts a window-level drag so it keeps tracking when the pointer leaves the stage. */
function trackPointer(onMove: (e: MouseEvent) => void, onUp: (e: MouseEvent) => void) {
  const up = (e: MouseEvent) => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', up)
    onUp(e)
  }
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', up)
}

export default function EditorStage() {
  const stageRef = useRef<Konva.Stage>(null)
  const [selectionBox, setSelectionBox] = useState<Box | null>(null)

  const artboard = useEditorStore((s) => s.artboard)
  const objects = useEditorStore((s) => s.objects)
  const { zoom, panX, panY, viewportWidth, viewportHeight, spaceDown, isPanning } = useViewStore()

  useEffect(() => {
    registerStage(stageRef.current)
    return () => registerStage(null)
  }, [])

  const startPan = (evt: MouseEvent) => {
    const view = useViewStore.getState()
    const startX = evt.clientX
    const startY = evt.clientY
    const { panX: originX, panY: originY } = view
    view.setPanning(true)
    trackPointer(
      (e) => view.setPan(originX + e.clientX - startX, originY + e.clientY - startY),
      () => view.setPanning(false),
    )
  }

  const startBoxSelect = (stage: Konva.Stage, shift: boolean) => {
    const start = stage.getRelativePointerPosition()
    if (!start) return
    const editor = useEditorStore.getState()
    const baseSelection = shift ? editor.selectedIds : []
    if (!shift) editor.setSelection([])

    const pointAt = (e: MouseEvent) => {
      stage.setPointersPositions(e)
      return stage.getRelativePointerPosition() ?? start
    }
    trackPointer(
      (e) => {
        const p = pointAt(e)
        setSelectionBox(rectFromPoints(start.x, start.y, p.x, p.y))
      },
      (e) => {
        setSelectionBox(null)
        const p = pointAt(e)
        const box = rectFromPoints(start.x, start.y, p.x, p.y)
        // Ignore tiny boxes: that was a click on empty space.
        const minSize = 3 / useViewStore.getState().zoom
        if (box.width < minSize && box.height < minSize) return
        const { objects: all, setSelection } = useEditorStore.getState()
        const hits = all.filter((o) => isPickable(o) && rectsIntersect(box, boundingBox(o))).map((o) => o.id)
        setSelection([...new Set([...baseSelection, ...hits])])
      },
    )
  }

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = stageRef.current
    if (!stage) return
    const evt = e.evt
    // Space + drag or middle mouse button pans.
    if (useViewStore.getState().spaceDown || evt.button === 1) {
      evt.preventDefault()
      startPan(evt)
      return
    }
    if (evt.button !== 0) return
    const onEmpty = e.target === stage || e.target.name() === ARTBOARD_BG_NAME
    if (onEmpty) startBoxSelect(stage, evt.shiftKey)
  }

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    const evt = e.evt
    evt.preventDefault()
    const scale = evt.deltaMode === 1 ? 16 : 1 // line-based deltas (Firefox)
    const view = useViewStore.getState()
    if (evt.ctrlKey || evt.metaKey) {
      // Ctrl/Cmd + scroll (and trackpad pinch) zooms around the cursor.
      const delta = Math.max(-100, Math.min(100, evt.deltaY * scale))
      const pointer = stageRef.current?.getPointerPosition() ?? undefined
      view.zoomTo(view.zoom * Math.exp(-delta * WHEEL_ZOOM_SPEED), pointer)
      return
    }
    let dx = evt.deltaX * scale
    let dy = evt.deltaY * scale
    if (evt.shiftKey && dx === 0) {
      dx = dy
      dy = 0
    }
    view.setPan(view.panX - dx, view.panY - dy)
  }

  const cursor = isPanning ? 'grabbing' : spaceDown ? 'grab' : 'default'

  return (
    <Stage
      ref={stageRef}
      width={viewportWidth}
      height={viewportHeight}
      scaleX={zoom}
      scaleY={zoom}
      x={panX}
      y={panY}
      style={{ cursor }}
      onMouseDown={handleMouseDown}
      onWheel={handleWheel}
    >
      <Layer>
        <Rect
          name={ARTBOARD_BG_NAME}
          x={0}
          y={0}
          width={artboard.width}
          height={artboard.height}
          fill={artboard.background}
          shadowColor="black"
          shadowBlur={24}
          shadowOpacity={0.35}
          shadowForStrokeEnabled={false}
        />
        {/* Clip to the artboard so the screen matches the export. */}
        <Group clipX={0} clipY={0} clipWidth={artboard.width} clipHeight={artboard.height}>
          {objects.map((o) => (
            <ObjectNode key={o.id} object={o} />
          ))}
        </Group>
      </Layer>
      <Layer name={UI_LAYER_NAME}>
        <SnapGuides />
        <SelectionTransformer />
        {selectionBox && (
          <Rect
            {...selectionBox}
            fill="rgba(59, 130, 246, 0.12)"
            stroke="#3b82f6"
            strokeWidth={1}
            strokeScaleEnabled={false}
            listening={false}
          />
        )}
      </Layer>
    </Stage>
  )
}
