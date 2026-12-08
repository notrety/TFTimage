import type { TierListProps } from '../types/canvas.ts'

/** Dark frame around and between rows, in artboard pixels. */
export const TIER_BORDER = 4
export const MIN_TIER_WIDTH = 200

export interface TierRowLayout {
  id: string
  y: number
  height: number
  /** Number of icon lines in the row (at least 1, even when empty). */
  lines: number
  items: { id: string; x: number; y: number }[]
}

export interface TierLayout {
  width: number
  height: number
  /** Left edge of the content area (right of the label cells). */
  contentX: number
  contentWidth: number
  /** Icons per line. */
  perLine: number
  rows: TierRowLayout[]
}

/**
 * Pure layout for a tier list: every row, label cell and icon position, from the data
 * and width alone. Icons flow left to right and wrap; a row grows to fit its lines.
 */
export function layoutTierList(props: TierListProps, width: number): TierLayout {
  const { iconSize, gap, labelWidth } = props
  const contentX = TIER_BORDER + labelWidth
  const contentWidth = Math.max(iconSize + gap * 2, width - contentX - TIER_BORDER)
  const step = iconSize + gap
  const perLine = Math.max(1, Math.floor((contentWidth - gap * 2 + gap) / step))

  let y = TIER_BORDER
  const rows = props.rows.map((row) => {
    const lines = Math.max(1, Math.ceil(row.items.length / perLine))
    const height = gap * 2 + lines * iconSize + (lines - 1) * gap
    const items = row.items.map((item, i) => ({
      id: item.id,
      x: contentX + gap + (i % perLine) * step,
      y: y + gap + Math.floor(i / perLine) * step,
    }))
    const layout = { id: row.id, y, height, lines, items }
    y += height + TIER_BORDER
    return layout
  })

  return { width, height: y, contentX, contentWidth, perLine, rows }
}

/**
 * Where an icon dropped at local point (x, y) should go: the row under the point and the
 * insertion index within it. Null when the point is outside the rows.
 */
export function locateTierSlot(props: TierListProps, layout: TierLayout, x: number, y: number) {
  if (x < 0 || x > layout.width || y < 0 || y > layout.height) return null
  const rowIndex = layout.rows.findIndex((r) => y >= r.y - TIER_BORDER / 2 && y <= r.y + r.height + TIER_BORDER / 2)
  if (rowIndex < 0) return null
  const row = layout.rows[rowIndex]
  const count = props.rows[rowIndex].items.length
  if (x < layout.contentX) return { rowIndex, index: count } // on the label: append
  const step = props.iconSize + props.gap
  const line = Math.min(row.lines - 1, Math.max(0, Math.floor((y - row.y - props.gap / 2) / step)))
  const col = Math.min(layout.perLine, Math.max(0, Math.round((x - layout.contentX - props.gap) / step)))
  return { rowIndex, index: Math.min(count, line * layout.perLine + col) }
}
