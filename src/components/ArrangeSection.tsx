import { useEditorStore, type ReorderMode } from '../store/editorStore.ts'
import { toggleSelectionFlag } from '../lib/selectionActions.ts'
import type { CanvasObject } from '../types/canvas.ts'

const ORDER: { mode: ReorderMode; label: string; title: string }[] = [
  { mode: 'front', label: 'Front', title: 'Bring to front (Ctrl+Shift+])' },
  { mode: 'forward', label: 'Fwd', title: 'Bring forward (Ctrl+])' },
  { mode: 'backward', label: 'Bwd', title: 'Send backward (Ctrl+[)' },
  { mode: 'back', label: 'Back', title: 'Send to back (Ctrl+Shift+[)' },
]

const btn = 'rounded bg-neutral-900 py-1 text-xs text-neutral-300 hover:bg-neutral-700'

/** Stacking order, lock and hide for the selection. */
export default function ArrangeSection({ selected }: { selected: CanvasObject[] }) {
  const reorder = useEditorStore((s) => s.reorder)
  const ids = selected.map((o) => o.id)
  const allLocked = selected.every((o) => o.locked)
  const allHidden = selected.every((o) => o.hidden)

  return (
    <div className="space-y-2 border-t border-neutral-700 pt-3">
      <p className="text-xs font-semibold text-neutral-400">Arrange</p>
      <div className="grid grid-cols-4 gap-1" role="group" aria-label="Layer order">
        {ORDER.map((o) => (
          <button key={o.mode} type="button" title={o.title} className={btn} onClick={() => reorder(ids, o.mode)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" aria-pressed={allLocked} className={btn} onClick={() => toggleSelectionFlag('locked', ids)}>
          {allLocked ? 'Unlock' : 'Lock'}
        </button>
        <button type="button" aria-pressed={allHidden} className={btn} onClick={() => toggleSelectionFlag('hidden', ids)}>
          {allHidden ? 'Show' : 'Hide'}
        </button>
      </div>
    </div>
  )
}
