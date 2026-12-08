import type { AugmentTier } from '../types/tft.ts'
import { AUGMENT_TIER_CSS, AUGMENT_TIERS, paintBorderBackground } from '../lib/tftStyle.ts'

interface Props {
  selected: ReadonlySet<AugmentTier>
  onToggle: (tier: AugmentTier) => void
}

/** Toggle buttons for augment tier. Nothing selected means all tiers. */
export default function TierFilter({ selected, onToggle }: Props) {
  return (
    <div className="flex gap-1" role="group" aria-label="Filter by tier">
      {AUGMENT_TIERS.map(({ tier, label }) => {
        const on = selected.has(tier)
        return (
          <button
            key={tier}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(tier)}
            className={`flex-1 rounded border-2 border-transparent py-0.5 text-xs font-semibold ${on ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-200'}`}
            style={{ background: on ? AUGMENT_TIER_CSS[tier] : paintBorderBackground(AUGMENT_TIER_CSS[tier], '#262626') }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
