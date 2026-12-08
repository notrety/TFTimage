import type { TierListObject, TierListProps } from '../types/canvas.ts'
import { FONT_OPTIONS } from '../lib/fonts.ts'
import { addTierRow, updateTierList } from '../lib/tierListOps.ts'
import NumberField from './NumberField.tsx'
import ColorField from './ColorField.tsx'
import TierRowEditor from './TierRowEditor.tsx'

const section = 'space-y-2 border-t border-neutral-700 pt-3'
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export default function TierListProperties({ object }: { object: TierListObject }) {
  const p = object.props
  const set = (changes: Partial<TierListProps>) =>
    updateTierList(object.id, (props) => ({ ...props, ...changes }), `tier:${object.id}:${Object.keys(changes).join()}`)

  return (
    <>
      <div className={section}>
        <p className="text-xs font-semibold text-neutral-400">Rows</p>
        <ul className="space-y-1" aria-label="Tier rows">
          {p.rows.map((row, i) => (
            <TierRowEditor key={row.id} tierId={object.id} row={row} index={i} count={p.rows.length} />
          ))}
        </ul>
        <button
          type="button"
          onClick={() => addTierRow(object.id)}
          className="w-full rounded bg-neutral-900 py-1 text-xs text-neutral-300 hover:bg-neutral-700"
        >
          + Add row
        </button>
        <p className="text-[11px] text-neutral-500">Drag icons from the library onto a row. Drag an icon out to remove it.</p>
      </div>

      <div className={section}>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Icon" value={p.iconSize} onCommit={(v) => set({ iconSize: clamp(Math.round(v), 16, 512) })} />
          <NumberField label="Gap" value={p.gap} onCommit={(v) => set({ gap: clamp(Math.round(v), 0, 100) })} />
          <NumberField label="Label W" value={p.labelWidth} onCommit={(v) => set({ labelWidth: clamp(Math.round(v), 40, 600) })} />
          <ColorField label="Row bg" value={p.rowBackground} onChange={(rowBackground) => set({ rowBackground })} />
        </div>
        <select
          value={p.labelFont}
          onChange={(e) => set({ labelFont: e.target.value })}
          aria-label="Label font"
          className="w-full rounded bg-neutral-900 px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
          style={{ fontFamily: `"${p.labelFont}"` }}
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: `"${f.family}"` }}>
              Label: {f.label}
            </option>
          ))}
        </select>
        <ColorField label="Label text" value={p.labelTextColor} onChange={(labelTextColor) => set({ labelTextColor })} />
      </div>
    </>
  )
}
