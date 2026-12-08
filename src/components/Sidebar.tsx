import { useMemo, useState } from 'react'
import { tft, type AssetEntry } from '../data/tftData.ts'
import type { AugmentTier, ItemCategory, TftAugment } from '../types/tft.ts'
import { AUGMENT_TIER_CSS, AUGMENT_TIERS, costCss } from '../lib/tftStyle.ts'
import AssetGrid from './AssetGrid.tsx'
import CostFilter from './CostFilter.tsx'
import TierFilter from './TierFilter.tsx'
import { SCROLL_ROOT_ATTR } from './LazyIcon.tsx'

const TABS = ['Champions', 'Items', 'Augments', 'Traits'] as const
type Tab = (typeof TABS)[number]
type AugmentSort = 'tier' | 'name'
type Section = { label?: string; assets: (AssetEntry & { border?: string })[] }

const ITEM_SECTIONS: { category: ItemCategory; label: string }[] = [
  { category: 'component', label: 'Components' },
  { category: 'completed', label: 'Completed' },
  { category: 'support', label: 'Support' },
  { category: 'emblem', label: 'Emblems & Tactician' },
  { category: 'artifact', label: 'Artifacts' },
  { category: 'radiant', label: 'Radiant' },
  { category: 'special', label: 'Set mechanics' },
]

const matches = (query: string, ...fields: string[]) =>
  !query || fields.some((f) => f.toLowerCase().includes(query))

const toggle = <T,>(set: ReadonlySet<T>, value: T) => {
  const next = new Set(set)
  if (next.has(value)) next.delete(value)
  else next.add(value)
  return next
}

const augmentEntry = (a: TftAugment) => ({ ...a, kind: 'augment' as const, border: a.tier && AUGMENT_TIER_CSS[a.tier] })

export default function Sidebar() {
  const [tab, setTab] = useState<Tab>('Champions')
  const [search, setSearch] = useState('')
  const [costs, setCosts] = useState<ReadonlySet<number>>(new Set())
  const [tiers, setTiers] = useState<ReadonlySet<AugmentTier>>(new Set())
  const [augmentSort, setAugmentSort] = useState<AugmentSort>('tier')
  const query = search.trim().toLowerCase()

  // Each section is a heading (or none) plus its assets.
  const sections = useMemo((): Section[] => {
    switch (tab) {
      case 'Champions':
        return [
          {
            assets: tft.champions
              .filter((c) => (costs.size === 0 || costs.has(c.cost)) && matches(query, c.name))
              .map((c) => ({ ...c, kind: 'champion' as const, border: costCss(c.cost) })),
          },
        ]
      case 'Items':
        return ITEM_SECTIONS.map(({ category, label }) => ({
          label,
          assets: tft.items
            .filter((i) => i.category === category && matches(query, i.name))
            .map((i) => ({ ...i, kind: 'item' as const })),
        })).filter((s) => s.assets.length > 0)
      case 'Augments': {
        const shown = tft.augments.filter((a) => (tiers.size === 0 || (a.tier && tiers.has(a.tier))) && matches(query, a.name))
        if (augmentSort === 'name') return [{ assets: shown.map(augmentEntry) }]
        // By tier: Silver, Gold, Prismatic sections (each A-Z), then any without a tier.
        const byTier: Section[] = AUGMENT_TIERS.map(({ tier, label }) => ({
          label,
          assets: shown.filter((a) => a.tier === tier).map(augmentEntry),
        }))
        byTier.push({ label: 'Other', assets: shown.filter((a) => !a.tier).map(augmentEntry) })
        return byTier.filter((s) => s.assets.length > 0)
      }
      case 'Traits':
        return [{ assets: tft.traits.filter((t) => matches(query, t.name)).map((t) => ({ ...t, kind: 'trait' as const })) }]
    }
  }, [tab, query, costs, tiers, augmentSort])

  const total = sections.reduce((n, s) => n + s.assets.length, 0)

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-neutral-700 bg-neutral-800">
      <nav className="grid grid-cols-4 border-b border-neutral-700 text-xs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-2 ${t === tab ? 'bg-neutral-700 text-white' : 'text-neutral-400 hover:text-neutral-200'}`}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="space-y-2 p-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${tab.toLowerCase()}…`}
          className="w-full rounded bg-neutral-900 px-2 py-1 text-sm placeholder:text-neutral-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        />
        {tab === 'Champions' && <CostFilter selected={costs} onToggle={(c) => setCosts((prev) => toggle(prev, c))} />}
        {tab === 'Augments' && (
          <>
            <TierFilter selected={tiers} onToggle={(t) => setTiers((prev) => toggle(prev, t))} />
            <label className="flex items-center gap-2 text-xs text-neutral-400">
              Sort
              <select
                value={augmentSort}
                onChange={(e) => setAugmentSort(e.target.value as AugmentSort)}
                aria-label="Sort augments"
                className="flex-1 rounded bg-neutral-900 px-2 py-0.5 text-xs text-neutral-200 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                <option value="tier">By tier (Silver → Prismatic)</option>
                <option value="name">A–Z</option>
              </select>
            </label>
          </>
        )}
      </div>
      <div {...{ [SCROLL_ROOT_ATTR]: '' }} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 pb-2">
        {sections.map((s, i) => (
          <section key={s.label ?? i}>
            {s.label && (
              <h3 className="mb-1 text-[11px] font-semibold tracking-wide text-neutral-400 uppercase">
                {s.label} <span className="font-normal text-neutral-500">{s.assets.length}</span>
              </h3>
            )}
            <AssetGrid assets={s.assets} />
          </section>
        ))}
        {total === 0 && <p className="py-6 text-center text-sm text-neutral-500">No matches.</p>}
      </div>
      <p className="border-t border-neutral-700 px-2 py-1 text-[11px] text-neutral-500">
        Set {tft.set} · Patch {tft.patch} · {total} shown · click or drag to add
      </p>
    </aside>
  )
}
