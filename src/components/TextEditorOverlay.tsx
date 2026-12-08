import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { TextObject } from '../types/canvas.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'

/**
 * Inline text editor: a textarea laid exactly over the Konva text (same position, width,
 * rotation, font and size at the current zoom). The Konva text is hidden while editing.
 * Click outside, Escape or Ctrl/Cmd+Enter finishes; an empty text box is removed.
 */
export default function TextEditorOverlay({ object }: { object: TextObject }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [value, setValue] = useState(object.props.text)
  const { zoom, panX, panY } = useViewStore()
  const p = object.props

  useEffect(() => {
    const el = ref.current
    el?.focus()
    el?.select()
  }, [])

  // Grow the textarea with its content.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${el.scrollHeight}px`
  }, [value, zoom, p.fontSize, p.fontFamily, p.lineHeight, object.width])

  const finish = () => {
    const store = useEditorStore.getState()
    if (store.editingId !== object.id) return
    if (value.trim() === '') store.removeObjects([object.id])
    else store.updateObject(object.id, (o) => (o.type === 'text' ? { ...o, props: { ...o.props, text: value } } : o))
    store.setEditingId(null)
  }

  const style: CSSProperties = {
    left: panX + object.x * zoom,
    top: panY + object.y * zoom,
    width: object.width * zoom,
    transform: `rotate(${object.rotation}deg)`,
    transformOrigin: 'top left',
    fontFamily: `"${p.fontFamily}"`,
    fontSize: p.fontSize * zoom,
    fontWeight: p.bold ? 700 : 400,
    fontStyle: p.italic ? 'italic' : 'normal',
    lineHeight: p.lineHeight,
    textAlign: p.align,
    color: p.fill,
    // Mirror the canvas outline so light text stays readable while editing.
    WebkitTextStroke: p.outlineWidth > 0 ? `${p.outlineWidth * 2 * zoom}px ${p.outlineColor}` : undefined,
    paintOrder: 'stroke fill',
  }

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      spellCheck={false}
      aria-label="Edit text"
      className="absolute m-0 resize-none overflow-hidden border-0 bg-transparent p-0 whitespace-pre-wrap caret-blue-500 outline-1 outline-blue-500 outline-dashed [overflow-wrap:break-word]"
      style={style}
    />
  )
}
