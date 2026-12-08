import { useState } from 'react'

const TABS = ['Champions', 'Items', 'Augments', 'Traits'] as const
type Tab = (typeof TABS)[number]

export default function Sidebar() {
  const [tab, setTab] = useState<Tab>('Champions')

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-neutral-700 bg-neutral-800">
      <nav className="grid grid-cols-4 border-b border-neutral-700 text-xs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-2 ${t === tab ? 'bg-neutral-700 text-white' : 'text-neutral-400 hover:text-neutral-200'}`}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="p-2">
        <input
          type="search"
          placeholder={`Search ${tab.toLowerCase()}…`}
          className="w-full rounded bg-neutral-900 px-2 py-1 text-sm placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
      <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-neutral-500">
        {tab} will appear here.
      </div>
    </aside>
  )
}
