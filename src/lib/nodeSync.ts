import type Konva from 'konva'
import { useEditorStore, type GeometryPatch } from '../store/editorStore.ts'

/**
 * Writes Konva node geometry back to the store after a drag or transform.
 * Scale from the Transformer is baked into width/height so stored objects never carry scale.
 */
export function commitNodes(nodes: Konva.Node[]) {
  const patches: GeometryPatch[] = nodes.map((node) => {
    const width = Math.max(1, node.width() * Math.abs(node.scaleX()))
    const height = Math.max(1, node.height() * Math.abs(node.scaleY()))
    node.setAttrs({ scaleX: 1, scaleY: 1, width, height })
    return {
      id: node.id(),
      changes: { x: node.x(), y: node.y(), width, height, rotation: node.rotation() },
    }
  })
  if (patches.length) useEditorStore.getState().updateGeometry(patches)
}

/** Finds the rendered Konva nodes for the given object ids. */
export function findNodes(stage: Konva.Stage, ids: string[]): Konva.Node[] {
  return ids.map((id) => stage.findOne('#' + id)).filter((n): n is Konva.Node => n !== undefined)
}
