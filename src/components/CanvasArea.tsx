import { useEffect, useRef } from 'react'
import EditorStage from '../canvas/EditorStage.tsx'
import { useViewStore } from '../store/viewStore.ts'
import { useCanvasShortcuts } from '../lib/useCanvasShortcuts.ts'
import ZoomControls from './ZoomControls.tsx'

export default function CanvasArea() {
  const containerRef = useRef<HTMLDivElement>(null)
  useCanvasShortcuts()

  // The stage always fills this area; zoom/pan happen inside it.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      useViewStore.getState().setViewport(Math.floor(width), Math.floor(height))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="relative min-w-0 flex-1 overflow-hidden bg-neutral-600">
      <div ref={containerRef} className="absolute inset-0">
        <EditorStage />
      </div>
      <ZoomControls />
    </main>
  )
}
