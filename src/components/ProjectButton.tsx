import { useState } from 'react'
import { useProjectStore } from '../store/projectStore.ts'
import ProjectsDialog from './ProjectsDialog.tsx'

const STATUS = {
  saved: { label: 'Saved', dot: 'bg-emerald-400' },
  pending: { label: 'Saving…', dot: 'bg-amber-400' },
  error: { label: 'Not saved', dot: 'bg-red-500' },
} as const

/** Current project name and save status; opens the Projects dialog. */
export default function ProjectButton() {
  const [open, setOpen] = useState(false)
  const name = useProjectStore((s) => s.items.find((i) => i.id === s.currentId)?.name ?? 'Untitled')
  const status = useProjectStore((s) => s.status)
  const error = useProjectStore((s) => s.error)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={status === 'error' && error ? `Not saved: ${error}` : 'Projects and templates'}
        className="flex max-w-56 items-center gap-2 rounded px-2 py-1 text-sm hover:bg-neutral-700"
      >
        <span className="truncate font-medium">{name}</span>
        <span className="flex shrink-0 items-center gap-1 text-[11px] text-neutral-400" aria-live="polite">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS[status].dot}`} />
          {STATUS[status].label}
        </span>
      </button>
      {open && <ProjectsDialog onClose={() => setOpen(false)} />}
    </>
  )
}
