import type { AssetEntry } from '../data/tftData.ts'
import AssetTile from './AssetTile.tsx'

interface Props {
  assets: (AssetEntry & { border?: string })[]
}

export default function AssetGrid({ assets }: Props) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {assets.map((a) => (
        <AssetTile key={a.id} asset={a} border={a.border} />
      ))}
    </div>
  )
}
