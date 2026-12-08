import { Line } from 'react-konva'
import { useViewStore } from '../store/viewStore.ts'
import { useEditorStore } from '../store/editorStore.ts'

const GUIDE_COLOR = '#ff3ea5'

/** Snap guide lines across the artboard while dragging. */
export default function SnapGuides() {
  const guides = useViewStore((s) => s.guides)
  const { width, height } = useEditorStore((s) => s.artboard)
  return (
    <>
      {guides.x.map((x) => (
        <Line key={`x${x}`} points={[x, 0, x, height]} stroke={GUIDE_COLOR} strokeWidth={1} strokeScaleEnabled={false} listening={false} />
      ))}
      {guides.y.map((y) => (
        <Line key={`y${y}`} points={[0, y, width, y]} stroke={GUIDE_COLOR} strokeWidth={1} strokeScaleEnabled={false} listening={false} />
      ))}
    </>
  )
}
