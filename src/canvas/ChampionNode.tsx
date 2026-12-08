import { Group, Image as KonvaImage, Rect } from 'react-konva'
import type { ChampionObject } from '../types/canvas.ts'
import { useImage } from '../lib/imageCache.ts'
import { costStrokeProps } from '../lib/tftStyle.ts'
import { useObjectInteraction } from './useObjectInteraction.ts'
import StarRow from './StarRow.tsx'

const ROUND_RATIO = 0.18

/** Champion icon with an optional cost-colored (or prismatic) border, rounded corners and star level. */
export default function ChampionNode({ object }: { object: ChampionObject }) {
  const image = useImage(object.props.src)
  const interaction = useObjectInteraction(object.id)
  const { width, height } = object
  const { borderWidth, rounded, stars, cost } = object.props
  const radius = rounded ? Math.min(width, height) * ROUND_RATIO : 0
  // Border sits inside the icon bounds so the object's size is the visible size.
  const bw = Math.min(borderWidth, Math.min(width, height) / 2)

  return (
    <Group {...interaction} x={object.x} y={object.y} width={width} height={height} rotation={object.rotation}>
      <KonvaImage image={image} width={width} height={height} cornerRadius={radius} />
      {bw > 0 && (
        <Rect
          x={bw / 2}
          y={bw / 2}
          width={width - bw}
          height={height - bw}
          cornerRadius={Math.max(0, radius - bw / 2)}
          {...costStrokeProps(cost, width - bw, height - bw)}
          strokeWidth={bw}
          listening={false}
        />
      )}
      {stars > 0 && <StarRow count={stars} width={width} />}
    </Group>
  )
}
