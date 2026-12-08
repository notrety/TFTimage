import type { MouseEvent } from 'react'
import { useEditorStore } from '../store/editorStore.ts'
import { objectLabel } from '../lib/objectLabel.ts'
import { toggleSelectionFlag } from '../lib/selectionActions.ts'

const iconBtn = 'w-6 shrink-0 rounded text-center text-xs hover:bg-neutral-600'

/** All objects, top of the stack first. Click selects (Shift adds); 👁 hides, 🔒 locks. */
export default function LayersList() {
  const objects = useEditorStore((s) => s.objects)
  const selectedIds = useEditorStore((s) => s.selectedIds)

  const select = (id: string, e: MouseEvent) => {
    const store = useEditorStore.getState()
    if (e.shiftKey) store.pressObject(id, true)
    else store.setSelection([id])
  }

  return (
    <div className="space-y-1 border-t border-neutral-700 pt-3">
      <p className="text-xs font-semibold text-neutral-400">Layers</p>
      {objects.length === 0 && <p className="text-xs text-neutral-500">No objects yet.</p>}
      <ul className="space-y-0.5" aria-label="Layers">
        {[...objects].reverse().map((o) => {
          const selected = selectedIds.includes(o.id)
          const { name, kind } = objectLabel(o)
          return (
            <li
              key={o.id}
              aria-selected={selected}
              className={`flex items-center gap-1 rounded px-1 py-0.5 text-xs ${selected ? 'bg-blue-600/40 text-white' : 'text-neutral-300 hover:bg-neutral-700'}`}
            >
              <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={(e) => select(o.id, e)} title={name}>
                <span className={o.hidden ? 'opacity-40' : ''}>{name}</span>
                {kind && <span className="ml-1 text-neutral-500">{kind}</span>}
              </button>
              <button
                type="button"
                className={`${iconBtn} ${o.hidden ? 'opacity-40' : ''}`}
                title={o.hidden ? 'Show' : 'Hide'}
                aria-label={`${o.hidden ? 'Show' : 'Hide'} ${name}`}
                aria-pressed={!!o.hidden}
                onClick={() => toggleSelectionFlag('hidden', [o.id])}
              >
                👁
              </button>
              <button
                type="button"
                className={`${iconBtn} ${o.locked ? '' : 'opacity-30'}`}
                title={o.locked ? 'Unlock' : 'Lock'}
                aria-label={`${o.locked ? 'Unlock' : 'Lock'} ${name}`}
                aria-pressed={!!o.locked}
                onClick={() => toggleSelectionFlag('locked', [o.id])}
              >
                🔒
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
