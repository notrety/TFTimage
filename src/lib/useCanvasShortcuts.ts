import { useEffect } from 'react'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { isTypingTarget } from './keyboard.ts'

/** Global keyboard shortcuts for the canvas: space-to-pan, delete, escape, enter-to-edit text. */
export function useCanvasShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.code === 'Space') {
        e.preventDefault() // don't scroll or "click" a focused button
        if (!e.repeat) useViewStore.getState().setSpaceDown(true)
        return
      }
      const editor = useEditorStore.getState()
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (editor.selectedIds.length) {
          e.preventDefault()
          editor.removeObjects(editor.selectedIds)
        }
      } else if (e.key === 'Escape') {
        editor.setSelection([])
      } else if (e.key === 'Enter' && editor.selectedIds.length === 1) {
        // Enter edits a selected text box, like double-clicking it.
        const selected = editor.objects.find((o) => o.id === editor.selectedIds[0])
        if (selected?.type === 'text') {
          e.preventDefault()
          editor.setEditingId(selected.id)
        }
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') useViewStore.getState().setSpaceDown(false)
    }
    const onBlur = () => useViewStore.getState().setSpaceDown(false)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])
}
