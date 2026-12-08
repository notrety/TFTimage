import { Image as KonvaImage } from 'react-konva'
import type { ImageObject } from '../types/canvas.ts'
import { useImage } from '../lib/imageCache.ts'
import { useObjectInteraction } from './useObjectInteraction.ts'

export default function ImageNode({ object }: { object: ImageObject }) {
  const image = useImage(object.props.src)
  const interaction = useObjectInteraction(object.id)

  return (
    <KonvaImage
      {...interaction}
      image={image}
      x={object.x}
      y={object.y}
      width={object.width}
      height={object.height}
      rotation={object.rotation}
    />
  )
}
