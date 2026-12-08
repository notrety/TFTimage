import type { AssetKind } from './tft.ts'

/** Fields shared by every object on the artboard. Plain, serializable data. */
export interface BaseObject {
  id: string
  x: number
  y: number
  width: number
  height: number
  /** Degrees, rotating around the object's top-left corner (Konva's default origin). */
  rotation: number
  /** Locked objects can't be selected on the canvas, moved or deleted. */
  locked?: boolean
  /** Hidden objects aren't drawn on the canvas or in exports. */
  hidden?: boolean
}

/** Which library asset an object came from. */
export interface AssetRef {
  kind: AssetKind
  id: string
  name: string
}

export interface ImageObject extends BaseObject {
  type: 'image'
  props: {
    /** Must be a same-origin path (e.g. `/assets/tft/items/x.png`) so export isn't tainted. */
    src: string
    asset?: AssetRef
  }
}

export type StarLevel = 0 | 1 | 2 | 3

export interface ChampionProps {
  src: string
  asset: AssetRef
  cost: number
  /** In artboard pixels; 0 hides the border. */
  borderWidth: number
  rounded: boolean
  /** 0 = no stars shown. */
  stars: StarLevel
}

export interface ChampionObject extends BaseObject {
  type: 'champion'
  props: ChampionProps
}

export type TextAlign = 'left' | 'center' | 'right'

export interface TextProps {
  text: string
  fontFamily: string
  fontSize: number
  fill: string
  bold: boolean
  italic: boolean
  align: TextAlign
  /** Multiple of the font size. */
  lineHeight: number
  /** Visible outline thickness in artboard pixels; 0 = no outline. */
  outlineWidth: number
  outlineColor: string
  shadowEnabled: boolean
  shadowColor: string
  shadowBlur: number
  shadowOffsetX: number
  shadowOffsetY: number
  /** 0-1. */
  shadowOpacity: number
}

/**
 * Text box. `width` is the wrapping width; `height` follows the text and is kept in sync
 * by TextNode (it's stored only so selection and alignment can use it).
 */
export interface TextObject extends BaseObject {
  type: 'text'
  props: TextProps
}

export interface RectProps {
  fill: string
  /** 0 = no stroke. */
  strokeWidth: number
  stroke: string
  cornerRadius: number
  /** 0-1. */
  opacity: number
}

/** Rectangle, e.g. a translucent panel behind text. */
export interface RectObject extends BaseObject {
  type: 'rect'
  props: RectProps
}

/** A library asset placed in a tier list row. */
export interface TierItem {
  id: string
  asset: AssetRef
  src: string
  /** Champions only: drives the cost-colored border. */
  cost?: number
}

export interface TierRow {
  id: string
  label: string
  color: string
  items: TierItem[]
}

export interface TierListProps {
  rows: TierRow[]
  /** Icon edge length in artboard pixels. */
  iconSize: number
  /** Space between icons and around them inside a row. */
  gap: number
  rowBackground: string
  labelFont: string
  labelTextColor: string
  labelWidth: number
}

/**
 * Tier list block, moved and resized as one object. `width` drives wrapping; `height`
 * follows the rows (computed by the layout and kept in sync by TierListNode).
 */
export interface TierListObject extends BaseObject {
  type: 'tierlist'
  props: TierListProps
}

export type CanvasObject = ImageObject | ChampionObject | TextObject | RectObject | TierListObject

/** Objects whose resize changes width only; their height follows their content. */
export const isWidthOnly = (o: CanvasObject) => o.type === 'text' || o.type === 'tierlist'

/** Geometry fields that drag/transform/properties edits are allowed to change. */
export type Geometry = Pick<BaseObject, 'x' | 'y' | 'width' | 'height' | 'rotation'>

export interface Artboard {
  width: number
  height: number
  background: string
}
