import { useEditorStore } from '../store/editorStore.ts'
import type { RectObject, RectProps } from '../types/canvas.ts'
import NumberField from './NumberField.tsx'
import ColorField from './ColorField.tsx'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export default function RectProperties({ object }: { object: RectObject }) {
  const updateObject = useEditorStore((s) => s.updateObject)
  const p = object.props

  const set = (changes: Partial<RectProps>) =>
    updateObject(object.id, (o) => (o.type === 'rect' ? { ...o, props: { ...o.props, ...changes } } : o), {
      coalesce: `rect:${object.id}:${Object.keys(changes).join()}`,
    })

  return (
    <div className="space-y-2 border-t border-neutral-700 pt-3">
      <div className="grid grid-cols-2 gap-2">
        <ColorField label="Fill" value={p.fill} onChange={(fill) => set({ fill })} />
        <NumberField label="Opacity %" value={Math.round(p.opacity * 100)} onCommit={(v) => set({ opacity: clamp(v, 0, 100) / 100 })} />
        <NumberField label="Stroke" value={p.strokeWidth} onCommit={(v) => set({ strokeWidth: clamp(v, 0, 200) })} />
        <ColorField label="Color" value={p.stroke} onChange={(stroke) => set({ stroke })} />
        <NumberField label="Radius" value={p.cornerRadius} onCommit={(v) => set({ cornerRadius: clamp(v, 0, 2000) })} />
      </div>
    </div>
  )
}
