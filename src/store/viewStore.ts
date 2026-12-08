import { create } from 'zustand'
import { useEditorStore } from './editorStore.ts'

export const MIN_ZOOM = 0.05
export const MAX_ZOOM = 8
const FIT_PADDING = 48

const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z))

/**
 * Viewport state: how the artboard is shown on screen. Separate from the artboard's
 * real size, which is what export uses.
 */
interface ViewState {
  zoom: number
  panX: number
  panY: number
  viewportWidth: number
  viewportHeight: number
  hasFitted: boolean
  spaceDown: boolean
  isPanning: boolean
  /** Snap guide lines to draw while dragging, in artboard coordinates. */
  guides: { x: number[]; y: number[] }

  setViewport: (width: number, height: number) => void
  setPan: (x: number, y: number) => void
  /** Zooms keeping the given screen point (relative to the viewport) fixed. Defaults to the center. */
  zoomTo: (zoom: number, point?: { x: number; y: number }) => void
  fitToScreen: () => void
  setSpaceDown: (down: boolean) => void
  setPanning: (panning: boolean) => void
  setGuides: (guides: { x: number[]; y: number[] }) => void
}

export const useViewStore = create<ViewState>()((set, get) => ({
  zoom: 1,
  panX: 0,
  panY: 0,
  viewportWidth: 0,
  viewportHeight: 0,
  hasFitted: false,
  spaceDown: false,
  isPanning: false,
  guides: { x: [], y: [] },

  setViewport: (viewportWidth, viewportHeight) => {
    set({ viewportWidth, viewportHeight })
    if (!get().hasFitted && viewportWidth > 0 && viewportHeight > 0) get().fitToScreen()
  },

  setPan: (panX, panY) => set({ panX, panY }),

  zoomTo: (target, point) => {
    const { zoom, panX, panY, viewportWidth, viewportHeight } = get()
    const next = clampZoom(target)
    const p = point ?? { x: viewportWidth / 2, y: viewportHeight / 2 }
    // Keep the content point under `p` in place.
    const cx = (p.x - panX) / zoom
    const cy = (p.y - panY) / zoom
    set({ zoom: next, panX: p.x - cx * next, panY: p.y - cy * next })
  },

  fitToScreen: () => {
    const { viewportWidth, viewportHeight } = get()
    if (viewportWidth <= 0 || viewportHeight <= 0) return
    const { width, height } = useEditorStore.getState().artboard
    const zoom = clampZoom(
      Math.min((viewportWidth - FIT_PADDING * 2) / width, (viewportHeight - FIT_PADDING * 2) / height),
    )
    set({
      zoom,
      panX: (viewportWidth - width * zoom) / 2,
      panY: (viewportHeight - height * zoom) / 2,
      hasFitted: true,
    })
  },

  setSpaceDown: (spaceDown) => set({ spaceDown }),
  setPanning: (isPanning) => set({ isPanning }),
  setGuides: (guides) => set({ guides }),
}))
