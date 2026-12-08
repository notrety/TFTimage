import { Rect } from 'react-konva'
import type { RectObject } from '../types/canvas.ts'
import { useObjectInteraction } from './useObjectInteraction.ts'

export default function RectNode({ object }: { object: RectObject }) {
  const interaction = useObjectInteraction(object)
  const p = object.props
  return (
    <Rect
      {...interaction}
      x={object.x}
      y={object.y}
      width={object.width}
      height={object.height}
      rotation={object.rotation}
      fill={p.fill}
      stroke={p.strokeWidth > 0 ? p.stroke : undefined}
      strokeWidth={p.strokeWidth}
      cornerRadius={Math.min(p.cornerRadius, object.width / 2, object.height / 2)}
      opacity={p.opacity}
    />
  )
}
