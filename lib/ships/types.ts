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
}

export type RockPreset = {
  name: string
  resistance: number
  instability: number | null
}
