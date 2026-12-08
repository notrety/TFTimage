import { useEditorStore } from '../store/editorStore.ts'
import type { ChampionObject, ChampionProps, StarLevel } from '../types/canvas.ts'
import { costCss, isPrismatic } from '../lib/tftStyle.ts'
import NumberField from './NumberField.tsx'
import SegmentedButtons from './SegmentedButtons.tsx'

const STAR_OPTIONS: { value: StarLevel; label: string }[] = [
  { value: 0, label: 'None' },
  { value: 1, label: '★' },
  { value: 2, label: '★★' },
  { value: 3, label: '★★★' },
]

export default function ChampionProperties({ object }: { object: ChampionObject }) {
  const updateObject = useEditorStore((s) => s.updateObject)
  const { borderWidth, rounded, stars, cost } = object.props

  const set = (changes: Partial<ChampionProps>) =>
    updateObject(object.id, (o) => (o.type === 'champion' ? { ...o, props: { ...o.props, ...changes } } : o), {
      coalesce: `champion:${object.id}:${Object.keys(changes).join()}`,
    })

  return (
    <div className="space-y-2 border-t border-neutral-700 pt-3">
      <p className="flex items-center gap-2 text-xs text-neutral-400">
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: costCss(cost) }} />
        {cost}-cost {isPrismatic(cost) ? 'prismatic ' : ''}border
      </p>
      <NumberField
        label="Bdr"
        value={borderWidth}
        onCommit={(v) => set({ borderWidth: Math.max(0, Math.min(64, Math.round(v))) })}
      />
      <label className="flex items-center gap-2 text-sm text-neutral-300">
        <input type="checkbox" checked={rounded} onChange={(e) => set({ rounded: e.target.checked })} />
        Rounded corners
      </label>
      <div className="space-y-1">
        <span className="text-xs text-neutral-400">Star level</span>
        <SegmentedButtons label="Star level" options={STAR_OPTIONS} isOn={(v) => stars === v} onPress={(v) => set({ stars: v })} />
      </div>
    </div>
  )
}
