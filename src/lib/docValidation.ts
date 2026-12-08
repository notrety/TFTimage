import type { Doc } from '../store/editorStore.ts'
import { emptyDoc } from '../store/editorStore.ts'
import type { CanvasObject } from '../types/canvas.ts'

/*
 * Checks documents read from storage or an imported file before they reach the canvas.
 * Malformed objects are dropped (and counted) rather than crashing the editor, and every
 * image must be a same-origin path: a remote image would taint the canvas and break export.
 */

const OBJECT_TYPES = new Set(['image', 'champion', 'text', 'rect', 'tierlist'])

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isStr = (v: unknown): v is string => typeof v === 'string'
/** Same-origin absolute path, e.g. `/assets/tft/items/x.png` (not `//host/...` or `https://...`). */
export const isLocalSrc = (v: unknown) => isStr(v) && v.startsWith('/') && !v.startsWith('//')

function isValidObject(o: unknown): o is CanvasObject {
  if (!isRecord(o) || !isStr(o.id) || !isStr(o.type) || !OBJECT_TYPES.has(o.type)) return false
  if (![o.x, o.y, o.width, o.height, o.rotation].every(isNum)) return false
  const p = o.props
  if (!isRecord(p)) return false
  switch (o.type) {
    case 'image':
      return isLocalSrc(p.src)
    case 'champion':
      return isLocalSrc(p.src) && isNum(p.cost) && isNum(p.borderWidth)
    case 'text':
      return isStr(p.text) && isStr(p.fontFamily) && isNum(p.fontSize)
    case 'rect':
      return isStr(p.fill) && isNum(p.opacity)
    case 'tierlist':
      return (
        Array.isArray(p.rows) &&
        p.rows.every(
          (r) => isRecord(r) && isStr(r.id) && isStr(r.label) && isStr(r.color) && Array.isArray(r.items) && r.items.every((i) => isRecord(i) && isStr(i.id) && isLocalSrc(i.src)),
        ) &&
        isNum(p.iconSize) &&
        isNum(p.gap)
      )
    default:
      return false
  }
}

/** Validates a document. Returns null if it isn't one at all; otherwise the usable part. */
export function sanitizeDoc(raw: unknown): { doc: Doc; dropped: number } | null {
  if (!isRecord(raw) || !isRecord(raw.artboard) || !Array.isArray(raw.objects)) return null
  const a = raw.artboard
  const fallback = emptyDoc().artboard
  const artboard = {
    width: isNum(a.width) && a.width > 0 ? a.width : fallback.width,
    height: isNum(a.height) && a.height > 0 ? a.height : fallback.height,
    background: isStr(a.background) ? a.background : fallback.background,
  }
  const objects = raw.objects.filter(isValidObject)
  // Duplicate ids would confuse selection; keep the first of each.
  const seen = new Set<string>()
  const unique = objects.filter((o) => !seen.has(o.id) && seen.add(o.id))
  return { doc: { artboard, objects: unique }, dropped: raw.objects.length - unique.length }
}
