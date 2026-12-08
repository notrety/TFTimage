import type { DragEvent } from 'react'
import type { AssetEntry } from '../data/tftData.ts'
import { addAsset } from '../lib/addObjects.ts'
import { ASSET_MIME } from '../lib/assetDrag.ts'
import LazyIcon from './LazyIcon.tsx'
import { paintBorderBackground } from '../lib/tftStyle.ts'

interface Props {
  asset: AssetEntry
  /** CSS color or gradient for the tile border (champion cost, augment tier). */
  border?: string
}

/** One icon in the library grid. Click adds it at the artboard center; drag drops it where released. */
export default function AssetTile({ asset, border }: Props) {
  const onDragStart = (e: DragEvent<HTMLButtonElement>) => {
    e.dataTransfer.setData(ASSET_MIME, JSON.stringify({ kind: asset.kind, id: asset.id }))
    e.dataTransfer.effectAllowed = 'copy'
    const img = e.currentTarget.querySelector('img')
    if (img?.complete && img.naturalWidth) e.dataTransfer.setDragImage(img, img.width / 2, img.height / 2)
  }

  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={() => addAsset(asset.kind, asset.id)}
      title={asset.name}
      aria-label={`Add ${asset.name}`}
      className="group relative aspect-square overflow-hidden rounded border-2 border-transparent bg-neutral-900 hover:brightness-125 focus:ring-2 focus:ring-blue-500 focus:outline-none"
      style={border ? { background: paintBorderBackground(border, '#171717') } : undefined}
    >
      <LazyIcon src={asset.icon} />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-black/75 px-0.5 text-[10px] leading-tight text-white opacity-0 group-hover:opacity-100">
        {asset.name}
      </span>
    </button>
  )
}
