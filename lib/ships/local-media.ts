import catalog from "@/lib/ships/local-media.json"

export type ShipArt = {
  src: string
  alt: string
  credit: string
  sourceUrl: string
}

type ArtFile = {
  ships: Record<string, ShipArt>
  gear: Record<string, string>
  ores: Record<string, string>
}

const media = catalog as ArtFile

export function shipArt(slug: string): ShipArt | null {
  return media.ships[slug] ?? null
}

export function gearArt(name: string): string | null {
  return media.gear[name.trim().toLowerCase()] ?? null
}

export function oreArt(name: string): string | null {
  const key = name.trim().toLowerCase().replace(/\s*\(ore\)\s*$/i, "")
  return media.ores[key] ?? null
}
