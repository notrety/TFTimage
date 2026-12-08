export interface ArtboardPreset {
  label: string
  width: number
  height: number
}

export const ARTBOARD_PRESETS: readonly ArtboardPreset[] = [
  { label: '1920 × 1080 (16:9)', width: 1920, height: 1080 },
  { label: '1080 × 1080 (1:1)', width: 1080, height: 1080 },
  { label: '1080 × 1350 (4:5)', width: 1080, height: 1350 },
  { label: '1280 × 720 (16:9)', width: 1280, height: 720 },
]

export const DEFAULT_PRESET = ARTBOARD_PRESETS[0]
export const DEFAULT_BACKGROUND = '#ffffff'
