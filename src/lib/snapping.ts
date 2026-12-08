import type { Artboard, CanvasObject } from '../types/canvas.ts'
import { boundingBox, type Rect } from './geometry.ts'

/** Lines (in artboard coordinates) a moving box can snap to. */
export interface SnapLines {
  x: number[]
  y: number[]
}

/** Snap threshold in screen pixels; divided by zoom so it feels the same at any zoom. */
export const SNAP_THRESHOLD_PX = 6

/** Artboard edges and center, plus the edges and centers of every other visible object. */
export function collectSnapLines(objects: CanvasObject[], excludeIds: ReadonlySet<string>, artboard: Artboard): SnapLines {
  const x = [0, artboard.width / 2, artboard.width]
  const y = [0, artboard.height / 2, artboard.height]
  for (const o of objects) {
    if (excludeIds.has(o.id) || o.hidden) continue
    const b = boundingBox(o)
    x.push(b.x, b.x + b.width / 2, b.x + b.width)
    y.push(b.y, b.y + b.height / 2, b.y + b.height)
  }
  return { x, y }
}

function snapAxis(edges: number[], lines: number[], threshold: number) {
  let best: { offset: number; distance: number } | null = null
  for (const edge of edges) {
    for (const line of lines) {
      const distance = Math.abs(line - edge)
      if (distance <= threshold && (!best || distance < best.distance)) best = { offset: line - edge, distance }
    }
  }
  const offset = best?.offset ?? 0
  // Every line the snapped box now touches gets a guide.
  const guides = best ? [...new Set(lines.filter((line) => edges.some((e) => Math.abs(e + offset - line) < 0.5)))] : []
  return { offset, guides }
}

/**
 * Snaps a box's left/center/right and top/middle/bottom to the nearest lines within
 * `threshold`. Returns the correction to apply and the guide lines to draw.
 */
export function snapBox(box: Rect, lines: SnapLines, threshold: number) {
  const x = snapAxis([box.x, box.x + box.width / 2, box.x + box.width], lines.x, threshold)
  const y = snapAxis([box.y, box.y + box.height / 2, box.y + box.height], lines.y, threshold)
  return { dx: x.offset, dy: y.offset, guides: { x: x.guides, y: y.guides } }
}
