import type { TierRow } from '../types/canvas.ts'
import { moveTierRow, removeTierRow, updateTierRow } from '../lib/tierListOps.ts'

interface Props {
  tierId: string
  row: TierRow
  index: number
  count: number
}

const iconBtn = 'w-6 shrink-0 rounded bg-neutral-900 py-0.5 text-xs text-neutral-300 hover:bg-neutral-700 disabled:opacity-30'

/** One row in the tier list editor: label, color, move up/down, remove. */
export default function TierRowEditor({ tierId, row, index, count }: Props) {
  return (
    <li className="flex items-center gap-1">
      <input
        type="color"
        value={row.color}
        onChange={(e) => updateTierRow(tierId, row.id, { color: e.target.value })}
        aria-label={`Row ${index + 1} color`}
        className="h-6 w-7 shrink-0 cursor-pointer rounded border border-neutral-600 bg-transparent"
      />
      <input
        type="text"
        value={row.label}
        onChange={(e) => updateTierRow(tierId, row.id, { label: e.target.value })}
        aria-label={`Row ${index + 1} label`}
        className="min-w-0 flex-1 rounded bg-neutral-900 px-1.5 py-0.5 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
      />
      <span className="w-5 shrink-0 text-center text-[10px] text-neutral-500" title="Icons in this row">
        {row.items.length}
      </span>
      <button type="button" className={iconBtn} disabled={index === 0} onClick={() => moveTierRow(tierId, row.id, -1)} aria-label={`Move row ${row.label} up`}>
        ↑
      </button>
      <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => moveTierRow(tierId, row.id, 1)} aria-label={`Move row ${row.label} down`}>
        ↓
      </button>
      <button type="button" className={iconBtn} disabled={count <= 1} onClick={() => removeTierRow(tierId, row.id)} aria-label={`Remove row ${row.label}`}>
        ✕
      </button>
    </li>
  )
}
