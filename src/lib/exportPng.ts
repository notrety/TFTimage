import { useEditorStore } from '../store/editorStore.ts'
import { getStage, UI_LAYER_NAME } from './stageRef.ts'

const EXPORT_PIXEL_RATIO = 2

const pad = (n: number) => String(n).padStart(2, '0')

/** `tft-graphic-YYYYMMDD-HHMM.png`, local time. */
export function exportFilename(date = new Date()) {
  const d = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
  const t = `${pad(date.getHours())}${pad(date.getMinutes())}`
  return `tft-graphic-${d}-${t}.png`
}

/**
 * Renders only the artboard at its real size (× pixel ratio), independent of the
 * current zoom/pan, with selection handles hidden, and downloads it.
 */
export async function exportPng() {
  const stage = getStage()
  if (!stage) return
  // Text must be drawn with its real fonts, not a fallback.
  await document.fonts.ready
  const { width, height } = useEditorStore.getState().artboard

  const uiLayers = stage.find('.' + UI_LAYER_NAME)
  const prevScale = stage.scale()
  const prevPos = stage.position()

  let blobPromise: Promise<Blob>
  uiLayers.forEach((l) => l.hide())
  stage.scale({ x: 1, y: 1 })
  stage.position({ x: 0, y: 0 })
  try {
    // Konva draws the export canvas synchronously; only PNG encoding is async,
    // so the view can be restored immediately (no visible flicker).
    blobPromise = stage.toBlob({ x: 0, y: 0, width, height, pixelRatio: EXPORT_PIXEL_RATIO, mimeType: 'image/png' })
  } finally {
    stage.scale(prevScale)
    stage.position(prevPos)
    uiLayers.forEach((l) => l.show())
    stage.batchDraw()
  }

  const blob = await blobPromise
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = exportFilename()
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
