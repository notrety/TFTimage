/**
 * Augment tier from its icon. Data Dragon has no tier field, but each tier has its own
 * glyph palette: silver = blue-gray, gold = gold, prismatic = pastel pink/purple + cyan.
 *
 * Calibrated on the 16.23 icons (341 augments): known tiers ("... III", "...gold.png",
 * "Silver ...") separated with wide gaps: gold icons are 50-96% gold-hued glyph pixels
 * (others ~0%); among the rest, prismatic icons are 20-51% pink-purple, silver ones < 2%.
 */
import type { DecodedPng } from './png.ts'

export type AugmentTier = 'silver' | 'gold' | 'prismatic'

const GOLD_SHARE = 0.3
const PINK_SHARE = 0.1

export function classifyAugmentTier(png: DecodedPng): AugmentTier | null {
  const d = png.pixels
  let glyph = 0
  let gold = 0
  let pink = 0
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]
    const g = d[i + 1]
    const b = d[i + 2]
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    if (d[i + 3] < 200 || max < 120) continue // only opaque, bright glyph pixels
    glyph++
    const delta = max - min
    const sat = delta / max
    if (delta === 0) continue
    let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
    hue = (hue * 60 + 360) % 360
    if (sat > 0.35 && hue >= 25 && hue <= 60) gold++
    if (sat > 0.12 && hue >= 260 && hue <= 345) pink++
  }
  if (glyph < 50) return null
  if (gold / glyph >= GOLD_SHARE) return 'gold'
  if (pink / glyph >= PINK_SHARE) return 'prismatic'
  return 'silver'
}
