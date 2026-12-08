import type { TextProps } from '../types/canvas.ts'

/** Konva `fontStyle` value: 'normal', 'bold', 'italic' or 'italic bold'. */
export function konvaFontStyle(p: Pick<TextProps, 'bold' | 'italic'>) {
  return [p.italic && 'italic', p.bold && 'bold'].filter(Boolean).join(' ') || 'normal'
}
