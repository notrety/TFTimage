interface Props {
  label: string
  value: number
  onCommit: (value: number) => void
  step?: number
}

/** Number input that commits on Enter or blur. Remounts (via key) when the value changes elsewhere. */
export default function NumberField({ label, value, onCommit, step }: Props) {
  const rounded = Math.round(value * 100) / 100

  const commit = (input: HTMLInputElement) => {
    const next = Number(input.value)
    if (input.value.trim() === '' || !Number.isFinite(next)) {
      input.value = String(rounded)
      return
    }
    if (next !== rounded) onCommit(next)
  }

  return (
    <label className="flex items-center gap-2 text-xs text-neutral-400">
      <span className="min-w-6 shrink-0">{label}</span>
      <input
        key={rounded}
        type="number"
        step={step ?? 'any'}
        defaultValue={rounded}
        onBlur={(e) => commit(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        className="w-full min-w-0 rounded bg-neutral-900 px-2 py-1 text-sm text-neutral-100 focus:ring-1 focus:ring-blue-500 focus:outline-none"
      />
    </label>
  )
}
