import { Group, Star } from 'react-konva'
import { STAR_COLORS } from '../lib/tftStyle.ts'

interface Props {
  count: number
  /** Width of the icon the stars sit above; stars are centered on it. */
  width: number
}

/** A row of stars drawn just above the icon (negative y), like the in-game star level. */
export default function StarRow({ count, width }: Props) {
  const size = Math.max(8, width * 0.2)
  const gap = size * 0.05
  const rowWidth = count * size + (count - 1) * gap
  const startX = (width - rowWidth) / 2 + size / 2
  const color = STAR_COLORS[count] ?? STAR_COLORS[1]

  return (
    <Group y={-size * 0.55} listening={false}>
      {Array.from({ length: count }, (_, i) => (
        <Star
          key={i}
          x={startX + i * (size + gap)}
          y={0}
          numPoints={5}
          innerRadius={size * 0.24}
          outerRadius={size * 0.52}
          fill={color}
          stroke="#1a1a1a"
          strokeWidth={Math.max(1, size * 0.07)}
          lineJoin="round"
        />
      ))}
    </Group>
  )
}
