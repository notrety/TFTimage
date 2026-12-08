import type Konva from 'konva'

/** The single editor stage, registered by EditorStage so non-React code (export) can reach it. */
let stage: Konva.Stage | null = null

export const registerStage = (s: Konva.Stage | null) => {
  stage = s
}

export const getStage = () => stage

/** Name given to the layer holding selection handles etc. It's hidden during export. */
export const UI_LAYER_NAME = 'editor-ui'
