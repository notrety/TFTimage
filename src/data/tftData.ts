import raw from './tft.json'
import type { AssetKind, TftData } from '../types/tft.ts'

/** Generated game data. Regenerate with `npm run fetch-data`. */
export const tft = raw as TftData

export interface AssetEntry {
  kind: AssetKind
  id: string
  name: string
  icon: string
}

const index = new Map<string, AssetEntry & { cost?: number }>()
for (const c of tft.champions) index.set(`champion:${c.id}`, { kind: 'champion', ...c })
for (const i of tft.items) index.set(`item:${i.id}`, { kind: 'item', ...i })
for (const a of tft.augments) index.set(`augment:${a.id}`, { kind: 'augment', ...a })
for (const t of tft.traits) index.set(`trait:${t.id}`, { kind: 'trait', ...t })

export function findAsset(kind: AssetKind, id: string) {
  return index.get(`${kind}:${id}`)
}
