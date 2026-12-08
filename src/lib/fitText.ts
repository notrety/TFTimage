import { fontSpec } from './fonts.ts'

let ctx: CanvasRenderingContext2D | null = null
const measure = (text: string, family: string, size: number) => {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return text.length * size * 0.6
  ctx.font = fontSpec(family, false, false, size)
  return ctx.measureText(text).width
}

/** Number of lines `text` takes when word-wrapped to `width`. */
function lineCount(text: string, family: string, size: number, width: number) {
  let lines = 0
  for (const paragraph of text.split('\n')) {
    let current = ''
    lines++
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = current ? `${current} ${word}` : word
      if (current && measure(candidate, family, size) > width) {
        lines++
        current = word
      } else current = candidate
    }
  }
  return lines
}

/**
 * Largest font size (up to `maxSize`) at which `text` fits a `width` x `height` box: no word
 * is wider than the box and the wrapped lines fit its height. Used for tier row labels,
 * so "Prismatic" shrinks instead of being cut off.
 */
export function fitFontSize(text: string, family: string, maxSize: number, width: number, height: number, lineHeight = 1.05) {
  const words = text.split(/\s+/).filter(Boolean)
  let size = maxSize
  for (let i = 0; i < 40 && size > 6; i++) {
    const widest = Math.max(0, ...words.map((w) => measure(w, family, size)))
    if (widest <= width && lineCount(text, family, size, width) * size * lineHeight <= height) break
    size *= 0.92
  }
  return size
}
