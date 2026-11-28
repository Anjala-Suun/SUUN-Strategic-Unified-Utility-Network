export type BodyKind =
  | "planet"
  | "moon"
  | "belt"
  | "lagrange"
  | "station"
  | "outpost"
  | "cave"
  | "other"

export type OrePlace = {
  system: string
  body: string
  kind: BodyKind
  rocks: string[]
}

export type OreFound = {
  code: string
  name: string
  places: OrePlace[]
  morePlaces: number
}

export type OccurrenceRow = {
  oreCode: string
  systemCode: string
  bodySlug: string
  method: string
  rocks: string[]
}

export type BodyRow = {
  slug: string
  systemCode: string
  name: string
  type: string
}

const KIND: Record<string, BodyKind> = {
  planet: "planet",
  moon: "moon",
  asteroidbelt: "belt",
  asteroidfield: "belt",
  lagrangepoint: "lagrange",
  spacestation: "station",
  outpost: "outpost",
  cave: "cave",
}

export function bodyKind(type: string | null | undefined): BodyKind {
  if (!type) return "other"
  return KIND[type.replace(/[\s_-]/g, "").toLowerCase()] ?? "other"
}

export function kindLabel(kind: BodyKind): string {
  if (kind === "lagrange") return "Lagrange"
  if (kind === "other") return "Body"
  return kind.charAt(0).toUpperCase() + kind.slice(1)
}

function unique(values: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of values) {
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(value)
  }
  return out
}

export function groupOrePlaces(input: {
  ores: { code: string; name: string }[]
  occurrences: OccurrenceRow[]
  systems: { code: string; name: string }[]
  bodies: BodyRow[]
  method: string
  placeLimit: number
}): OreFound[] {
  const names = new Map(input.ores.map((ore) => [ore.code.toUpperCase(), ore.name]))
  const systems = new Map(input.systems.map((system) => [system.code.toUpperCase(), system.name]))
  const bodies = new Map(input.bodies.map((body) => [`${body.systemCode.toUpperCase()}:${body.slug.toLowerCase()}`, body]))
  const grouped = new Map<string, Map<string, OrePlace>>()

  for (const row of input.occurrences) {
    if (row.method.toLowerCase() !== input.method.toLowerCase()) continue
    const code = row.oreCode.toUpperCase()
    const systemCode = row.systemCode.toUpperCase()
    const body = bodies.get(`${systemCode}:${row.bodySlug.toLowerCase()}`)
    const placeKey = `${systemCode}:${(body?.slug ?? row.bodySlug).toLowerCase()}`
    const byPlace = grouped.get(code) ?? new Map<string, OrePlace>()
    const current = byPlace.get(placeKey)
    const rocks = unique([...(current?.rocks ?? []), ...row.rocks.filter(Boolean)])
    byPlace.set(placeKey, {
      system: systems.get(systemCode) ?? row.systemCode,
      body: body?.name ?? row.bodySlug,
      kind: bodyKind(body?.type),
      rocks,
    })
    grouped.set(code, byPlace)
  }

  const found: OreFound[] = []
  for (const [code, places] of grouped) {
    const ordered = [...places.values()].sort((a, b) => a.system.localeCompare(b.system) || a.body.localeCompare(b.body))
    const limit = Math.max(1, input.placeLimit)
    found.push({
      code,
      name: names.get(code) ?? code,
      places: ordered.slice(0, limit),
      morePlaces: Math.max(0, ordered.length - limit),
    })
  }
  return found.sort((a, b) => a.name.localeCompare(b.name))
}
