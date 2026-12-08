import { COSTS, costBorderBackground, costCss } from '../lib/tftStyle.ts'

interface Props {
  selected: ReadonlySet<number>
  onToggle: (cost: number) => void
}

/** Toggle buttons for champion cost (7 = prismatic units). Nothing selected means all costs. */
export default function CostFilter({ selected, onToggle }: Props) {
  return (
    <div className="flex gap-1" role="group" aria-label="Filter by cost">
      {COSTS.map((cost) => {
        const on = selected.has(cost)
        return (
          <button
            key={cost}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(cost)}
            className={`flex-1 rounded border-2 border-transparent py-0.5 text-xs font-semibold ${on ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-200'}`}
            style={{ background: on ? costCss(cost) : costBorderBackground(cost, '#262626') }}
          >
            {cost}
          </button>
        )
      })}
    </div>
  )
}
