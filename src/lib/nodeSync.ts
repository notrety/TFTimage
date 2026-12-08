import type Konva from 'konva'
import { useEditorStore, type GeometryPatch } from '../store/editorStore.ts'

export const MIN_TEXT_WIDTH = 20

/** Konva name given to nodes whose resize changes width only (text, tier lists). */
export const WIDTH_ONLY_NAME = 'width-only'

const isWidthOnly = (node: Konva.Node) => node.hasName(WIDTH_ONLY_NAME)

/**
 * Resizing a width-only node changes its width (text wrapping, tier list icon flow), never
 * its scale, so font and icon sizes stay put. Called during a transform so it updates live.
 */
export function bakeWidthOnlyScale(nodes: Konva.Node[]) {
  for (const node of nodes) {
    if (!isWidthOnly(node)) continue
    node.setAttrs({ width: Math.max(MIN_TEXT_WIDTH, node.width() * Math.abs(node.scaleX())), scaleX: 1, scaleY: 1 })
  }
}

/**
 * Writes Konva node geometry back to the store after a drag or transform.
 * Scale from the Transformer is baked into width/height so stored objects never carry scale.
 */
export function commitNodes(nodes: Konva.Node[]) {
  bakeWidthOnlyScale(nodes)
  const patches: GeometryPatch[] = nodes.map((node) => {
    const width = Math.max(1, node.width() * Math.abs(node.scaleX()))
    // A width-only node's height follows its content; setting it would fix the box height.
    const height = isWidthOnly(node) ? node.height() : Math.max(1, node.height() * Math.abs(node.scaleY()))
    node.setAttrs(isWidthOnly(node) ? { scaleX: 1, scaleY: 1, width } : { scaleX: 1, scaleY: 1, width, height })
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
