import type { Doc } from '../store/editorStore.ts'

export type ProjectKind = 'project' | 'template'

/** Index entry for a saved project or template (the document is stored separately). */
export interface ProjectMeta {
  id: string
  name: string
  kind: ProjectKind
  createdAt: number
  updatedAt: number
}

export const PROJECT_FILE_FORMAT = 'tft-graphics-project'
export const PROJECT_FILE_VERSION = 1

/** Shape of an exported .json project file. */
export interface ProjectFile {
  format: typeof PROJECT_FILE_FORMAT
  version: number
  name: string
  exportedAt: string
  doc: Doc
}
