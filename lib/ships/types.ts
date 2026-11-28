export type CatalogItem = {
  id: string
  name: string
  size: number
  maxPower: number
  slots: number
  passive: boolean
  powerModifier: number
  resistance: number
  instability: number
  window: number
  image: string | null
}

export type RockPreset = {
  name: string
  resistance: number
  instability: number | null
  image: string | null
}
