import { addRect, addText } from '../lib/addObjects.ts'
import ArtboardSizeSelect from './ArtboardSizeSelect.tsx'
import BackgroundPicker from './BackgroundPicker.tsx'
import ExportButton from './ExportButton.tsx'
import HistoryButtons from './HistoryButtons.tsx'

const btn = 'rounded px-3 py-1 text-sm text-neutral-300 hover:bg-neutral-700'

export default function Toolbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-700 bg-neutral-800 px-3">
      <span className="mr-4 text-sm font-bold tracking-wide">TFT Graphics</span>
      <button type="button" className={btn} onClick={addText} title="Add a text box (double-click text to edit)">
        Text
      </button>
      <button type="button" className={btn} onClick={addRect} title="Add a rectangle">
        Shape
      </button>
      {/* Arrives in Phase 5. */}
      <button type="button" disabled className={`${btn} cursor-not-allowed opacity-50`}>
        Tier list
      </button>
      <div className="mx-2 h-6 w-px bg-neutral-700" />
      <HistoryButtons />
      <div className="mx-2 h-6 w-px bg-neutral-700" />
      <ArtboardSizeSelect />
      <BackgroundPicker />
      <ExportButton />
    </header>
  )
}
