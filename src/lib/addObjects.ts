import { useEditorStore } from '../store/editorStore.ts'
import { findAsset } from '../data/tftData.ts'
import type { AssetKind } from '../types/tft.ts'
import type { CanvasObject } from '../types/canvas.ts'

/** Default on-artboard size per asset kind, in artboard pixels. */
const DEFAULT_SIZE: Record<AssetKind, number> = {
  champion: 160,
  item: 96,
  augment: 96,
  trait: 64,
}
const DEFAULT_BORDER = 6
const CASCADE_STEP = 24

/**
 * Adds a library asset centered on `at` (artboard coordinates). Without `at`, it goes to the
 * artboard center, nudged so repeated clicks don't stack exactly.
 */
export function addAsset(kind: AssetKind, id: string, at?: { x: number; y: number }) {
  const asset = findAsset(kind, id)
  if (!asset) return
  const { artboard, objects, addObject } = useEditorStore.getState()
  const size = DEFAULT_SIZE[kind]
  const offset = at ? 0 : (objects.length % 8) * CASCADE_STEP
  const center = at ?? { x: artboard.width / 2 + offset, y: artboard.height / 2 + offset }
  const base = {
    id: crypto.randomUUID(),
    x: center.x - size / 2,
    y: center.y - size / 2,
    width: size,
    height: size,
    rotation: 0,
  }
  const ref = { kind, id, name: asset.name }

  const object: CanvasObject =
    kind === 'champion'
      ? {
          ...base,
          type: 'champion',
          props: { src: asset.icon, asset: ref, cost: asset.cost ?? 1, borderWidth: DEFAULT_BORDER, rounded: false, stars: 0 },
        }
      : { ...base, type: 'image', props: { src: asset.icon, asset: ref } }
  addObject(object)
}
