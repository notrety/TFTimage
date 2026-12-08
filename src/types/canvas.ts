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

export type CanvasObject = ImageObject | ChampionObject

/** Geometry fields that drag/transform/properties edits are allowed to change. */
export type Geometry = Pick<BaseObject, 'x' | 'y' | 'width' | 'height' | 'rotation'>

export interface Artboard {
  width: number
  height: number
  background: string
}
