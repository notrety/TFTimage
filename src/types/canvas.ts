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

export interface ImageObject extends BaseObject {
  type: 'image'
  props: {
    /** Must be a same-origin path (e.g. `/placeholder.png`) so export isn't tainted. */
    src: string
  }
}

export type CanvasObject = ImageObject

/** Geometry fields that drag/transform/properties edits are allowed to change. */
export type Geometry = Pick<BaseObject, 'x' | 'y' | 'width' | 'height' | 'rotation'>

export interface Artboard {
  width: number
  height: number
  background: string
}
