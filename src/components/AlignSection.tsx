import { alignSelection, distributeSelection } from '../lib/selectionActions.ts'
import type { AlignMode } from '../lib/align.ts'

const ALIGN: { mode: AlignMode; label: string; title: string }[] = [
  { mode: 'left', label: '⇤', title: 'Align left' },
  { mode: 'hcenter', label: '↔', title: 'Align horizontal centers' },
  { mode: 'right', label: '⇥', title: 'Align right' },
  { mode: 'top', label: '⤒', title: 'Align top' },
  { mode: 'vcenter', label: '↕', title: 'Align vertical centers' },
  { mode: 'bottom', label: '⤓', title: 'Align bottom' },
]

const btn = 'rounded bg-neutral-900 py-1 text-xs text-neutral-300 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-900'

/** Align buttons (to the selection, or to the artboard for one object) and distribute (3+). */
export default function AlignSection({ count }: { count: number }) {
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
      <div className="grid grid-cols-2 gap-1" role="group" aria-label="Distribute">
        <button type="button" className={btn} disabled={count < 3} onClick={() => distributeSelection('horizontal')}>
          Distribute H
        </button>
        <button type="button" className={btn} disabled={count < 3} onClick={() => distributeSelection('vertical')}>
          Distribute V
        </button>
      </div>
    </div>
  )
}
