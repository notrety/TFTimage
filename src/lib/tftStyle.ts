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

/** CSS paint for a cost: a solid color, or the prismatic gradient (top-right to bottom-left). */
export function costCss(cost: number) {
  if (!isPrismatic(cost)) return costColor(cost)
  return `linear-gradient(to bottom left, ${PRISMATIC_STOPS.map(([at, c]) => `${c} ${at * 100}%`).join(', ')})`
}

/**
 * CSS `background` that draws a cost-colored border (works with gradients and border-radius).
 * Use with a transparent border: `border: 2px solid transparent`.
 */
export function costBorderBackground(cost: number, inner: string) {
  const paint = costCss(cost)
  const outer = paint.startsWith('linear-gradient') ? paint : `linear-gradient(${paint}, ${paint})`
  return `linear-gradient(${inner}, ${inner}) padding-box, ${outer} border-box`
}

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
