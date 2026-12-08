import type { Geometry } from '../types/canvas.ts'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Axis-aligned bounding box of a (possibly rotated) object, in artboard coordinates. */
export function boundingBox(g: Geometry): Rect {
  const rad = (g.rotation * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const corners = [
    [0, 0],
    [g.width, 0],
    [g.width, g.height],
    [0, g.height],
  ].map(([px, py]) => ({ x: g.x + px * cos - py * sin, y: g.y + px * sin + py * cos }))
  const xs = corners.map((c) => c.x)
  const ys = corners.map((c) => c.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY }
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

/** Builds a positive-size rect from two corner points. */
export function rectFromPoints(ax: number, ay: number, bx: number, by: number): Rect {
  return { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay) }
}

/** Smallest rect containing all the given rects. */
export function unionRect(rects: Rect[]): Rect {
  const minX = Math.min(...rects.map((r) => r.x))
  const minY = Math.min(...rects.map((r) => r.y))
  const maxX = Math.max(...rects.map((r) => r.x + r.width))
  const maxY = Math.max(...rects.map((r) => r.y + r.height))
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}
