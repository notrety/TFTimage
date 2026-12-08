import { useEffect } from 'react'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'
import { isTypingTarget } from './keyboard.ts'
import { copySelection, cutSelection, duplicateSelection, paste } from './clipboard.ts'
import { deleteSelection, nudgeSelection, selectAll } from './selectionActions.ts'
import { setSnapDisabled } from './dragSnap.ts'
import { useProjectStore } from '../store/projectStore.ts'

const NUDGE: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * Global keyboard shortcuts. Skipped while typing in a field, so Ctrl+Z etc. keep working
 * as text shortcuts there.
 *   Space: pan · Delete/Backspace · Esc · Enter: edit text · arrows: nudge 1px (Shift: 10px)
 *   Ctrl/Cmd + Z, Shift+Z / Y, C, X, V, D, A, ] [ (Shift: to front/back) · hold Alt: no snapping
 */
export function useCanvasShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Alt') setSnapDisabled(true)
      // Ctrl/Cmd+S saves now (instead of the browser's "save page"), even while typing.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        useProjectStore.getState().saveNow()
        return
      }
      if (isTypingTarget(e.target)) return
      const editor = useEditorStore.getState()
      const mod = e.ctrlKey || e.metaKey

      if (e.code === 'Space') {
        e.preventDefault() // don't scroll or "click" a focused button
        if (!e.repeat) useViewStore.getState().setSpaceDown(true)
        return
      }

      if (mod) {
        const key = e.key.toLowerCase()
        const handled = (() => {
          if (key === 'z' && e.shiftKey) editor.redo()
          else if (key === 'z') editor.undo()
          else if (key === 'y') editor.redo()
          else if (key === 'c') copySelection()
          else if (key === 'x') cutSelection()
          else if (key === 'v') paste()
          else if (key === 'd') duplicateSelection()
          else if (key === 'a') selectAll()
          else if (e.code === 'BracketRight') editor.reorder(editor.selectedIds, e.shiftKey ? 'front' : 'forward')
          else if (e.code === 'BracketLeft') editor.reorder(editor.selectedIds, e.shiftKey ? 'back' : 'backward')
          else return false
          return true
        })()
        if (handled) e.preventDefault() // e.g. Ctrl+D would bookmark the page
        return
      }

      if (NUDGE[e.key]) {
        if (!editor.selectedIds.length) return
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const [dx, dy] = NUDGE[e.key]
        nudgeSelection(dx * step, dy * step)
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (editor.selectedIds.length) {
          e.preventDefault()
          deleteSelection()
        }
      } else if (e.key === 'Escape') {
        editor.setSelection([])
      } else if (e.key === 'Enter' && editor.selectedIds.length === 1) {
        // Enter edits a selected text box, like double-clicking it.
        const selected = editor.objects.find((o) => o.id === editor.selectedIds[0])
        if (selected?.type === 'text' && !selected.locked) {
          e.preventDefault()
          editor.setEditingId(selected.id)
        }
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') useViewStore.getState().setSpaceDown(false)
      if (e.key === 'Alt') setSnapDisabled(false)
    }
    const onBlur = () => {
      useViewStore.getState().setSpaceDown(false)
      setSnapDisabled(false)
    }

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
