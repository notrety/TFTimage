import type { CanvasObject } from '../types/canvas.ts'

/** Display name for an object, e.g. in the properties header and the layers list. */
export function objectLabel(o: CanvasObject): { name: string; kind?: string } {
  switch (o.type) {
    case 'text': {
      const firstLine = o.props.text.split('\n')[0].trim()
      return { name: firstLine || 'Text', kind: 'text' }
    }
    case 'rect':
      return { name: 'Rectangle', kind: 'shape' }
    case 'tierlist':
      return { name: 'Tier list', kind: `${o.props.rows.length} rows` }
    default:
      return { name: o.props.asset?.name ?? 'Image', kind: o.props.asset?.kind }
  }
}
