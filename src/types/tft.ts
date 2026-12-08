/** Shapes of src/data/tft.json, written by scripts/fetch-tft-data.ts from Riot's Data Dragon. */
export interface TftChampion {
  id: string
  name: string
  /** 1-5, or 7 for special units. Drives the border color (7 = prismatic). */
  cost: number
  icon: string
}

export type ItemCategory = 'component' | 'completed' | 'support' | 'radiant' | 'emblem' | 'artifact' | 'special'

export interface TftItem {
  id: string
  name: string
  category: ItemCategory
  icon: string
}

export type AugmentTier = 'silver' | 'gold' | 'prismatic'

export interface TftAugment {
  id: string
  name: string
  icon: string
  /** Read from the icon's colors by the fetch script; missing if it couldn't be read. */
  tier?: AugmentTier
}

export interface TftTrait {
  id: string
  name: string
  icon: string
}

export interface TftData {
  set: number
  patch: string
  /** Data Dragon version the data and icons came from. */
  version: string
  champions: TftChampion[]
  items: TftItem[]
  augments: TftAugment[]
  traits: TftTrait[]
}

export type AssetKind = 'champion' | 'item' | 'augment' | 'trait'
