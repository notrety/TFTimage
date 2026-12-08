interface Option<T> {
  value: T
  label: string
  title?: string
}

interface Props<T> {
  label: string
  options: readonly Option<T>[]
  /** Pressed state per option. */
  isOn: (value: T) => boolean
  onPress: (value: T) => void
}

/** A row of toggle buttons (used for bold/italic, alignment, star level...). */
export default function SegmentedButtons<T extends string | number>({ label, options, isOn, onPress }: Props<T>) {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          title={o.title}
          aria-pressed={isOn(o.value)}
          onClick={() => onPress(o.value)}
          className={`rounded py-1 text-xs ${isOn(o.value) ? 'bg-blue-600 text-white' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-700'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
