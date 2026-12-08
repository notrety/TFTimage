import { ARTBOARD_PRESETS } from '../lib/artboard.ts'
import { useEditorStore } from '../store/editorStore.ts'
import { useViewStore } from '../store/viewStore.ts'

export default function ArtboardSizeSelect() {
  const width = useEditorStore((s) => s.artboard.width)
  const height = useEditorStore((s) => s.artboard.height)
  const current = ARTBOARD_PRESETS.findIndex((p) => p.width === width && p.height === height)

  const onChange = (index: number) => {
    const preset = ARTBOARD_PRESETS[index]
    useEditorStore.getState().setArtboardSize(preset.width, preset.height)
    useViewStore.getState().fitToScreen()
  }

  return (
    <select
      value={current}
      onChange={(e) => onChange(Number(e.target.value))}
      title="Artboard size"
      className="rounded bg-neutral-900 px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
    >
      {ARTBOARD_PRESETS.map((p, i) => (
        <option key={p.label} value={i}>
          {p.label}
        </option>
      ))}
    </select>
  )
}
