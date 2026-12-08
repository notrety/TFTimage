import { useEditorStore } from '../store/editorStore.ts'
import { isWidthOnly, type Geometry } from '../types/canvas.ts'
import { objectLabel } from '../lib/objectLabel.ts'
import { deleteSelection } from '../lib/selectionActions.ts'
import NumberField from './NumberField.tsx'
import ChampionProperties from './ChampionProperties.tsx'
import TextProperties from './TextProperties.tsx'
import RectProperties from './RectProperties.tsx'
import TierListProperties from './TierListProperties.tsx'
import ArrangeSection from './ArrangeSection.tsx'
import AlignSection from './AlignSection.tsx'
import LayersList from './LayersList.tsx'

const heading = 'mb-2 text-xs font-semibold tracking-wide text-neutral-400 uppercase'

export default function PropertiesPanel() {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const objects = useEditorStore((s) => s.objects)
  const artboard = useEditorStore((s) => s.artboard)
  const updateGeometry = useEditorStore((s) => s.updateGeometry)

  const selected = objects.filter((o) => selectedIds.includes(o.id))
  const single = selected.length === 1 ? selected[0] : null
  const set = (changes: Partial<Geometry>) => single && updateGeometry([{ id: single.id, changes }])
  const label = single && objectLabel(single)

  return (
    <aside className="w-64 shrink-0 space-y-3 overflow-y-auto border-l border-neutral-700 bg-neutral-800 p-3">
      <h2 className={heading}>Properties</h2>

      {selected.length === 0 && (
        <div className="space-y-1 text-sm text-neutral-400">
          <p>
            Artboard: {artboard.width} × {artboard.height}
          </p>
          <p className="text-neutral-500">Select an object to edit it. Shift-click or drag a box to select several.</p>
        </div>
      )}

      {single && label && (
        <div className="space-y-2">
          <p className="truncate text-sm text-neutral-200">
            {label.name}
            {label.kind && <span className="ml-1 text-xs text-neutral-500 capitalize">{label.kind}</span>}
            {single.locked && <span className="ml-1 text-xs text-amber-400">locked</span>}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="X" value={single.x} onCommit={(x) => set({ x })} />
            <NumberField label="Y" value={single.y} onCommit={(y) => set({ y })} />
            <NumberField label="W" value={single.width} onCommit={(width) => set({ width: Math.max(1, width) })} />
            {/* Text boxes and tier lists: height follows the content. */}
            {!isWidthOnly(single) && (
              <NumberField label="H" value={single.height} onCommit={(height) => set({ height: Math.max(1, height) })} />
            )}
            <NumberField label="R°" value={single.rotation} onCommit={(rotation) => set({ rotation })} />
          </div>
          {single.type === 'champion' && <ChampionProperties object={single} />}
          {single.type === 'text' && <TextProperties object={single} />}
          {single.type === 'rect' && <RectProperties object={single} />}
          {single.type === 'tierlist' && <TierListProperties object={single} />}
        </div>
      )}

      {selected.length > 1 && <p className="text-sm text-neutral-300">{selected.length} objects selected</p>}

      {selected.length > 0 && (
        <>
          <ArrangeSection selected={selected} />
          <AlignSection count={selected.length} />
          <button
            type="button"
            onClick={deleteSelection}
            disabled={selected.every((o) => o.locked)}
            className="w-full rounded bg-red-600/80 px-3 py-1 text-sm text-white hover:bg-red-600 disabled:opacity-40"
          >
            Delete
          </button>
        </>
      )}

      <LayersList />
    </aside>
  )
}
