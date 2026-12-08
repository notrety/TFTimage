import { useEffect, useSyncExternalStore, type RefObject } from 'react'
import type Konva from 'konva'

/** Fonts offered for text, all self-hosted in public/fonts (see src/fonts.css). */
export const FONT_OPTIONS = [
  { family: 'Inter', label: 'Inter' },
  { family: 'Bebas Neue', label: 'Bebas Neue (display)' },
  { family: 'Anton', label: 'Anton (display)' },
  { family: 'Oswald', label: 'Oswald (display)' },
] as const

export const DEFAULT_FONT = 'Inter'

/** CSS font shorthand used both to load a face and to describe it. */
export function fontSpec(family: string, bold: boolean, italic: boolean, size = 16) {
  return `${italic ? 'italic ' : ''}${bold ? 700 : 400} ${size}px "${family}"`
}

/*
 * Font loading. Canvas text is drawn with whatever face is available at draw time, so each
 * face is loaded explicitly (document.fonts.load) and text is re-measured and redrawn once
 * it arrives. `version` bumps every time a face finishes loading.
 */
const requested = new Set<string>()
const listeners = new Set<() => void>()
let version = 0

export function ensureFont(family: string, bold: boolean, italic: boolean) {
  const spec = fontSpec(family, bold, italic)
  if (requested.has(spec)) return
  requested.add(spec)
  document.fonts
    .load(spec)
    .then(() => {
      version++
      listeners.forEach((l) => l())
    })
    .catch((err) => console.error(`Font failed to load: ${spec}`, err))
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/** Loads the face and returns a counter that changes whenever any font finishes loading. */
export function useFontVersion(family: string, bold: boolean, italic: boolean) {
  useEffect(() => ensureFont(family, bold, italic), [family, bold, italic])
  return useSyncExternalStore(subscribe, () => version)
}

/**
 * Loads a face and re-measures the Konva text under `ref` (the node itself if it's Text, or
 * all Text inside a group) once it arrives. Konva measures text only when a text attribute
 * changes, so fontFamily is touched to force a re-measure with the real face.
 */
export function useTextRemeasure(ref: RefObject<Konva.Node | null>, family: string, bold: boolean, italic: boolean) {
  const fontVersion = useFontVersion(family, bold, italic)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const texts: Konva.Text[] =
      node.getClassName() === 'Text' ? [node as Konva.Text] : 'find' in node ? (node as Konva.Container).find<Konva.Text>('Text') : []
    for (const t of texts) {
      const f = t.fontFamily()
      t.fontFamily('')
      t.fontFamily(f)
    }
    node.getLayer()?.batchDraw()
  }, [ref, fontVersion])
}

/** Starts loading every offered face up front, so first use and the font menu are ready. */
export function preloadFonts() {
  for (const { family } of FONT_OPTIONS) {
    for (const bold of [false, true]) for (const italic of [false, true]) ensureFont(family, bold, italic)
  }
}
