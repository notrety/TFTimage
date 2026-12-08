import { useState } from 'react'
import { alignSelection, autoSpaceSelection, distributeSelection } from '../lib/selectionActions.ts'
import type { AlignMode } from '../lib/align.ts'
import NumberField from './NumberField.tsx'

const ALIGN: { mode: AlignMode; label: string; title: string }[] = [
  { mode: 'left', label: '⇤', title: 'Align left' },
  { mode: 'hcenter', label: '↔', title: 'Align horizontal centers' },
  { mode: 'right', label: '⇥', title: 'Align right' },
  { mode: 'top', label: '⤒', title: 'Align top' },
  { mode: 'vcenter', label: '↕', title: 'Align vertical centers' },
  { mode: 'bottom', label: '⤓', title: 'Align bottom' },
]

const DEFAULT_GAP = 24
const btn = 'rounded bg-neutral-900 py-1 text-xs text-neutral-300 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-900'

/**
 * Align (to the selection, or to the artboard for one object), auto space (2+: exact gap,
 * keeping order) and distribute (3+: equal gaps between the outermost two).
 */
export default function AlignSection({ count }: { count: number }) {
  const [gap, setGap] = useState(DEFAULT_GAP)
  const canSpace = count >= 2

  return (
    <div className="space-y-2 border-t border-neutral-700 pt-3">
      <p className="text-xs font-semibold text-neutral-400">Align {count === 1 ? 'to artboard' : 'selection'}</p>
      <div className="grid grid-cols-6 gap-1" role="group" aria-label="Align">
        {ALIGN.map((a) => (
          <button key={a.mode} type="button" title={a.title} aria-label={a.title} className={btn} onClick={() => alignSelection(a.mode)}>
            {a.label}
          </button>
        ))}
      </div>

      {canSpace && (
        <div className="space-y-1" role="group" aria-label="Spacing">
          <p className="text-xs font-semibold text-neutral-400">Space evenly</p>
          <div className="grid grid-cols-[1fr_auto] gap-1">
            <NumberField label="Gap" value={gap} onCommit={(v) => setGap(Math.round(v))} />
            <button
              type="button"
              className={`${btn} bg-blue-600 px-2 text-white hover:bg-blue-500`}
              title="Line the selection up in a row or column (whichever it's closer to) with this gap"
              onClick={() => autoSpaceSelection(gap)}
            >
              Auto space
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button type="button" className={btn} title="Space as a row with this gap" onClick={() => autoSpaceSelection(gap, 'horizontal')}>
              ↔ Row
            </button>
            <button type="button" className={btn} title="Space as a column with this gap" onClick={() => autoSpaceSelection(gap, 'vertical')}>
              ↕ Column
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1" role="group" aria-label="Distribute">
        <button type="button" className={btn} disabled={count < 3} title="Equal gaps; the outermost two stay put" onClick={() => distributeSelection('horizontal')}>
          Distribute H
        </button>
        <button type="button" className={btn} disabled={count < 3} title="Equal gaps; the outermost two stay put" onClick={() => distributeSelection('vertical')}>
          Distribute V
        </button>
      </div>
    </div>
  )
}
