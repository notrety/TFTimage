import { useEditorStore } from '../store/editorStore.ts'
import { findAsset } from '../data/tftData.ts'
import type { AssetKind } from '../types/tft.ts'
import type { CanvasObject, TierListProps } from '../types/canvas.ts'
import { DEFAULT_TIERS, newRow } from './tierListOps.ts'
import { layoutTierList } from './tierLayout.ts'
import { DEFAULT_FONT } from './fonts.ts'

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

const DEFAULT_TEXT_WIDTH = 800

/** Adds a text box at the artboard center, selects it and starts editing it. */
export function addText() {
  const { artboard, addObject, setEditingId } = useEditorStore.getState()
  const fontSize = 72
  const lineHeight = 1.2
  const height = fontSize * lineHeight // corrected by TextNode once measured
  const id = crypto.randomUUID()
  addObject({
    id,
    type: 'text',
    x: (artboard.width - DEFAULT_TEXT_WIDTH) / 2,
    y: (artboard.height - height) / 2,
    width: DEFAULT_TEXT_WIDTH,
    height,
    rotation: 0,
    props: {
      text: 'Your text',
      fontFamily: DEFAULT_FONT,
      fontSize,
      fill: '#ffffff',
      bold: true,
      italic: false,
      align: 'center',
      lineHeight,
      // White with a dark outline reads on light, dark and busy backgrounds.
      outlineWidth: 4,
      outlineColor: '#111111',
      shadowEnabled: false,
      shadowColor: '#000000',
      shadowBlur: 12,
      shadowOffsetX: 4,
      shadowOffsetY: 4,
      shadowOpacity: 0.6,
    },
  })
  setEditingId(id)
}

/** Adds a translucent dark panel (handy behind text) at the artboard center. */
export function addRect() {
  const { artboard, addObject } = useEditorStore.getState()
  const width = 600
  const height = 300
  addObject({
    id: crypto.randomUUID(),
    type: 'rect',
    x: (artboard.width - width) / 2,
    y: (artboard.height - height) / 2,
    width,
    height,
    rotation: 0,
    props: { fill: '#000000', strokeWidth: 0, stroke: '#ffffff', cornerRadius: 24, opacity: 0.6 },
  })
}

/** Adds a tier list (rows S-D) centered on the artboard. */
export function addTierList() {
  const { artboard, addObject } = useEditorStore.getState()
  const props: TierListProps = {
    rows: DEFAULT_TIERS.map(([label, color]) => newRow(label, color)),
    iconSize: 96,
    gap: 8,
    rowBackground: '#1f2430',
    labelFont: 'Bebas Neue',
    labelTextColor: '#111111',
    labelWidth: 140,
  }
  const width = Math.min(1400, artboard.width - 80)
  const height = layoutTierList(props, width).height
  addObject({
    id: crypto.randomUUID(),
    type: 'tierlist',
    x: (artboard.width - width) / 2,
    y: Math.max(20, (artboard.height - height) / 2),
    width,
    height,
    rotation: 0,
    props,
  })
}
