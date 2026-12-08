import type { CanvasObject } from '../types/canvas.ts'
import ImageNode from './ImageNode.tsx'
import ChampionNode from './ChampionNode.tsx'
import TextNode from './TextNode.tsx'
import RectNode from './RectNode.tsx'
import TierListNode from './TierListNode.tsx'

/** Renders a canvas object from its plain data. One branch per object type. */
export default function ObjectNode({ object }: { object: CanvasObject }) {
  switch (object.type) {
    case 'image':
      return <ImageNode object={object} />
    case 'champion':
      return <ChampionNode object={object} />
    case 'text':
      return <TextNode object={object} />
    case 'rect':
      return <RectNode object={object} />
    case 'tierlist':
      return <TierListNode object={object} />
  }
}
