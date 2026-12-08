import { useState } from 'react'
import type { ProjectMeta } from '../types/project.ts'
import { useProjectStore } from '../store/projectStore.ts'
import { timeAgo } from '../lib/timeAgo.ts'

interface Props {
  item: ProjectMeta
  current: boolean
  /** Close the dialog after opening a project. */
  onOpened: () => void
}

const btn = 'rounded px-2 py-0.5 text-xs text-neutral-300 hover:bg-neutral-600'

/** A project or template in the Projects dialog: open/use, rename inline, duplicate, delete. */
export default function ProjectRow({ item, current, onOpened }: Props) {
  const [renaming, setRenaming] = useState(false)
  const store = useProjectStore()
  const isTemplate = item.kind === 'template'

  const finishRename = (value: string) => {
    store.rename(item.id, value)
    setRenaming(false)
  }

  const confirmDelete = () => {
    const what = isTemplate ? 'template' : 'project'
    if (window.confirm(`Delete the ${what} "${item.name}"? This can't be undone.`)) store.remove(item.id)
  }

  return (
    <li className={`flex items-center gap-2 rounded px-2 py-1.5 ${current ? 'bg-blue-600/25' : 'hover:bg-neutral-700/60'}`}>
      <div className="min-w-0 flex-1">
        {renaming ? (
          <input
            autoFocus
            defaultValue={item.name}
            aria-label={`New name for ${item.name}`}
            onBlur={(e) => finishRename(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') finishRename(e.currentTarget.value)
              if (e.key === 'Escape') setRenaming(false)
            }}
            className="w-full rounded bg-neutral-900 px-1.5 py-0.5 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
          />
        ) : (
          <p className="truncate text-sm text-neutral-100" title={item.name}>
            {item.name}
            {current && <span className="ml-2 text-xs text-blue-300">open</span>}
          </p>
        )}
        <p className="text-[11px] text-neutral-500">Edited {timeAgo(item.updatedAt)}</p>
      </div>
      {isTemplate ? (
        <button
          type="button"
          className={`${btn} bg-blue-600 text-white hover:bg-blue-500`}
          onClick={() => {
            store.newProject(item.id)
            onOpened()
          }}
        >
          Use
        </button>
      ) : (
        !current && (
          <button
            type="button"
            className={`${btn} bg-blue-600 text-white hover:bg-blue-500`}
            onClick={() => {
              store.open(item.id)
              onOpened()
            }}
          >
            Open
          </button>
        )
      )}
      <button type="button" className={btn} onClick={() => setRenaming(true)} aria-label={`Rename ${item.name}`}>
        Rename
      </button>
      <button type="button" className={btn} onClick={() => store.duplicate(item.id)} aria-label={`Duplicate ${item.name}`}>
        Duplicate
      </button>
      <button type="button" className={`${btn} hover:bg-red-600`} onClick={confirmDelete} aria-label={`Delete ${item.name}`}>
        Delete
      </button>
    </li>
  )
}
