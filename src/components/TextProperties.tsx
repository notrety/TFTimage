import { useEditorStore } from '../store/editorStore.ts'
import type { TextAlign, TextObject, TextProps } from '../types/canvas.ts'
import { FONT_OPTIONS } from '../lib/fonts.ts'
import NumberField from './NumberField.tsx'
import ColorField from './ColorField.tsx'
import SegmentedButtons from './SegmentedButtons.tsx'

const STYLE_OPTIONS = [
  { value: 'bold', label: 'B', title: 'Bold' },
  { value: 'italic', label: 'I', title: 'Italic' },
] as const

const ALIGN_OPTIONS: { value: TextAlign; label: string; title: string }[] = [
  { value: 'left', label: 'Left', title: 'Align left' },
  { value: 'center', label: 'Center', title: 'Align center' },
  { value: 'right', label: 'Right', title: 'Align right' },
]

const section = 'space-y-2 border-t border-neutral-700 pt-3'
const subheading = 'text-xs font-semibold text-neutral-400'
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export default function TextProperties({ object }: { object: TextObject }) {
  const updateObject = useEditorStore((s) => s.updateObject)
  const p = object.props

  const set = (changes: Partial<TextProps>) =>
    updateObject(object.id, (o) => (o.type === 'text' ? { ...o, props: { ...o.props, ...changes } } : o), {
      coalesce: `text:${object.id}:${Object.keys(changes).join()}`,
    })

  return (
    <>
      <div className={section}>
        <select
          value={p.fontFamily}
          onChange={(e) => set({ fontFamily: e.target.value })}
          aria-label="Font"
          className="w-full rounded bg-neutral-900 px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
          style={{ fontFamily: `"${p.fontFamily}"` }}
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: `"${f.family}"` }}>
              {f.label}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Size" value={p.fontSize} onCommit={(v) => set({ fontSize: clamp(v, 4, 1000) })} />
          <ColorField label="Color" value={p.fill} onChange={(fill) => set({ fill })} />
        </div>
        <SegmentedButtons
          label="Font style"
          options={STYLE_OPTIONS}
          isOn={(v) => p[v]}
          onPress={(v) => set({ [v]: !p[v] })}
        />
        <SegmentedButtons label="Alignment" options={ALIGN_OPTIONS} isOn={(v) => p.align === v} onPress={(align) => set({ align })} />
        <NumberField label="Line height" value={p.lineHeight} step={0.1} onCommit={(v) => set({ lineHeight: clamp(v, 0.5, 4) })} />
      </div>

      <div className={section}>
        <p className={subheading}>Outline</p>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Width" value={p.outlineWidth} onCommit={(v) => set({ outlineWidth: clamp(v, 0, 100) })} />
          <ColorField label="Color" value={p.outlineColor} onChange={(outlineColor) => set({ outlineColor })} />
        </div>
      </div>

      <div className={section}>
        <label className="flex items-center gap-2 text-xs font-semibold text-neutral-400">
          <input type="checkbox" checked={p.shadowEnabled} onChange={(e) => set({ shadowEnabled: e.target.checked })} />
          Drop shadow
        </label>
        {p.shadowEnabled && (
          <div className="grid grid-cols-2 gap-2">
            <ColorField label="Color" value={p.shadowColor} onChange={(shadowColor) => set({ shadowColor })} />
            <NumberField label="Blur" value={p.shadowBlur} onCommit={(v) => set({ shadowBlur: clamp(v, 0, 200) })} />
            <NumberField label="X" value={p.shadowOffsetX} onCommit={(shadowOffsetX) => set({ shadowOffsetX })} />
            <NumberField label="Y" value={p.shadowOffsetY} onCommit={(shadowOffsetY) => set({ shadowOffsetY })} />
            <NumberField
              label="Opacity"
              value={p.shadowOpacity}
              step={0.1}
              onCommit={(v) => set({ shadowOpacity: clamp(v, 0, 1) })}
            />
          </div>
        )}
      </div>
    </>
  )
}
