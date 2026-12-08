import { useEffect, useRef, useState } from 'react'
import { useProjectStore } from '../store/projectStore.ts'
import type { ProjectKind } from '../types/project.ts'
import ProjectRow from './ProjectRow.tsx'

const action = 'rounded bg-neutral-700 px-3 py-1 text-sm text-neutral-100 hover:bg-neutral-600'

/** Modal for managing projects and templates, plus .json import/export. */
export default function ProjectsDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<ProjectKind>('project')
  const [message, setMessage] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { items, currentId, error, newProject, exportCurrent, importFile, saveAsTemplate } = useProjectStore()
  const shown = items.filter((i) => i.kind === tab)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const onImport = async (file: File | undefined) => {
    if (!file) return
    setMessage(await importFile(file))
    setTab('project')
  }

  const onSaveTemplate = () => {
    const current = items.find((i) => i.id === currentId)
    const name = window.prompt('Template name', current ? `${current.name} template` : 'Template')
    if (name === null) return
    saveAsTemplate(name)
    setTab('template')
    setMessage('Saved as a template. Use it to start new projects with this layout.')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Projects"
        className="flex max-h-[80vh] w-[560px] flex-col rounded-lg border border-neutral-700 bg-neutral-800 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-700 px-4 py-3">
          <h2 className="text-base font-semibold">Projects</h2>
          <button type="button" className="text-neutral-400 hover:text-white" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-neutral-700 px-4 py-3">
          <button
            type="button"
            className={action}
            onClick={() => {
              newProject()
              onClose()
            }}
          >
            New project
          </button>
          <button type="button" className={action} onClick={onSaveTemplate}>
            Save as template
          </button>
          <button type="button" className={action} onClick={exportCurrent}>
            Export .json
          </button>
          <button type="button" className={action} onClick={() => fileRef.current?.click()}>
            Import .json
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            aria-label="Import project file"
            onChange={(e) => {
              void onImport(e.target.files?.[0])
              e.target.value = '' // allow importing the same file again
            }}
          />
        </div>

        {(message || error) && (
          <p className={`px-4 pt-3 text-sm ${error ? 'text-red-400' : 'text-emerald-400'}`} role="status">
            {error ? `Save failed: ${error}` : message}
          </p>
        )}

        <nav className="flex gap-1 px-4 pt-3 text-sm" aria-label="Project kind">
          {(['project', 'template'] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={tab === k}
              onClick={() => setTab(k)}
              className={`rounded px-3 py-1 ${tab === k ? 'bg-neutral-700 text-white' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              {k === 'project' ? 'Projects' : 'Templates'} ({items.filter((i) => i.kind === k).length})
            </button>
          ))}
        </nav>

        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4" aria-label={tab === 'project' ? 'Projects' : 'Templates'}>
          {shown.map((item) => (
            <ProjectRow key={item.id} item={item} current={item.id === currentId} onOpened={onClose} />
          ))}
          {shown.length === 0 && (
            <p className="py-6 text-center text-sm text-neutral-500">
              {tab === 'template' ? 'No templates yet. "Save as template" turns the open project into one.' : 'No projects.'}
            </p>
          )}
        </ul>
        <p className="border-t border-neutral-700 px-4 py-2 text-[11px] text-neutral-500">
          Projects are saved automatically in this browser. Export .json to back them up or move them to another computer.
        </p>
      </div>
    </div>
  )
}
