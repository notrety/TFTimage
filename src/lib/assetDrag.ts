import type { AssetKind } from '../types/tft.ts'

/** dataTransfer type for dragging a library asset onto the canvas. */
export const ASSET_MIME = 'application/x-tft-asset'

export interface AssetDragPayload {
  kind: AssetKind
  id: string
}

export function readAssetPayload(dt: DataTransfer): AssetDragPayload | null {
  const raw = dt.getData(ASSET_MIME)
  if (!raw) return null
  try {
    const p = JSON.parse(raw) as Partial<AssetDragPayload>
    return typeof p.kind === 'string' && typeof p.id === 'string' ? (p as AssetDragPayload) : null
  } catch {
    return null
  }
}
