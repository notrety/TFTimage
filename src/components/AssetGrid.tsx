import type { AssetEntry } from '../data/tftData.ts'
import AssetTile from './AssetTile.tsx'

interface Props {
  assets: (AssetEntry & { cost?: number })[]
}

export default function AssetGrid({ assets }: Props) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {assets.map((a) => (
        <AssetTile key={a.id} asset={a} cost={a.cost} />
      ))}
    </div>
  )
}
