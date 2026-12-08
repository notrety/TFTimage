import { useEditorStore } from '../store/editorStore.ts'

export const PLACEHOLDER_SRC = '/placeholder.png'
const PLACEHOLDER_SIZE = 300
const CASCADE_STEP = 24

/** Adds the placeholder image at the artboard center, nudged so repeated adds don't stack exactly. */
export function addPlaceholderImage() {
  const { artboard, objects, addObject } = useEditorStore.getState()
  const offset = (objects.length % 8) * CASCADE_STEP
  addObject({
    id: crypto.randomUUID(),
    type: 'image',
    x: (artboard.width - PLACEHOLDER_SIZE) / 2 + offset,
    y: (artboard.height - PLACEHOLDER_SIZE) / 2 + offset,
    width: PLACEHOLDER_SIZE,
    height: PLACEHOLDER_SIZE,
    rotation: 0,
    props: { src: PLACEHOLDER_SRC },
  })
}
