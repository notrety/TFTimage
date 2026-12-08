import { useEditorStore } from '../store/editorStore.ts'
import { findAsset } from '../data/tftData.ts'
import type { AssetKind } from '../types/tft.ts'
import type { CanvasObject, TierListObject, TierListProps, TierRow } from '../types/canvas.ts'
import { boundingBox } from './geometry.ts'
import { layoutTierList, locateTierSlot } from './tierLayout.ts'

/** Default rows: S red, A orange, B yellow, C green, D blue. */
export const DEFAULT_TIERS: [string, string][] = [
  ['S', '#ff5a5f'],
  ['A', '#ff9f43'],
  ['B', '#ffd23f'],
  ['C', '#5fd068'],
  ['D', '#4d96ff'],
]

export const newRow = (label: string, color: string): TierRow => ({ id: crypto.randomUUID(), label, color, items: [] })

/** Applies a change to one tier list's props as one undo step (or merged, with `coalesce`). */
export function updateTierList(id: string, change: (props: TierListProps) => TierListProps, coalesce?: string) {
  useEditorStore
    .getState()
    .updateObject(id, (o) => (o.type === 'tierlist' ? { ...o, props: change(o.props) } : o), coalesce ? { coalesce } : undefined)
}

const mapRow = (props: TierListProps, rowId: string, change: (row: TierRow) => TierRow): TierListProps => ({
  ...props,
  rows: props.rows.map((r) => (r.id === rowId ? change(r) : r)),
})

export function addTierItem(tierId: string, rowIndex: number, index: number, kind: AssetKind, assetId: string) {
  const asset = findAsset(kind, assetId)
  if (!asset) return
  updateTierList(tierId, (p) => {
    const row = p.rows[rowIndex]
    const items = [...row.items]
    items.splice(index, 0, {
      id: crypto.randomUUID(),
      asset: { kind, id: assetId, name: asset.name },
      src: asset.icon,
      cost: asset.cost,
    })
    return mapRow(p, row.id, (r) => ({ ...r, items }))
  })
}

/** Moves an icon to another slot (same or different row). */
export function moveTierItem(tierId: string, itemId: string, toRow: number, toIndex: number) {
  updateTierList(tierId, (p) => {
    const fromRow = p.rows.findIndex((r) => r.items.some((i) => i.id === itemId))
    if (fromRow < 0) return p
    const fromIndex = p.rows[fromRow].items.findIndex((i) => i.id === itemId)
    // Dropping an icon where it already is changes nothing (and isn't an undo step).
    const target = fromRow === toRow && toIndex > fromIndex ? toIndex - 1 : toIndex
    if (fromRow === toRow && target === fromIndex) return p
    const item = p.rows[fromRow].items[fromIndex]
    const rows = p.rows.map((r) => ({ ...r, items: r.items.filter((i) => i.id !== itemId) }))
    rows[toRow].items.splice(target, 0, item)
    return { ...p, rows }
  })
}

export function removeTierItem(tierId: string, itemId: string) {
  updateTierList(tierId, (p) => ({ ...p, rows: p.rows.map((r) => ({ ...r, items: r.items.filter((i) => i.id !== itemId) })) }))
}

export function updateTierRow(tierId: string, rowId: string, changes: Partial<Pick<TierRow, 'label' | 'color'>>) {
  updateTierList(tierId, (p) => mapRow(p, rowId, (r) => ({ ...r, ...changes })), `tierrow:${rowId}:${Object.keys(changes).join()}`)
}

export function addTierRow(tierId: string) {
  updateTierList(tierId, (p) => ({ ...p, rows: [...p.rows, newRow('New', '#9aa0a6')] }))
}

export function removeTierRow(tierId: string, rowId: string) {
  updateTierList(tierId, (p) => (p.rows.length > 1 ? { ...p, rows: p.rows.filter((r) => r.id !== rowId) } : p))
}

export function moveTierRow(tierId: string, rowId: string, delta: -1 | 1) {
  updateTierList(tierId, (p) => {
    const i = p.rows.findIndex((r) => r.id === rowId)
    const j = i + delta
    if (i < 0 || j < 0 || j >= p.rows.length) return p
    const rows = [...p.rows]
    ;[rows[i], rows[j]] = [rows[j], rows[i]]
    return { ...p, rows }
  })
}

/** Converts an artboard point into a tier list's local (unrotated) coordinates. */
export function toTierLocal(o: TierListObject, px: number, py: number) {
  const rad = (-o.rotation * Math.PI) / 180
  const dx = px - o.x
  const dy = py - o.y
  return { x: dx * Math.cos(rad) - dy * Math.sin(rad), y: dx * Math.sin(rad) + dy * Math.cos(rad) }
}

/**
 * The slot under an artboard point in the topmost visible, unlocked tier list, if any.
 * Used to drop library assets straight into a row.
 */
export function findTierSlotAt(objects: CanvasObject[], px: number, py: number) {
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i]
    if (o.hidden) continue
    const b = boundingBox(o)
    const insideBounds = px >= b.x && px <= b.x + b.width && py >= b.y && py <= b.y + b.height
    if (!insideBounds) continue
    if (o.type !== 'tierlist') return null // something else is on top here
    if (o.locked) return null
    const local = toTierLocal(o, px, py)
    const slot = locateTierSlot(o.props, layoutTierList(o.props, o.width), local.x, local.y)
    return slot ? { tierId: o.id, ...slot } : null
  }
  return null
}
