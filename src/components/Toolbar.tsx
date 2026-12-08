const ACTIONS = ['Text', 'Shape', 'Tier list', 'Undo', 'Redo', 'BG'] as const

export default function Toolbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-700 bg-neutral-800 px-3">
      <span className="mr-4 text-sm font-bold tracking-wide">TFT Graphics</span>
      {ACTIONS.map((label) => (
        <button
          key={label}
          type="button"
          disabled
          className="rounded px-3 py-1 text-sm text-neutral-300 hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        disabled
        className="ml-auto rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        Export PNG
      </button>
    </header>
  )
}
