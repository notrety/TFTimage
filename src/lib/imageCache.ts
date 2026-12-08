import { useCallback, useEffect, useSyncExternalStore } from 'react'

/**
 * Shared HTMLImageElement cache. Only same-origin paths are loaded: a cross-origin
 * image would taint the canvas and break PNG export.
 */
const loaded = new Map<string, HTMLImageElement>()
const requested = new Set<string>()
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((l) => l())

function isRemote(src: string) {
  if (src.startsWith('data:') || src.startsWith('blob:')) return false
  try {
    return new URL(src, window.location.href).origin !== window.location.origin
  } catch {
    return true
  }
}

export function loadImage(src: string) {
  if (requested.has(src)) return
  requested.add(src)
  if (isRemote(src)) {
    console.error(`Refusing to load remote image (would taint the canvas): ${src}`)
    return
  }
  const img = new Image()
  img.onload = () => {
    loaded.set(src, img)
    notify()
  }
  img.onerror = () => console.error(`Failed to load image: ${src}`)
  img.src = src
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/** Returns the loaded image for `src`, or undefined while it loads. */
export function useImage(src: string): HTMLImageElement | undefined {
  useEffect(() => loadImage(src), [src])
  const getSnapshot = useCallback(() => loaded.get(src), [src])
  return useSyncExternalStore(subscribe, getSnapshot)
}
