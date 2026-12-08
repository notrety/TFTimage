import { useEditorStore } from '../store/editorStore.ts'

export default function BackgroundPicker() {
  const background = useEditorStore((s) => s.artboard.background)
  const setBackground = useEditorStore((s) => s.setBackground)

  return (
    <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-neutral-300 hover:bg-neutral-700">
      BG
      <input
        type="color"
        value={background}
        onChange={(e) => setBackground(e.target.value)}
        className="h-6 w-8 cursor-pointer rounded border border-neutral-600 bg-transparent"
      />
    </label>
  )
}
