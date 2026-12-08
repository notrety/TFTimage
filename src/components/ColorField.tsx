interface Props {
  label: string
  value: string
  onChange: (value: string) => void
}

export default function ColorField({ label, value, onChange }: Props) {
  return (
    <label className="flex items-center gap-2 text-xs text-neutral-400">
      <span className="min-w-6 shrink-0">{label}</span>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-full min-w-0 cursor-pointer rounded border border-neutral-600 bg-transparent"
      />
    </label>
  )
}
