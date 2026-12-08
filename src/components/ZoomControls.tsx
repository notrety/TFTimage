import { useViewStore } from '../store/viewStore.ts'

const STEP = 1.25
const btn = 'px-2 py-1 hover:bg-neutral-700 rounded'

export default function ZoomControls() {
  const zoom = useViewStore((s) => s.zoom)
  const zoomTo = useViewStore((s) => s.zoomTo)
  const fitToScreen = useViewStore((s) => s.fitToScreen)

  return (
    <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded bg-neutral-800/90 p-1 text-sm shadow">
      <button type="button" className={btn} onClick={() => zoomTo(zoom / STEP)} title="Zoom out">
        −
      </button>
      <button type="button" className={`${btn} w-14 tabular-nums`} onClick={() => zoomTo(1)} title="Zoom to 100%">
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className={btn} onClick={() => zoomTo(zoom * STEP)} title="Zoom in">
        +
      </button>
      <button type="button" className={btn} onClick={fitToScreen} title="Fit artboard to screen">
        Fit
      </button>
    </div>
  )
}
