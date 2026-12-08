import type { AugmentTier } from '../types/tft.ts'

/** Champion border colors by cost (1 gray, 2 green, 3 blue, 4 purple, 5 gold). */
export const COST_COLORS: Record<number, string> = {
  1: '#8a8f98',
  2: '#1fb37a',
  3: '#2a8fe0',
  4: '#b44ae0',
  5: '#f2b833',
}

/** Costs above 5 (the 7-cost units) use the prismatic style. */
export const PRISMATIC_COST = 7
export const COSTS = [1, 2, 3, 4, 5, PRISMATIC_COST] as const

/**
 * Prismatic gradient, sampled from Data Dragon's prismatic augment icons
 * (Cheat Code III, Pandora's Items III, Verticality III, ...). In those icons it runs
 * diagonally: pink-lilac at the top-right to mint at the bottom-left.
 */
export const PRISMATIC_STOPS: readonly [number, string][] = [
  [0, '#e7b7f9'],
  [0.2, '#c7b0f9'],
  [0.38, '#b4b2f9'],
  [0.54, '#b7cdf9'],
  [0.7, '#bae2f9'],
  [0.85, '#caf9f9'],
  [1, '#d1fef4'],
]

export const isPrismatic = (cost: number) => cost > 5

export const costColor = (cost: number) => COST_COLORS[cost] ?? COST_COLORS[1]

/** The prismatic gradient as CSS (top-right to bottom-left, like the in-game icons). */
export const PRISMATIC_CSS = `linear-gradient(to bottom left, ${PRISMATIC_STOPS.map(([at, c]) => `${c} ${at * 100}%`).join(', ')})`

/** CSS paint for a cost: a solid color, or the prismatic gradient. */
export function costCss(cost: number) {
  return isPrismatic(cost) ? PRISMATIC_CSS : costColor(cost)
}

export const AUGMENT_TIERS: { tier: AugmentTier; label: string }[] = [
  { tier: 'silver', label: 'Silver' },
  { tier: 'gold', label: 'Gold' },
  { tier: 'prismatic', label: 'Prismatic' },
]

/** Augment tier colors: silver and gold from the in-game glyphs, prismatic gradient. */
export const AUGMENT_TIER_CSS: Record<AugmentTier, string> = {
  silver: '#aebdc9',
  gold: '#e6b440',
  prismatic: PRISMATIC_CSS,
}

/**
 * CSS `background` that draws a border in `paint` (a color or a gradient), working with
 * border-radius. Use with a transparent border: `border: 2px solid transparent`.
 */
export function paintBorderBackground(paint: string, inner: string) {
  const outer = paint.startsWith('linear-gradient') ? paint : `linear-gradient(${paint}, ${paint})`
  return `linear-gradient(${inner}, ${inner}) padding-box, ${outer} border-box`
}

export const costBorderBackground = (cost: number, inner: string) => paintBorderBackground(costCss(cost), inner)

/** Konva stroke attributes for a cost border on a `width` x `height` box. */
export function costStrokeProps(cost: number, width: number, height: number) {
  if (!isPrismatic(cost)) return { stroke: costColor(cost) }
  return {
    strokeLinearGradientStartPoint: { x: width, y: 0 },
    strokeLinearGradientEndPoint: { x: 0, y: height },
    strokeLinearGradientColorStops: PRISMATIC_STOPS.flat(),
  }
}

/** Star colors by star level, like the in-game bronze/silver/gold stars. */
export const STAR_COLORS: Record<number, string> = {
  1: '#cd8a4e',
  2: '#d5dde6',
  3: '#ffd34d',
}
