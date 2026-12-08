import type { CanvasObject } from '../types/canvas.ts'
import type { GeometryPatch } from '../store/editorStore.ts'
import { boundingBox, type Rect } from './geometry.ts'

export type AlignMode = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom'
export type DistributeAxis = 'horizontal' | 'vertical'

/**
 * Aligns each object's visible bounds (rotation included) to `reference`: the selection's
 * bounds, or the artboard when a single object is selected.
 */
export function alignPatches(objects: CanvasObject[], mode: AlignMode, reference: Rect): GeometryPatch[] {
  return objects.map((o) => {
    const b = boundingBox(o)
    let dx = 0
    let dy = 0
    if (mode === 'left') dx = reference.x - b.x
    if (mode === 'hcenter') dx = reference.x + reference.width / 2 - (b.x + b.width / 2)
    if (mode === 'right') dx = reference.x + reference.width - (b.x + b.width)
    if (mode === 'top') dy = reference.y - b.y
    if (mode === 'vcenter') dy = reference.y + reference.height / 2 - (b.y + b.height / 2)
    if (mode === 'bottom') dy = reference.y + reference.height - (b.y + b.height)
    return { id: o.id, changes: { x: o.x + dx, y: o.y + dy } }
  })
}

/** Spaces objects so the gaps between their bounds are equal; the outermost two stay put. */
export function distributePatches(objects: CanvasObject[], axis: DistributeAxis): GeometryPatch[] {
  if (objects.length < 3) return []
  const horizontal = axis === 'horizontal'
  const items = objects
    .map((o) => {
      const b = boundingBox(o)
      return { o, start: horizontal ? b.x : b.y, size: horizontal ? b.width : b.height }
    })
    .sort((a, b) => a.start - b.start)
  const first = items[0]
  const last = items[items.length - 1]
  const span = last.start + last.size - first.start
  const gap = (span - items.reduce((sum, i) => sum + i.size, 0)) / (items.length - 1)
  let cursor = first.start
  return items.map(({ o, start, size }) => {
    const delta = cursor - start
    cursor += size + gap
    return { id: o.id, changes: horizontal ? { x: o.x + delta } : { y: o.y + delta } }
  })
}
